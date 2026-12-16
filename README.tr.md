<p align="center">
  <img src="cover.jpeg" alt="dep-oracle kapak" width="100%">
</p>

<p align="center">
  <h1 align="center">dep-oracle</h1>
  <p align="center"><strong>Prediktif Bağımlılık Güvenlik Motoru</strong></p>
  <p align="center">
    <a href="https://www.npmjs.com/package/dep-oracle"><img src="https://img.shields.io/npm/v/dep-oracle.svg" alt="npm version"></a>
    <a href="https://opensource.org/licenses/MIT"><img src="https://img.shields.io/badge/License-MIT-yellow.svg" alt="License: MIT"></a>
    <a href="https://www.npmjs.com/package/dep-oracle"><img src="https://img.shields.io/npm/dm/dep-oracle.svg" alt="npm downloads"></a>
    <a href="https://github.com/ertugrulakben/dep-oracle"><img src="https://img.shields.io/github/stars/ertugrulakben/dep-oracle.svg?style=social" alt="GitHub stars"></a>
    <a href="https://modelcontextprotocol.io/registry"><img src="https://img.shields.io/badge/MCP-Registry-blue" alt="MCP Registry"></a>
  </p>
  <p align="center">
    <a href="#hızlı-başlangıç">Hızlı Başlangıç</a> &middot;
    <a href="#özellikler">Özellikler</a> &middot;
    <a href="#güven-skoru-algoritması">Algoritma</a> &middot;
    <a href="#claude-code-entegrasyonu-mcp">MCP</a> &middot;
    <a href="#karşılaştırma">Karşılaştırma</a>
  </p>
  <p align="center">
    <a href="README.md">English</a> | <strong>Türkçe</strong>
  </p>
</p>

---

> **Bağımlılıklarının bağımlılıkları var. Kim kontrol ediyor?**

**dep-oracle**, projenizdeki her doğrudan bağımlılık için **Güven Skoru** (0-100) hesaplayan prediktif bir bağımlılık güvenlik motorudur. Zombi bağımlılıkları tespit eder, patlama yarıçapını ölçer, typosquatting girişimlerini yakalar ve gelecekteki riskleri, daha güvenlik açığına dönüşmeden önceden tahmin eder.

**Claude Code Security** sizin kodunuzu tarar. **dep-oracle** ise kodunuzun **bağımlı olduğu her şeyi** tarar.

## Neden dep-oracle?

Tedarik zinciri saldırıları (supply chain attacks) her yıl daha büyük bir tehdit haline geliyor:

- Tedarik zinciri saldırıları **2019'dan bu yana %742 arttı** ([Sonatype 2024 Raporu](https://www.sonatype.com/state-of-the-software-supply-chain/introduction))
- Ortalama bir npm projesi **yüzlerce geçişli (transitive) bağımlılık** çekiyor; herhangi biri ele geçirilebilir
- `npm audit` yalnızca **bilinen** CVE'leri yakalayabiliyor; dep-oracle gelecekteki riskleri **tahmin ediyor**
- Kendi kodunuzu denetliyorsunuz. Peki bağımlılık zincirinizi de denetliyor musunuz?

Türkiye'deki yazılım ekosistemi hızla büyüyor. Startup'lardan kurumsallara, e-ticaret projelerinden fintech uygulamalarına kadar her yerde npm, pip ve yarn paketleri kullanılıyor. Ancak `node_modules` klasörünün içinde ne olduğunu kaç kişi gerçekten biliyor? Bir paket maintainer'ı hesabını bırakırsa, bir bağımlılık yıllardır güncellenmiyorsa ya da ismini popüler bir paketten değiştirip kötü amaçlı kod enjekte eden biri varsa, dep-oracle tam da bu noktalarda devreye giriyor.

## Hızlı Başlangıç

```bash
# Kurulum gerektirmez, doğrudan çalıştırın
npx dep-oracle

# Ya da global olarak yükleyin
npm install -g dep-oracle
dep-oracle scan

# Tek bir paketi kontrol edin
dep-oracle check express
```

