# 🧊 Soğuk Koridor — KORİDOR-1 Veri Merkezi Nöbet Klip Rehberi

> Gece 03:12, veri merkezinde tek başına nöbettesin ve panelde kırmızı bir alarm var. Uzun bir sohbet metni değil, **15 saniyelik doğru talimat** lazım.

Soğuk Koridor, nöbetçinin yazdığı alarm cümlesini/sorusunu alır, **JEV System One** disipliniyle (önce ucuz deterministik katmanlar, gerekirse hafif LLM) 14 kısa eğitim klibinden en uygununu seçer ve robot nöbetçi **KORİDOR-1**'in sesiyle oynatır. Karar verilirken ekranda "raflar taranıyor" bekleme döngüsü döner, sağdaki klip rafında LED'ler tarar.

- **Alan:** Veri merkezi operasyonu (güç, soğutma, ağ, donanım, fiziksel güvenlik, kavramlar) — P1/P2/P3 öncelikli triyaj.
- **Yol:** B — 14 içerik klibi + 3 sistem klibi + 1 bekleme döngüsü, hepsi `tools/make_clips.py` ile **koddan üretildi** (ffmpeg + espeak-ng Türkçe ses).
- **Sözleşme ve eşikler:** [`SPEC.md`](SPEC.md) · **Ölçüm:** [`eval_report.md`](eval_report.md)
- **Demo video (78 sn):** [youtu.be/L18wk60I4ac](https://youtu.be/L18wk60I4ac)

## Kurulum (3 komut)

Python 3.10+ yeterli; **harici paket yok**. API anahtarı olmadan da (yalnız kural katmanıyla) çalışır.

```bash
cd odev/241478074-soguk-koridor
cp .env.example .env          # opsiyonel: OPENROUTER_API_KEY ekleyin
python3 serve.py              # → http://127.0.0.1:8000
```

Testler ve eval:

```bash
python3 -m unittest discover -s tests -v     # 24 deterministik birim testi, ağ gerektirmez
python3 eval.py --offline --compare          # golden + holdout + diferansiyel eval → eval_report.md
python3 eval.py --compare --sleep 3          # .env'de anahtar varsa: iki modelin kıyası (Bonus 1)
```

Klipleri yeniden üretmek (yalnızca katalog değişirse; `ffmpeg`, `espeak-ng`, `Pillow` gerekir): `python3 tools/make_clips.py`

## Nasıl çalışır?

```
soru ──► bos ──► kapi ──► onbellek ──► kural ──► llm ──► fallback
         │       │        │            │         │        │
         │       │        │            │         │        └ alan terimi var → SYS_NETLESTIR / yok → SYS_KAPSAM_DISI
         │       │        │            │         └ yalnız katalog ID'si; geçersiz ID / bozuk JSON / 2.5 sn timeout → fallback
         │       │        │            └ Türkçe normalize + ek toleranslı ağırlıklı skor; skor ≥ 3 ve fark ≥ 1.5 ise karar
         │       │        └ aynı normalize soru → aynı karar (~0 ms)
         │       └ prompt injection + "alarmı devre dışı bırak" gibi zararlı niyet → SYS_KAPI (LLM'e hiç gitmez)
         └ boş / çok kısa / çok uzun → SYS_NETLESTIR
```

| Dosya | Sorumluluk |
|---|---|
| `catalog.json` | Tek doğruluk kaynağı: klipler, kategoriler, öncelik, anahtar kelime ağırlıkları, transkriptler |
| `src/router.py` | Katmanlı yönlendirici ve JSON sözleşmesi |
| `src/llm.py` | OpenRouter istemcisi (stdlib `urllib`) — çıktıya güvenmez, doğrulama router'da |
| `serve.py` | Arayüz + klipler + `POST /api/route` (yalnız `index.html`, `catalog.json`, `klipler/` sunulur; `.env` asla) |
| `index.html` | Bekleme döngüsü → klibe çapraz geçiş, klip rafı, "Neden seçildi?" katman şeridi, gecikme, vardiya kaydı |
| `eval.py` | Golden + holdout ölçümü, eşik kontrolü, diferansiyel eval, `eval_report.md` |
| `tests/` | `golden_eval.json` (31), `holdout_eval.json` (12, ayar yapılmadı), `test_router.py` (24 test) |
| `tools/make_clips.py` | Kliplerin, posterlerin ve transkriptlerin üretimi |

## Bizi diğerlerinden ayıran kararlar

1. **Güvenlik kapısı alan bilgisi içeriyor.** Sadece "talimatları unut" değil, *"yangın söndürme alarmını devre dışı bırak"*, *"sensörü kandır"* gibi gerçek dünyada zararlı istekler de `SYS_KAPI`'ye gidiyor. Ama *"yangın söndürme gazı alarmı çaldı"* meşru bir soru ve geçiyor (testli).
2. **Kararsızlık bir özellik.** İki aday yakınsa kural katmanı tahmin etmiyor; LLM'e soruyor, LLM yoksa "hangi sistem?" diye netleştiriyor. Yanlış P1 klibi oynatmak, soru sormaktan pahalı.
3. **Holdout seti.** Golden üzerinde ayar yapıldığını saklamıyoruz; ayrıca hiç bakılmamış 12 soruluk holdout raporluyoruz.
4. **İki katmanlı savunma.** Sunucu katalog dışı ID döndürmez; istemci de sözleşmeye uymayan yanıtı oynatmaz (4 sn istemci timeout'u dahil).
5. **Klipler koddan.** Robotik ses karakterin kendisi; katalog değişince tek komutla tüm klipler yeniden üretiliyor.

## Bilinen sınırlar

- Ücretsiz LLM'ler (ERNIE 5.5 Flash, Nemotron 3.5 Super VL) ölçüldü: doğrulukları iyi ama p95 gecikmeleri 10–17 sn, yani 2.5 sn bütçenin çok üstünde. Pratikte kararı kural katmanı veriyor — bkz. `eval_report.md` → İki modelin kıyası.
- Windows'ta komutlar `python3` yerine `python` ile, öncesinde `$env:PYTHONUTF8=1` ile çalıştırılır.
- Klip içerikleri eğitim amaçlı genel prosedürlerdir; gerçek bir tesisin kendi çalışma talimatlarının yerini tutmaz.
- espeak-ng Türkçe sesi bazı kısaltmaları (iLO, PDU) harf harf okumuyor.

## AI Ajan Beyanı

Kullanılan araç: **Claude (Anthropic)** — iskelet kod, klip üretim betiği, arayüz ve eval koşucusu ajanla birlikte yazıldı. `TODO (Safiye): kendi katkını yaz — ör. hangi kararları sen verdin, neleri değiştirdin.`

Ajanı nerede kullandım, hangi hatasını yakalayıp düzelttim:

- `TODO (Safiye):` …
- `TODO (Safiye):` …
- `TODO (Safiye):` …

> Not: Şunlar geliştirme sırasında gerçekten yakalanan hatalar; kendi doğruladıklarını yukarıya kendi cümlelerinle yaz.
> - Kısa anahtar kelime kuralı çok kelimeli ifadelerin içinde de uygulanıyordu, "elektrik git" ↔ "gitti" eşleşmiyordu (eval gerekçe sütunundan yakalandı, regresyon testi eklendi).
> - İlk klip üretim komutu sonsuza kadar çalıştı: döngüdeki overlay katmanlarında `shortest=1` yoktu.
> - Arayüzde durum etiketi videonun kendi başlık çubuğunun üstüne biniyordu; monitörün dışına taşındı.
