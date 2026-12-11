"""TDD-6 · WhisperX aracı (tools/whisper_transcripts.py): yerel kayıttan kelime zaman damgalı transkript.

Araç yalnız YEREL dosyayla çalışır (kendi kaydın); YouTube'dan hiçbir şey indirmez (Ödev 9 · Kural 6).
Testler WhisperX'i yüklemez: modelin döndürdüğü yapı sahte olarak verilir.
"""

import sys
import unittest
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(ROOT / "tools"))

from whisper_transcripts import reject_remote, transcribe, words_to_snippets  # noqa: E402
from transcripts import find_mentions, segment_text  # noqa: E402

# whisperx.align(...) çıktısının biçimi: segment → words → {word, start, end, score}
ALIGNED = {"segments": [
    {"start": 70.0, "end": 77.0, "text": " Power comes in and a backup UPS",
     "words": [{"word": "Power", "start": 70.0, "end": 70.4, "score": 0.9},
               {"word": "comes", "start": 70.5, "end": 70.8, "score": 0.9},
               {"word": "in", "start": 70.9, "end": 71.0, "score": 0.8},
               {"word": "and", "start": 72.0, "end": 72.1, "score": 0.9},
               {"word": "a", "start": 72.2, "end": 72.3, "score": 0.9},
               {"word": "backup", "start": 72.4, "end": 72.9, "score": 0.9},
               {"word": "UPS", "start": 73.0, "end": 73.6, "score": 0.95}]},
    {"start": 90.0, "end": 92.0, "text": " 48 volts",
     "words": [{"word": "48"},  # sayılar hizalanamazsa zaman damgası gelmez
               {"word": "volts", "start": 91.0, "end": 91.5, "score": 0.7}]},
]}


class TestWordsToSnippets(unittest.TestCase):
    def test_each_aligned_word_becomes_a_timed_snippet(self):
        snippets = words_to_snippets(ALIGNED)
        self.assertEqual(snippets[0], {"text": "Power", "start": 70.0, "duration": 0.4})
        self.assertEqual(find_mentions(snippets, "ups"), [73])

    def test_unaligned_words_stay_inside_their_segment(self):
        snippets = words_to_snippets(ALIGNED)
        fortyeight = next(s for s in snippets if s["text"] == "48")
        # Segmentin ilk kelimesi hizalanamadıysa segment başlangıcını alır; önceki segmentin zamanına kaymaz.
        self.assertEqual(fortyeight["start"], 90.0)
        self.assertGreaterEqual(fortyeight["duration"], 0)

    def test_snippets_plug_into_the_same_range_tools(self):
        self.assertEqual(segment_text(words_to_snippets(ALIGNED), 72, 74), "and a backup UPS")


class TestLocalOnly(unittest.TestCase):
    def test_urls_are_rejected(self):
        for src in ["https://www.youtube.com/watch?v=9IZ4qPAL-vA", "http://example.com/a.mp4", "youtu.be/abc"]:
            with self.subTest(src=src):
                with self.assertRaises(ValueError):
                    reject_remote(src)

    def test_local_paths_pass(self):
        self.assertIsNone(reject_remote("kayitlarim/ups_alarmi.mp4"))

    def test_transcribe_uses_injected_backend_and_returns_snippets(self):
        calls = []

        def backend(path, model, language):
            calls.append((path, model, language))
            return ALIGNED

        snippets = transcribe("kayit.mp4", backend=backend, model="small", language="tr")
        self.assertEqual(calls, [("kayit.mp4", "small", "tr")])
        self.assertEqual(len(snippets), 9)


if __name__ == "__main__":
    unittest.main()