## Özellikler

| Özellik | Açıklama |
|---------|----------|
| **Güven Skoru** | Her paket için 0-100 arası ağırlıklı skor (güvenlik, maintainer sağlığı, aktivite, popülarite, fonlama, lisans) |
| **Zombi Tespiti** | Kritik ama bakımsız paketleri bulur (12+ aydır commit yok) |
| **Patlama Yarıçapı** | Bir bağımlılık ele geçirilirse kaç dosyanın etkileneceğini gösterir |
| **Typosquat Tespiti** | 1.847+ bilinen paket + canlı npm registry sorgusu ile şüpheli isimleri yakalar |
| **Trend Tahmini** | İndirme/commit/release trendlerine dayalı 3 aylık risk projeksiyonu |
| **Göç Danışmanı** | 158 paket eşleşmesi ve 223 daha güvenli alternatif önerisi |
| **Çevrimdışı Mod** | İnternet olmadan önbellekten çalışır (`--offline`) |
| **MCP Sunucusu** | Claude Code ile doğal dilde bağımlılık sorgulama |
| **Çoklu Format** | Terminal (renkli tablo), JSON, tek dosyalık HTML rapor ve GitHub code scanning için SARIF 2.1.0 |
| **CI (GitHub Actions)** | Pipeline'da `npx` ile güven kontrolü ve SARIF'in code scanning'e yüklenmesi |

## Kullanım

```bash
# Mevcut projeyi tara
dep-oracle scan

# Farklı formatlarda çıktı al
dep-oracle scan --format json
dep-oracle scan --format html -o rapor.html
dep-oracle scan --format sarif -o dep-oracle.sarif

# Tek bir paketi kontrol et
dep-oracle check lodash
dep-oracle check express@4.18.2

# Çevrimdışı mod (yalnızca önbellek kullanılır)
dep-oracle scan --offline

# Minimum skor eşiği belirle (altındaysa çıkış kodu 1)
dep-oracle scan --min-score 60

# Belirli paketleri yoksay
dep-oracle scan --ignore deprecated-but-needed,legacy-pkg   # bu sürümde yok; .dep-oraclerc.json içindeki "ignore" listesini kullanın

# Ayrıntılı loglama
dep-oracle scan --verbose
```

### Çıkış kodları (`scan`)

| Kod | Anlamı |
|-----|--------|
| `0` | Taranan bütün bağımlılıklar eşiği geçiyor |
| `1` | Skoru 30'un ya da `--min-score` değerinin altında kalan bağımlılık var |
| `2` | Zombi bağımlılık bulundu |
| `3` | Olası typosquat bulundu |
| `4` | Hata: desteklenen manifest yok, tarama başarısız ya da `--format` değeri bilinmiyor |

Birden fazlası geçerliyse önce 30 altı skor, sonra typosquat, sonra zombi, sonra `--min-score` sayılır. 1.4.1'den beri bilinmeyen bir `--format` değeri taramayı ağa çıkmadan `4` koduyla durdurur; önceki sürümler tabloyu basıyordu.

## Çıktı Örneği

```
dep-oracle v1.2.0
package.json taranıyor...
47 doğrudan bağımlılık, 683 geçişli bağımlılık bulundu
Veri toplanıyor... [=============================] 100% (2.3s)

BAĞIMLILIK GÜVEN RAPORU
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

  KRİTİK (skor < 50)

  ■ event-stream@3.3.6         Skor: 12  ZOMBİ
    Son commit: 2018 | 0 aktif maintainer
    Patlama yarıçapı: 14 dosya | Alternatif: highland

  UYARI (skor 50-79)

  ■ moment@2.29.4              Skor: 58  ZOMBİ
    Bakım modunda | Yeni özellik yok
    Patlama yarıçapı: 23 dosya | Alternatif: dayjs, date-fns, luxon

  GÜVENLİ (skor 80+): 679 paket

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
ÖZET
  Genel Güven Skoru: 74/100
  Kritik: 2 | Uyarı: 3 | Güvenli: 679
  Zombi: 2 | Kaldırılmış: 1
```

