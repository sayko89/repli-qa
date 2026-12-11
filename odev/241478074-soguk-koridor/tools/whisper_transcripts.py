#!/usr/bin/env python3
"""WhisperX aracı: YEREL bir kayıttan (kendi çektiğin video/ses) kelime zaman damgalı transkript çıkarır.

Ne zaman? Altyazısı olmayan, kendi kaydettiğin klipler için (Ödev 9 · Kural 1: "kendi kaydınızı yapmak",
"transkript çıkarmak" serbest). YouTube videoları için tools/transcripts.py'yi kullan; bu araç YouTube'dan
hiçbir şey indirmez, URL verilirse reddeder (Kural 6: YouTube içeriği indirilmez).

Gereksinim (yalnız bu araç için; büyük, PyTorch indirir):  pip install whisperx
GPU'suz bilgisayarda "small" ya da "base" model önerilir; yavaş ama çalışır.

  python tools/whisper_transcripts.py kayit.mp4 --find ups            # 'ups' hangi saniyelerde?
  python tools/whisper_transcripts.py kayit.mp4 --range 71 95         # 71–95 sn aralığının metni
  python tools/whisper_transcripts.py kayit.mp4 --json kayit.words.json   # kelime listesini kaydet (tekrar model koşmasın)
"""

from __future__ import annotations

import argparse
import json
import re
import sys
from pathlib import Path
from typing import Callable

sys.path.insert(0, str(Path(__file__).resolve().parent))

from transcripts import find_mentions, segment_text  # noqa: E402

Backend = Callable[[str, str, "str | None"], dict]


def reject_remote(source: str) -> None:
    """URL ya da YouTube bağlantısı verilirse durdur: araç yalnız yerel dosyayla çalışır."""
    if re.match(r"^[a-z]+://", source, re.I) or re.search(r"(youtube\.com|youtu\.be)", source, re.I):
        raise ValueError("Yalnız yerel dosya: bu araç YouTube'dan ya da internetten içerik indirmez.")


def words_to_snippets(aligned: dict) -> list[dict]:
    """whisperx.align çıktısını tools/transcripts.py'nin kullandığı parça biçimine çevirir (kelime başına bir parça).

    Hizalanamayan kelimeler (çoğu zaman sayılar) zaman damgası taşımaz; aynı segmentteki önceki kelimenin
    bitişini, segmentin ilk kelimesiyse segmentin başlangıcını devralır (başka segmentin zamanına kaymaz).
    """
    snippets = []
    for seg in aligned.get("segments", []):
        last_end = seg.get("start", 0.0)
        for w in seg.get("words", []):
            start = w.get("start", last_end)
            end = w.get("end", start)
            snippets.append({"text": w["word"].strip(), "start": round(start, 3), "duration": round(max(0.0, end - start), 3)})
            last_end = end
    return snippets


def whisperx_backend(path: str, model: str, language: str | None) -> dict:
    import whisperx  # yalnız gerçekten transkript çıkarılırken yüklenir

    device = "cuda" if _has_cuda() else "cpu"
    asr = whisperx.load_model(model, device, compute_type="float16" if device == "cuda" else "int8", language=language)
    audio = whisperx.load_audio(path)
    result = asr.transcribe(audio, batch_size=8 if device == "cuda" else 2)
    align_model, meta = whisperx.load_align_model(language_code=result["language"], device=device)
    return whisperx.align(result["segments"], align_model, meta, audio, device, return_char_alignments=False)


def _has_cuda() -> bool:
    try:
        import torch
        return torch.cuda.is_available()
    except ImportError:
        return False


def transcribe(path: str, backend: Backend = whisperx_backend, model: str = "small", language: str | None = None) -> list[dict]:
    reject_remote(path)
    return words_to_snippets(backend(path, model, language))


def main() -> int:
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("source", help="yerel video/ses dosyası ya da daha önce kaydedilmiş .words.json")
    ap.add_argument("--find", metavar="KELIME")
    ap.add_argument("--range", nargs=2, type=float, metavar=("BASLANGIC", "BITIS"))
    ap.add_argument("--json", metavar="DOSYA", help="kelime parçalarını JSON olarak kaydet")
    ap.add_argument("--model", default="small")
    ap.add_argument("--language", default=None, help="ör. tr, en (boşsa otomatik)")
    args = ap.parse_args()

    if args.source.endswith(".words.json"):
        snippets = json.loads(Path(args.source).read_text(encoding="utf-8"))
    else:
        if not Path(args.source).exists():
            reject_remote(args.source)
            ap.error(f"dosya yok: {args.source}")
        snippets = transcribe(args.source, model=args.model, language=args.language)
    if args.json:
        Path(args.json).write_text(json.dumps(snippets, ensure_ascii=False), encoding="utf-8")
        print(f"→ {args.json} ({len(snippets)} kelime)")
    if args.find:
        secs = find_mentions(snippets, args.find)
        print(f"'{args.find}' → {len(secs)} kez:", ", ".join(f"{s // 60}:{s % 60:02d}" for s in secs) or "yok")
    if args.range:
        print(segment_text(snippets, *args.range) or "(bu aralıkta konuşma yok)")
    return 0


if __name__ == "__main__":
    sys.exit(main())
