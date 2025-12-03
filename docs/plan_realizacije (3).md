# Plan realizacije analitičkog sistema

## Osnovne pretpostavke

- POS se ne mijenja – koristi se postojeći sistem.
- Sa svake od ~65 lokacija dolazi:
  - podatak o prometu (prodaja po artiklu / transakciji)
  - podatak o stanju kase (gotovina, kartice, ostala plaćanja).
- Integracija je **batch** – satni ili dnevni export (nema real-time streaminga).
- Radi se samo s **domaćom valutom** (nema FX logike u prvoj verziji).
- Banke se **ne integrišu API‑jem** – eventualno kasnije ručni import izvoda radi analize, ali nije dio MVP‑a.
- Tehnologije:
  - Next.js / React + NextAuth (frontend i autentikacija)
  - Node.js / TypeScript (API sloj)
  - Prisma ORM + PostgreSQL (baza)
  - Python (pandas, numpy, Prophet / scikit‑learn) za analitiku i batch jobove.

---

## Faza 0 – Priprema i dizajn

### 0.1. Biznis scope i KPI

- Zakucati listu ključnih KPI:
  - DIO, DSO, DPO, CCC
  - promet po pumpi, marža, dead stock, slow‑moving stock
  - neto pozicija kompenzacija, barter exposure.
- Za svaki KPI definisati:
  - tačnu formulu
  - izvor podataka (koje tabele/kolone)
  - nivo agregacije (dnevno/mjesečno; pumpa / cijela mreža)
  - vlasnika KPI‑ja (ko je zadužen da definicija ostane konzistentna).

### 0.2. Dogovor oko POS exporta

Sa POS dobavljačem/IT timom definirati:

1. **Šta** se eksportuje:

   **Sales export** (promet)
   - datum i vrijeme transakcije
   - identifikator pumpe (station_code)
   - identifikator artikla (product_code)
   - količina
   - prodajna cijena
   - popust
   - način plaćanja (cash, card, bon, interno…)
   - ID POS transakcije

   **Cash export** (stanje kase)
   - datum (i sat, ako radiš satne snapshotove)
   - identifikator pumpe
   - stanje gotovine
   - stanje kartica (po tipu, ako treba)
   - ostala plaćanja (bonovi, vaučeri…)
   - eventualne korekcije / manjkovi / viškovi.

2. **Format fajlova**
   - CSV / TSV (idealno), sa UTF‑8 encodingom.
   - konzistentan separator (`,` ili `;`)
   - format datuma (ISO: `YYYY-MM-DD HH:MM:SS`).

3. **Naming standard** (primjeri)
   - `sales_{stationCode}_{YYYYMMDD_HH}.csv`
   - `cash_{stationCode}_{YYYYMMDD_HH}.csv`.

4. **Mjesto isporuke**
   - centralni **SFTP** ili mrežni folder (NAS) gdje sve pumpe ili centralni sistem snimaju fajlove.

5. **Raspored**
   - minimalno: 1x dnevno nakon zatvaranja dana,
   - poželjno: satni export (ili svaka 2–3 sata).

6. **Re‑export logika**
   - dogovoriti šta se dešava kad se retroaktivno isprave transakcije u POS‑u:
     - da li se šalje novi kompletan fajl za dan/sat,
     - ili log samo promjena.

### 0.3. Master podaci (šifrarnici)

- Definisati i napuniti osnovne šifrarnike:
  - `Stations` – kod pumpe, naziv, adresa, region, aktivna/neaktivna.
  - `Products` – kod artikla, naziv, kategorija (gorivo/shop), jedinica mjere, PDV stopa.
  - `Suppliers` i `Customers` – po potrebi (za AR/AP i kompenzacije).
- Odrediti „source of truth“:
  - npr. ERP/računovodstvo je primarni sistem za dobavljače i kupce,
  - master lista artikala može živjeti u ovom sistemu ili u ERP‑u.
- Definisati procese:
  - ko može dodavati/mijenjati šifrarnike,
  - kako se evidentiraju promjene (verzioniranje, effective_from datum).

