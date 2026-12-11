# video/ — bekleme döngüsü ve demo kartları, kodla

Soğuk Koridor'un videoları **elle kurgulanmaz, koddan üretilir** ([Remotion](https://github.com/remotion-dev/remotion), React ile programatik video). Aynı girdiyle her render aynı videoyu verir; sayılar ve listeler elle yazılmaz, veriden okunur.

| Kompozisyon | Veri | Çıktı |
|---|---|---|
| `BeklemeDongusu` (1280×720, 6 sn, kesintisiz) | `../catalog.json`: raftaki her ünite bir katalog kaydı | `../klipler/LOOP_TARAMA.mp4` (uygulamanın bekleme videosu) |
| `DemoKartlari` (1920×1080, 26 sn) | `../catalog.json` + `data/metrics.json` (`scripts/metrics.py` eval'i koşup yazar) | `out/demo_kartlari.mp4`: başlık, katalog, ölçüm, kapanış |

```bash
cd odev/241478074-soguk-koridor/video
npm install
npm run render:loop     # bekleme döngüsü → out/LOOP_TARAMA.mp4 (sonra ../klipler/'e kopyalanır)
npm run render:demo     # önce eval'i koşar (data/metrics.json), sonra demo kartları
npm run studio          # tarayıcıda canlı önizleme
```

- Döngünün kesintisiz olması için her animasyonun periyodu (45, 60, 90 kare) 180 kareyi tam böler; ilk ve son kare aynıdır.
- `public/bip.wav` da kodla üretildi (880 Hz, 70 ms sinüs, 1,5 sn'de bir).
- Ekranda canlı sitenin kaydı (soru → klip) Remotion'la üretilemez; o kısım gerçek ekran kaydıdır. Bu klasör yalnız kod ile üretilebilen kısımları içerir.
- Remotion bireyler ve küçük ekipler için ücretsiz lisanslıdır; şirket kullanımında lisans koşullarına bakın.