## Güven Skoru Algoritması

Her paket, altı ağırlıklı metriğe göre 0-100 arası puanlanır:

| Metrik | Ağırlık | Neyi Ölçer |
|--------|---------|------------|
| Güvenlik Geçmişi | %25 | CVE sayısı (azalan ceza modeli), ortalama yama süresi, hızlı yama bonusu |
| Maintainer Sağlığı | %25 | Katkıcı sayısı (bus factor), son 30 gündeki commit sayısı |
| Aktivite | %20 | Son yayınlama tarihi, son 30 gündeki commit sayısı |
| Popülarite | %15 | Haftalık indirme |
| Fonlama | %10 | GitHub Sponsors, OpenCollective, kurumsal destek |
| Lisans | %5 | MIT/Apache = güvenli, GPL = risk, Bilinmeyen = kırmızı bayrak |

Bu ağırlıklar her yerde varsayılandır: CLI komutları, MCP sunucusu, programatik API ve `badge` komutu.

**Skor Aralıkları:** 80-100 Güvenli | 50-79 Uyarı | 0-49 Kritik

### Güvenlik Puanlaması

Güvenlik metriği **azalan ceza** modeli kullanır: ilk güvenlik açığı en yüksek etkiye sahiptir, sonrakiler giderek azalan etkiye sahip olur:

| Güvenlik Açığı Sayısı | Güvenlik Puanı |
|-----------------------|----------------|
| 0 | 100 |
| 1 | 85 |
| 2 | 72 |
| 3 | 60 |
| 4 | 50 |
| 5+ | max(20, 100 - n*12) |

Güvenlik açıklarını hızlıca yamayan paketler (7 gün içinde) **+10 bonus** alır. Daha yavaş yamalar (30 gün içinde) **+5 bonus** alır.

### Skor Nasıl Hesaplanıyor?

Örneğin lodash paketini ele alalım:

- Güvenlik Geçmişi: Bilinen CVE'ler az, yamalar hızlı → 85 puan (x0.25 = 21.25)
- Maintainer Sağlığı: Aktif maintainer'lar var ama sınırlı → 70 puan (x0.25 = 17.5)
- Aktivite: Son sürüm yakın tarihli → 80 puan (x0.20 = 16)
- Popülarite: Milyonlarca haftalık indirme → 90 puan (x0.15 = 13.5)
- Fonlama: OpenCollective desteği var → 70 puan (x0.10 = 7)
- Lisans: MIT → 100 puan (x0.05 = 5)

**Toplam: 80/100, Güvenli**

### Zarif Bozulma (Graceful Degradation)

Bir API erişilemediyse (GitHub kapalı, internet yok, rate limit), dep-oracle çökmez. Eksik metrik ağırlığı diğer mevcut metriklere dağılır. 2+ metrik kullanılamaz durumda ise güvenilirlik uyarısı gösterilir.

### Patlama Yarıçapı Metodolojisi

Patlama yarıçapı metriği, kaynak dosyalarınızdan kaçının belirli bir bağımlılığı doğrudan import ettiğini sayar:

1. Tüm `.js`, `.ts`, `.jsx`, `.tsx`, `.mjs`, `.mts`, `.cjs`, `.cts` dosyalarını tarar
2. `node_modules`, `.git`, `dist`, `build`, `coverage` gibi derleme dizinlerini atlar
3. Her dosyada `import ... from 'pkg'`, `require('pkg')` ve dinamik `import('pkg')` kalıplarını arar
4. Etkilenen dosya sayısı, yolları ve kod tabanı yüzdesini raporlar