### 0.4. Tehnička priprema

- Postaviti okruženja:
  - dev, test, prod Postgres instance,
  - hosting za Next.js/Node API (VPS ili cloud).
- Napraviti Git repozitorij:
  - monorepo (`/app`, `/analytics`), ili odvojeni backend/frontend/analytics repo.
- Postaviti osnovni CI:
  - lint, testovi, build.

---

## Faza 1 – Ingest POS podataka + core baza + osnovni dashboard

**Cilj:** centralizovati promet i stanje kase i imati osnovni pregled po pumpama.

### 1.1. Core baze podataka

Kreirati minimalni set tabela:

- `Stations`
  - `id`, `code`, `name`, `region`, `is_active`.

- `Products`
  - `id`, `code`, `name`, `category` (fuel/shop), `unit`.

- `Sales`
  - `id`
  - `station_id` (FK)
  - `product_id` (FK)
  - `datetime`
  - `quantity`
  - `unit_price`
  - `discount`
  - `payment_method`
  - `pos_transaction_id`.

- `CashRegisterSnapshots`
  - `id`
  - `station_id`
  - `snapshot_datetime`
  - `cash_amount`
  - `card_amount`
  - `other_amount`
  - `expected_amount`
  - `difference`.

Po potrebi dodati audit kolone (`created_at`, `updated_at`, `source_file` itd.).

### 1.2. Staging i ETL pipeline za POS export

1. **Staging folder**
   - na serveru npr. `/data/incoming/pos/` sa podfolderima po datumu.

2. **Job “File collector”**
   - preuzima fajlove sa SFTP / mrežnog diska u lokalni staging,
   - preimenuje ako treba prema standardu,
   - upisuje zapis u `ImportLogs`:
     - `file_name`, `file_type` (`sales` / `cash`),
     - `station_code`,
     - `period` (datum/sat),
     - `received_at`,
     - `status` (`received`, `parsed`, `loaded`, `failed`).

3. **Job “Parser” (Python ili Node)**
   - čita fajl, validira:
     - postojanje svih očekivanih kolona,
     - tipove (datumi, brojevi),
     - nema praznih ključnih polja (station_code, product_code, datetime).
   - zapisuje redove u `RawSales` i `RawCash` tabele:
     - originalne vrijednosti,
     - `source_file_name`,
     - `raw_imported_at`.

4. **Mapiranje na master podatke**
   - POS `station_code` → `Stations.id`,
   - POS `product_code` → `Products.id`.
   - zapisi bez match‑a:
     - upisati u `RejectedRows` ili `UnknownEntities`,
     - generisati data‑quality issue.

5. **Upis u core tabele**
   - za `Sales`: upsert po (`station_id`, `pos_transaction_id`) da izbjegneš duplikate kod re‑exporta,
   - za `CashRegisterSnapshots`: uniq ključ (`station_id`, `snapshot_datetime`).

6. **Scheduliranje**
   - sistemski cron ili scheduler u aplikaciji:
     - npr. svakih 60 minuta:
       - pokreni:
         - `collector`,
         - pa `parser/loader`.
   - logovi + notifikacija ako job padne.

### 1.3. Backend API za MVP

- `GET /api/stations` – lista pumpi.
- `GET /api/sales/summary?date_from&date_to&station_id` – agregirani promet (npr. po danu, pumpi).
- `GET /api/cash/summary?date_from&date_to&station_id` – stanje kase (dnevno ili satno).
- `GET /api/import-status` – status zadnjih import‑a po pumpi.

Dodati osnovnu autentikaciju (NextAuth) i role:
- `Admin`, `HQ_Finance`, `Station_Manager`.

### 1.4. Frontend – osnovni dashboardi

1. **Dashboard “Promet”**
   - filteri: period, pumpa, kategorija (gorivo/shop),
   - graf: promet po danu,
   - tabela: promet po pumpi (ukupno + prosjek po danu).

2. **Dashboard “Stanje kase”**
   - po pumpi:
     - prikaz gotovine, kartica, ostalog,
     - razlika `difference` (actual vs expected),
   - highlight većih odstupanja (npr. boja/red).

3. **Ekran “Status import‑a”**
   - lista pumpi i fajlova,
   - vrijeme zadnjeg uspješnog import‑a po pumpi,
   - broj fajlova / grešaka,
   - link na detaljan log.

**Definition of done – Faza 1**

- POS fajlovi se automatski povlače i upisuju u bazu.
- Dashboard prikazuje promet i stanje kase po pumpama za odabrani period.
- Sistem jasno pokazuje kada i gdje nedostaju podaci ili postoje greške u importu.

---

## Faza 2 – Zalihe, AR/AP, CCC + likvidnost i inventory dashboard

**Cilj:** imati pregled zaliha, potraživanja, obaveza i izračunat CCC.

### 2.1. Proširenje baze podataka

Dodati tabele:

- `InventorySnapshots`
  - `id`, `station_id`, `product_id`,
  - `snapshot_date`,
  - `quantity`,
  - `purchase_price`.

- `Suppliers` / `Customers`
  - osnovni podaci o partnerima.

- `Invoices`
  - `id`,
  - `partner_id`,
  - `invoice_number`,
  - `invoice_date`,
  - `due_date`,
  - `amount`,
  - `type` (`AP` = obaveze, `AR` = potraživanja),
  - `paid_date` (nullable).

Po potrebi dodatne tabele `Receivables` i `Payables` ako želiš detaljnije praćenje po dokumentima/ratama.

### 2.2. ETL za zalihe i AR/AP

1. Dogovor sa računovodstvom/ERP‑om:
   - standardni exporti:
     - otvorena potraživanja (AR),
     - otvorene obaveze (AP),
     - zalihe po artiklu/pumpi (dnevni ili mjesečni snapshoti).

2. Implementacija ETL jobova:
   - `inventory_loader`
   - `ar_loader`
   - `ap_loader`
   - validacija:
     - datumi nisu u budućnosti,
     - iznosi > 0,
     - due_date ≥ invoice_date,
     - partner postoji u `Suppliers`/`Customers`.

3. Rekonsilijacija:
   - izračunati:
     - ukupna AR, ukupna AP,
   - uporediti sa izvještajima iz računovodstva (kao sanity check).

### 2.3. Izračun KPI (DIO, DSO, DPO, CCC)

Implementirati Python job (batch):

1. Za odabrani period (npr. dnevni ili mjesečni):
   - `avg_inventory` (prosječne zalihe),
   - `COGS` (nabavna vrijednost prodate robe),
   - `receivables` (prosječna potraživanja),
   - `payables` (prosječne obaveze),
   - `sales` (ukupna prodaja za period).

2. Izračun:
   - `DIO = (avg_inventory / COGS) * 365`
   - `DSO = (receivables / sales) * 365`
   - `DPO = (payables / COGS) * 365`
   - `CCC = DIO + DSO – DPO`.

3. Rezultate upisati u `KPI_CCC`:
   - `date`, `level` (`company` / `station`),
   - `station_id` (nullable za company nivo),
   - `DIO`, `DSO`, `DPO`, `CCC`.

### 2.4. Likvidnost i inventory dashboardi + alerti

1. **Likvidnost dashboard**
   - graf CCC kroz vrijeme (npr. mjesečno),
   - DIO/DSO/DPO trend,
   - tabela: pumpe sa najlošijim CCC.

2. **Inventory dashboard**
   - dead stock (artikli bez prodaje X dana, ali imaju količinu),
   - slow‑moving stock (niska rotacija),
   - cover days (zalihe izražene u danima prodaje).

3. **Alerti**
   - `CCC` iznad definisanog praga,
   - `DSO` > X dana,
   - gorivo ispod minimalnih zaliha,
   - previsoke zalihe određenih artikala (prelaze definisani limit dana).

**Definition of done – Faza 2**

- Sistem može prikazati CCC i prateće KPI‑je po periodu i pumpi.
- Imaš jasnu sliku zaliha i problematičnih artikala (dead/slow‑moving).
- Postoje automatski alerti za ključne likvidnosne i inventory rizike.