**Mevcut limitasyonlar:**
- Yalnızca JavaScript/TypeScript import kalıplarını tarar
- Python `import` deyimleri henüz analiz edilmiyor (salt Python projelerinde patlama yarıçapı 0 döner)
- Re-export veya barrel dosyalarını izlemez; yalnızca doğrudan import'ları sayar

### Ağırlık Gerekçesi

Ağırlıklar, **güvenlik açıkları ve maintainer terk etmesinin** tedarik zinciri riskinin en güçlü göstergeleri olduğu ilkesine dayanır. CLI'daki `scan`, `check`, `compare` ve `fix` komutlarında ağırlıklar `.dep-oraclerc.json` içindeki `weights` anahtarıyla değiştirilebilir; ekipler kendi risk toleranslarına göre ayarlayabilir. MCP sunucusu, API, `badge` komutu ve Action sabit varsayılanları kullanır.

Bir metrik için veri mevcut olmadığında, skor eksik ağırlık oranında orta noktaya (50) doğru çekilir ve eksik veriden kaynaklanan yapay şişirme önlenir.

## Typosquat Tespiti

dep-oracle, typosquatting'i yakalamak için çok katmanlı bir yaklaşım kullanır:

1. **Statik kayıt**: 40+ kategoride 1.847+ bilinen popüler paket adı (React, Vue, Angular, Express, test araçları, CLI araçları vb.)
2. **Dinamik npm sorgusu**: npm'den en çok indirilen 5.000 paketi çeker ve 7 gün boyunca önbelleğine alır
3. **Örüntü eşleştirme**: Levenshtein mesafesi, önek/sonek manipülasyonu, karakter değişimi, eksik/fazla harf tespiti

```bash
dep-oracle check expresss    # Yakalar: "express"e benzer (mesafe: 1)
dep-oracle check lodashe     # Yakalar: "lodash"a benzer (mesafe: 1)
dep-oracle check react-js    # Yakalar: "react" sonek örüntüsü
```

## Göç Danışmanı

Bir paket düşük skor aldığında veya zombi olarak işaretlendiğinde, dep-oracle **158 paket eşleşmesi** ve **223 alternatif** içeren küratörlü bir veritabanından daha güvenli seçenekler önerir:

```
moment     → dayjs, date-fns, luxon
request    → axios, got, node-fetch, undici
lodash     → es-toolkit, ramda, radash
express    → hono, fastify, elysia
gulp       → npm scripts, vite
mocha      → vitest, jest
...ve 152 paket daha
```

Her öneri zorluk derecesi (kolay/orta/zor) ve göç bağlamı içerir.

## Claude Code Entegrasyonu (MCP)