---

## Faza 3 – Kompenzacije (barter) i rizik

**Cilj:** modelirati kompenzacijske ugovore i njihov uticaj na likvidnost i zalihe.

### 3.1. Struktura podataka za kompenzacije

Dodati tabele:

- `CompensationDeals`
  - `id`, `partner_id`,
  - `start_date`, `end_date`,
  - `status` (active/closed),
  - `notes`.

- `CompensationFuelDeliveries`
  - `id`, `deal_id`, `station_id`,
  - `delivery_date`,
  - `quantity`,
  - `value`.

- `CompensationGoodsReceipts`
  - `id`, `deal_id`, `product_id`,
  - `receipt_date`,
  - `quantity`,
  - `value`.

- `CompensationKPIs`
  - `deal_id`, `as_of_date`,
  - `net_barter_exposure`,
  - `realization_rate`,
  - `barter_inventory_burden`.

### 3.2. ETL / unos kompenzacija

- Kratkoročno:
  - definisati Excel template za unos:
    - ugovora,
    - isporuka goriva,
    - primljene robe.
  - frontend upload:
    - korisnik upload‑uje fajl,
    - backend ga parsira i upisuje u tabele,
    - greške idu u `RejectedRows`.

- Dugoročno:
  - moguće povezivanje sa računovodstvom ako se kompenzacije već tamo vode.

### 3.3. Izračun KPI za kompenzacije

Python job:

- za svaki `deal_id` i `as_of_date`:

  - `ValueFuelDelivered` – suma vrijednosti goriva isporučenog partneru,
  - `ValueGoodsReceived` – suma vrijednosti primljene robe,
  - `NetBarterExposure = ValueFuelDelivered – ValueGoodsReceived`,
  - `RealizationRate = ValueGoodsReceived / ValueFuelDelivered`,
  - `BarterInventoryBurden` – udio kompenzirane robe u ukupnim zalihama.

- upis u `CompensationKPIs`.

### 3.4. Compensation dashboard i alerti

1. **Dashboard “Compensation”**
   - lista ugovora (filter: partner, status),
   - za svaki:
     - neto pozicija (NBE),
     - realization rate,
     - vrijednost robe iz kompenzacija u zalihama,
   - link na detalje po isporukama i primljenoj robi.

2. **Alerti**
   - `NetBarterExposure` iznad definisanog limita,
   - kompenzirana roba koja stoji kao dead stock (bez prodaje X dana).

**Definition of done – Faza 3**

- Svi kompenzacijski ugovori i tokovi (gorivo/roba) su vidljivi u sistemu.
- KPI‑jevi kompenzacija se automatski računaju.
- Postoje alerti za prevelike pozicije i neefikasne kompenzacije.

---

## Faza 4 – Predikcija (forecasting) i optimizacija

**Cilj:** koristiti historijske podatke za predikciju potražnje i optimizaciju narudžbi.

### 4.1. Dataset za modele

- Python skripta koja priprema dataset:
  - za svaki dan, pumpu i artikal:
    - `date`, `station_id`, `product_id`,
    - `quantity_sold`, `revenue`,
    - `inventory_level` (kraj dana),
    - `price`,
    - `day_of_week`, `month`, `is_holiday`, `season`.
- Po potrebi spojiti i:
  - vremenske uslove,
  - posebne evente (akcije, kampanje).

### 4.2. Demand forecasting

- Izabrati početni model (npr. Prophet ili klasični time‑series).
- Strategija:
  - za početak forecast po:
    - `station_id + category` (fuel vs shop, glavne kategorije),
  - kasnije proširiti na ključne artikle.

- Python job:
  - za svaku seriju:
    - trenira model na historiji,
    - radi backtesting (MAPE, RMSE),
    - generiše forecast za narednih X dana,
    - rezultate upisuje u `Forecasts`:
      - `date`, `entity_type` (station/category/product),
      - `entity_id`,
      - `forecast_quantity`,
      - `model_version`,
      - `mape`, `rmse`.

### 4.3. Optimalna narudžba

- Definisati logiku narudžbi:
  - `ReorderPoint = demand_per_day * lead_time + safety_stock`.
- Python job `OrderRecommendations`:
  - koristi:
    - forecast,
    - trenutne zalihe,
    - minimalne/maksimalne zalihe,
    - rok isporuke dobavljača,
  - računa:
    - `recommended_order_qty` po pumpi i artiklu/kategoriji,
  - upisuje u `Recommendations`:
    - `station_id`, `product_id`/`category_id`,
    - `recommended_qty`,
    - `reason` (JSON sa detaljima),
    - `created_at`.

### 4.4. Frontend – preporuke i „what‑if“

- Ekran “Preporuke za nabavku”:
  - lista preporučenih narudžbi po pumpi,
  - filteri po kategoriji i datumu,
  - user može:
    - prihvatiti,
    - djelimično prihvatiti (izmjena količine),
    - odbiti (uz komentar).

- Jednostavan “what‑if”:
  - promijeni količinu forecastirane prodaje ili lead time,
  - vidi kako se mijenja preporučena narudžba.

**Definition of done – Faza 4**

- Sistem automatski računa predikcije i sprema ih u bazu.
- Generišu se preporuke za narudžbe koje korisnik može pregledati i korigovati.
- Postoji osnovna evaluacija tačnosti modela (forecast vs actual).

---

## Faza 5 – Operativizacija, sigurnost i governance

**Cilj:** da sistem bude stabilan, siguran i široko usvojen u organizaciji.

### 5.1. Uloge i prava pristupa (RBAC)

- Definisati role:
  - `Admin`,
  - `HQ_Finance`,
  - `HQ_Procurement`,
  - `Station_Manager`,
  - `Analyst`.
- Za svaki modul odrediti:
  - ko vidi sve pumpe,
  - ko vidi samo svoju pumpu,
  - ko smije mijenjati šifrarnike,
  - ko smije raditi upload fajlova,
  - ko smije override‑ovati preporuke.

Implementacija:
- NextAuth za autentikaciju,
- middleware na API‑ju za provjeru role i dozvoljenog skupa `station_id`.

### 5.2. Monitoring i alerti sistema

- Sistem‑health dashboard:
  - status ETL jobova (POS, AR/AP, inventory, kompenzacije, forecast),
  - broj grešaka po danu,
  - vrijeme zadnjeg uspješnog run‑a svakog joba.

- Notifikacije:
  - email/Slack kada:
    - ETL job padne,
    - fajlovi iz POS‑a nedostaju od određene pumpe,
    - broj transakcija je neuobičajeno nizak (potencijalan tehnički problem).

### 5.3. Data quality dashboard

- KPI kvaliteta podataka:
  - % transakcija sa greškom,
  - broj nepoznatih artikala/pumpi,
  - broj `RejectedRows` po danu,
  - trend poboljšanja kvaliteta podataka.

### 5.4. Dokumentacija i obuka

- “Playbook” po ulozi:
  - šta korisnik treba pogledati svako jutro,
  - koje alerte pratiti,
  - koje akcije preduzeti.
- Tehnička dokumentacija:
  - ER dijagram,
  - opis ETL procesa,
  - opis API endpointa,
  - opis modela i KPI formula.
- Obuka korisnika:
  - 1–2 trening sesije (uživo/online),
  - prikupljanje feedbacka,
  - plan iteracija (v1.1, v1.2…).

---

## Kratki rezime

- Sistem je zasnovan na **batch ingestu** (satni/dnevni exporti) iz POS‑a i računovodstva.
- Faze idu od osnove (core POS podaci i jednostavni dashboardi) do napredne analitike (kompenzacije, forecasting, optimizacija).
- Svaka faza ima jasno definisane:
  - tabele i ETL procese,
  - dashboarde i API endpoint‑e,
  - „definition of done“ kriterije.

Ovaj plan možeš koristiti kao osnovu za projektnu dokumentaciju, JIRA taskove i komunikaciju sa IT/poslovnim timovima.