dep-oracle, resmi **[MCP Registry](https://modelcontextprotocol.io/registry)**'de kayıtlıdır ve Claude Code için bir MCP sunucusu olarak çalışır:

```json
// .mcp.json (proje kökü)
{
  "mcpServers": {
    "dep-oracle": {
      "command": "npx",
      "args": ["dep-oracle", "mcp"]
    }
  }
}
```

Ayarladıktan sonra Claude Code içinde doğrudan sorabilirsiniz:

- *"Bu projedeki en riskli bağımlılık hangisi?"*
- *"lodash kullanmak güvenli mi?"*
- *"Zombi bağımlılıkları göster"*
- *"moment.js için alternatif öner"*
- *"Güven skoru 50'nin altındaki paketleri listele"*

**Mevcut MCP Araçları:**

| Araç | Açıklama |
|------|----------|
| `dep_oracle_scan` | Tam proje bağımlılık taraması |
| `dep_oracle_trust_score` | Tek paket güven skoru |
| `dep_oracle_blast_radius` | Paket etki analizi |
| `dep_oracle_zombies` | Tüm zombi bağımlılıkları listele |
| `dep_oracle_suggest_migration` | Alternatif paket önerileri |
| `dep_oracle_typosquat_check` | Paket adı typosquat risk kontrolü |
| `dep_oracle_compare` | İki paketi yan yana karşılaştır |
| `dep_oracle_report` | JSON rapor oluştur, opsiyonel dosyaya yaz |

## GitHub Actions (CI)

dep-oracle CI'da CLI ile çalışır. `uses:` ile çağrılacak ayrı bir action yoktur; önceki sürümlerdeki action 1.4.2'de kaldırıldı.

```yaml
name: Bağımlılık Güven Kontrolü
on: [pull_request]

permissions:
  contents: read
  security-events: write

jobs:
  dep-oracle:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with:
          node-version: '20'
      - name: dep-oracle Tarama
        run: npx dep-oracle scan --format sarif -o dep-oracle.sarif --min-score 60
        env:
          GITHUB_TOKEN: ${{ secrets.GITHUB_TOKEN }}
      - name: Sonuçları code scanning'e yükle
        # Tarama riskli bağımlılık yüzünden başarısız olsa da yükle
        if: ${{ !cancelled() }}
        uses: github/codeql-action/upload-sarif@v4
        with:
          sarif_file: dep-oracle.sarif
```

Bu konfigürasyonla:
- Her PR'da otomatik bağımlılık taraması yapılır
- Güven skoru 60'ın altında paket varsa tarama adımı işi başarısız sayar
- Yükleme adımı yine de çalışır, bulgular deponun Security sekmesinde görünür
- SARIF seviyeleri `--min-score`'a bağlı değildir: güven skoru 80'in altı uyarı, 50'nin altı hata; zombi bağımlılık uyarı, olası typosquat hata olarak yazılır
- Her bulgu paketin manifestteki satırını, taramanın çalıştığı klasöre göre göreli yolla gösterir

## Konfigürasyon

Proje kökünde `.dep-oraclerc.json` dosyası oluşturun:

```json
{
  "ignore": ["bilinen-riskli-ama-gerekli"]
}
```

Ya da `package.json` içinde tanımlayabilirsiniz:

```json
{
  "dep-oracle": {
    "ignore": []
  }
}
```

### Konfigürasyon Seçenekleri

| Seçenek | Varsayılan | Açıklama |
|---------|-----------|----------|
| `threshold` | - | Bu sürümde konfigürasyon anahtarı değil. Komut satırında `--min-score <n>` kullanın (varsayılan `50`). Altındaki paketler uyarı verir ve sıfır olmayan çıkış kodu döndürür |
| `ignore` | `[]` | Tarama dışında tutulacak paket listesi |
| `format` | - | Bu sürümde konfigürasyon anahtarı değil. Komut satırında `--format <table\|json\|html\|sarif>` ya da `--json` kullanın |
| `offline` | `false` | Bu sürümde konfigürasyon dosyasından okunmaz (komut satırındaki değer geçerli olur). `--offline` kullanın |
| `githubToken` | `null` | GitHub API rate limit'i artırmak için token (5000/saat vs 60/saat). `"$GITHUB_TOKEN"` gibi `$AD` ya da `${AD}` biçiminde yazılan değer o ortam değişkeninden okunur. Tanımlı değilse ya da değişken boşsa ortamdaki `GITHUB_TOKEN` ya da `DEP_ORACLE_GITHUB_TOKEN` kullanılır |
| `cacheTtl` | `86400` | Kabul edilir ama bu sürümde kullanılmaz; önbellek 24 saat sonra geçersiz olur |
| `weights` | yukarıda | Metrik bazında ağırlık (`security`, `maintainer`, `activity`, `popularity`, `funding`, `license`; her biri 0-1). Yalnız `scan`, `check`, `compare` ve `fix` komutları okur |
| `concurrency` | `6` | Eşzamanlı ağ isteği üst sınırı (1-20). Yalnız `scan`, `check`, `compare` ve `fix` komutları okur |

## Desteklenen Paket Yöneticileri

| Yönetici | Manifest Dosyası | Kilit Dosyası | Durum |
|----------|-------------------|---------------|-------|
| npm | `package.json` | `package-lock.json` | Destekleniyor |
| yarn | `package.json` | `yarn.lock` | Destekleniyor |
| pnpm | `package.json` | `pnpm-lock.yaml` | Destekleniyor |
| pip | `requirements.txt` | `Pipfile.lock` | Destekleniyor |
| poetry | `pyproject.toml` | `poetry.lock` | Destekleniyor |

## Karşılaştırma

| Özellik | npm audit | Dependabot | Socket.dev | Snyk | **dep-oracle** |
|---------|-----------|------------|------------|------|----------------|
| Bilinen CVE taraması | Var | Var | Var | Var | **Var** |
| Prediktif risk analizi | Yok | Yok | Kısmi | Kısmi | **Var** |
| Güven Skoru (0-100) | Yok | Yok | Yok | Yok | **Var** |
| Zombi tespiti | Yok | Yok | Yok | Yok | **Var** |
| Patlama yarıçapı | Yok | Kısmi | Yok | Yok | **Var** |
| Typosquat tespiti | Yok | Yok | Var | Yok | **Var** |
| Trend tahmini | Yok | Yok | Yok | Yok | **Var** |
| Göç danışmanı | Yok | Kısmi | Yok | Kısmi | **Var (158 paket)** |
| MCP entegrasyonu | Yok | Yok | Yok | Yok | **Var** |
| Sıfır kurulum (npx) | Var | Yok | Yok | Yok | **Var** |
| Ücretsiz ve açık kaynak | Var | Var | Freemium | Freemium | **Var** |

> **Not:** dep-oracle, kurumsal ortamlarda Snyk veya Socket.dev'in yerini almayı hedeflemez. Bu araçların özel güvenlik araştırma ekipleri ve CVE veritabanları vardır. dep-oracle, mevcut araçları tamamlayan **prediktif sinyallere** (güven skorları, bakım sağlığı, fonlama, zombi tespiti) odaklanır.

## Programatik API

```typescript
import { scan, checkPackage } from 'dep-oracle';

// Projeyi tara
const report = await scan({ dir: './benim-projem' });

// Tek paket kontrol et
const result = await checkPackage('express');
console.log(result.trustScore); // 74
console.log(result.isZombie);   // false
```

## Test Suite

Test dosyaları ve test sayıları:

```
13 test dosyası | 166 test | %100 başarılı

  trust-score.test.ts     34 test   Puanlama motoru, metrikler, kenar durumlar
  zombie-detector.test.ts 10 test   Zombi tespit mantığı
  typosquat.test.ts       15 test   Typosquat örüntü eşleştirme
  migration-advisor.test.ts 12 test Göç önerileri
  trend-predictor.test.ts 10 test   Trend tahmin motoru
  parsers.test.ts         17 test   npm + Python parser'ları
  cache.test.ts           15 test   Önbellek işlemleri
  logger.test.ts          17 test   Logger yardımcı aracı
  rate-limiter.test.ts    6 test    Rate limiter
  schema.test.ts          8 test    Zod şema doğrulama
  config.test.ts          9 test    Ayar yükleme, $AD token başvurusu
  scan-format.test.ts     9 test    HTML ve SARIF çıktısı, --format denetimi
  weights-single-source.test.ts 4 test   CLI ve motor aynı varsayılan ağırlıkla
```

```bash
npm test          # Tüm testleri çalıştır
npm run lint      # TypeScript tip kontrolü
```

## Değişiklik Günlüğü

v1.3.0 ve sonrası için [CHANGELOG.md](CHANGELOG.md) dosyasına bakın.

### v1.2.0 (2026-02-22)

- **Güvenlik**: MCP araçlarına path traversal koruması eklendi
- **Güvenlik**: Paket adı doğrulama (npm adlandırma kuralları)
- **Güvenlik**: HTML raporcu metrik değerlerinde XSS koruması
- **Güvenlik**: GitHub URL parser'da owner/repo format doğrulaması
- **Özellik**: Programatik API (`import { scan, checkPackage } from 'dep-oracle'`)
- **Özellik**: 3 yeni MCP aracı: `dep_oracle_typosquat_check`, `dep_oracle_compare`, `dep_oracle_report` (toplam 8)
- **Özellik**: GitHub Action artık doğru şekilde derleniyor
- **Düzeltme**: Collector timeout (30s) yavaş API'lerde takılmayı önler
- **Düzeltme**: Trust score ağırlık doğrulama, patch bonus mantık düzeltmesi
- **Düzeltme**: Python parser git URL fragment'larını koruyor
- **Düzeltme**: Typosquat 2 karakterlik homoglyph ikamelerini yakalıyor
- **Düzeltme**: `server.json` npm paketine dahil edildi

### v1.1.4 (2026-02-22)

- **Package.json Düzeltmesi**: npm'de README yerine literal string gösterilmesine neden olan geçersiz `readme` alanı kaldırıldı

### v1.1.3 (2026-02-22)

- **npm README Düzeltmesi**: npmjs.com'da artık İngilizce README görünüyor (Türkçe README npm paketinden hariç tutuldu)

### v1.1.2 (2026-02-22)

- **MCP Registry Linkleri**: Resmi dokümantasyon URL'sine güncellendi

### v1.1.1 (2026-02-22)

- **MCP Registry**: Resmi [MCP Registry](https://modelcontextprotocol.io/registry)'de `io.github.ertugrulakben/dep-oracle` olarak yayınlandı
- **Dinamik Versiyon**: MCP sunucusu ve SARIF raporcusu artık versiyonu package.json'dan okuyor

### v1.1.0 (2026-02-22)

- **Typosquat Tespiti**: 40+ kategoride 1.847+ bilinen pakete genişletildi, ayrıca dinamik npm registry sorgusu eklendi (en popüler 5.000 paket, 7 günlük önbellek)
- **Göç Danışmanı**: 131 paket eşleşmesi ve 192 daha güvenli alternatife genişletildi
- **Güven Skoru Kalibrasyonu**: Azalan güvenlik açığı cezası (ilk CVE en yüksek etki), hızlı yama bonusu (<=7 gün için +10)
- **Poetry.lock Desteği**: Python projeleri için tam poetry.lock ayrıştırma
- **Kapsamlı Test Suite**: 10 test dosyası, 144 test; tüm analizörler, parser'lar, önbellek ve yardımcı araçları kapsar
- **Türkçe README**: Tam Türkçe dokümantasyon
- **Dinamik CLI Versiyonu**: Versiyon otomatik olarak package.json'dan senkronize edilir

### v1.0.0 (2026-02-22)

- İlk sürüm
- 6 ağırlıklı metrikli Güven Skoru motoru
- npm + Python (pip, poetry, pyproject.toml) parser'ları
- Zombi tespiti, patlama yarıçapı analizi
- Levenshtein mesafesi ile typosquat tespiti
- Trend tahmini (3 aylık risk projeksiyonu)
- Küratörlü alternatiflerle göç danışmanı
- Terminal, HTML, JSON, SARIF çıktı formatları
- Claude Code entegrasyonu için MCP sunucusu
- GitHub Action desteği
- SQLite uyumlu önbellek ile çevrimdışı mod
- Rozet üreticisi (SVG)

## Katkıda Bulunma

Katkıda bulunmak istiyorsanız [CONTRIBUTING.md](CONTRIBUTING.md) dosyasına göz atın. Geliştirme ortamı kurulumu, kodlama standartları ve yeni collector/parser/analyzer ekleme rehberi orada.

Her türlü katkı değerlidir: hata bildirimi, dokümantasyon iyileştirmesi, yeni özellik önerisi veya kod katkısı.

## Lisans

[MIT](LICENSE) - [Ertuğrul Akben](https://ertugrulakben.com)
