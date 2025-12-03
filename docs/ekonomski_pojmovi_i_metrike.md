# Ekonomski pojmovi i metrike – detaljna objašnjenja

Ovaj dokument objašnjava ekonomske pojmove i metrike koje se koriste u planu analitičkog sistema (likvidnost, zalihe, prodaja, kompenzacije, optimizacija).

---

## 1. Osnovni pojmovi

### 1.1. Prihodi (Sales / Revenue)

**Prihodi** su ukupna vrijednost prodaje robe ili usluga u određenom periodu.

- Tipično se računaju kao:
  - `Prihodi = prodajna cijena × količina`.
- U sistemu se prate po:
  - pumpi,
  - artiklu,
  - danu/satu,
  - načinu plaćanja.

Prihodi su baza za većinu ostalih metrika (marža, DSO, profitabilnost).

---

### 1.2. Trošak prodate robe – COGS (Cost of Goods Sold)

**COGS** je nabavna vrijednost robe koja je prodata u određenom periodu.

- Formula na visokom nivou:
  - `COGS = Početne zalihe + Nabavke – Završne zalihe`.
- U kontekstu pumpi:
  - gorivo – nabavna cijena po litri × prodata količina,
  - shop artikli – nabavna cijena × prodata količina.

COGS se koristi u:
- izračunu **bruto marže**,
- izračunu **DIO** i **DPO**.

---

### 1.3. Potraživanja (Accounts Receivable – AR)

**Potraživanja** su iznosi koje kupci duguju kompaniji za već isporučenu robu ili uslugu (npr. fakture na odgođeno plaćanje).

- Primjeri:
  - fakture za pravna lica,
  - fakture za kompenzacije prije konačnog zatvaranja.

Koriste se u izračunu **DSO** i u analizama likvidnosti.

---

### 1.4. Obaveze (Accounts Payable – AP)

**Obaveze** su iznosi koje kompanija duguje dobavljačima (za gorivo, robu, usluge) i još nisu plaćeni.

- Primjeri:
  - fakture dobavljača goriva,
  - fakture dobavljača robe za shop.

Koriste se u izračunu **DPO** i u planiranju novčanih izlaza.

---

### 1.5. Radni kapital (Working Capital)

**Radni kapital** = kratkotrajna imovina – kratkoročne obaveze.

- U jednostavnijoj verziji:
  - `Radni kapital ≈ Zalihe + Potraživanja – Obaveze`.
- Pozitivan radni kapital znači da firma ima dovoljno kratkoročnih sredstava da pokrije kratkoročne obaveze.
- Direktno je povezan sa **CCC (Cash Conversion Cycle)**.

---

## 2. Likvidnost – CCC i povezane metrike

### 2.1. DIO – Days Inventory Outstanding

**DIO** pokazuje prosječan broj dana koliko je novac „zaključan“ u zalihama prije nego što se ta roba proda.

**Formula:**
```text
DIO = (Prosječne zalihe / COGS) × 365
```

- **Prosječne zalihe**:
  - prosjek početnih i završnih zaliha u posmatranom periodu,
  - za preciznije računanje može se koristiti prosjek dnevnih/mjesečnih stanja.
- **Tumačenje:**
  - veći DIO = roba se sporije okreće, više novca je blokirano u zalihama,
  - manji DIO = brža rotacija, efikasnije korištenje radnog kapitala.

---

### 2.2. DSO – Days Sales Outstanding

**DSO** pokazuje prosječan broj dana koliko traje da se naplate potraživanja (fakture) od kupaca.

**Formula:**
```text
DSO = (Potraživanja / Ukupna prodaja) × 365
```

- **Potraživanja**:
  - prosječna vrijednost otvorenih (nenaplaćenih) faktura u periodu.
- **Tumačenje:**
  - veći DSO = kupci duže kasne sa plaćanjem,
  - manji DSO = brže pretvaranje prodaje u gotovinu.

---

### 2.3. DPO – Days Payables Outstanding

**DPO** pokazuje prosječan broj dana koliko kompanija „drži“ neplaćene fakture dobavljačima (koliko sporo plaća obaveze).

**Formula:**
```text
DPO = (Obaveze / Nabavna vrijednost (COGS)) × 365
```

- **Obaveze**:
  - prosječna vrijednost otvorenih obaveza prema dobavljačima.
- **Tumačenje:**
  - veći DPO = firma duže koristi „besplatno“ finansiranje od dobavljača,
  - prenizak DPO može značiti da se plaća prebrzo (neiskorišteni uslovi odgode).

---

### 2.4. CCC – Cash Conversion Cycle

**Cash Conversion Cycle (CCC)** mjeri za koliko dana se u prosjeku novac uložen u robu pretvara nazad u gotovinu.

**Formula:**
```text
CCC = DIO + DSO – DPO
```

- Ako je CCC visok:
  - novac je dugo „zarobljen“ u zalihama i potraživanjima,
  - firma je likvidnosno „teža“.
- Niži CCC:
  - brži ciklus pretvaranja investicija u robu u gotovinu,
  - bolja likvidnost.

---

## 3. Zalihe i rotacija

### 3.1. Obrt zaliha (Inventory Turnover)

**Obrt zaliha** pokazuje koliko puta u određenom periodu firma proda i obnovi svoj nivo zaliha.

**Formula:**
```text
Obrt zaliha = COGS / Prosječne zalihe
```

- Veći obrt = brža rotacija, efikasnije upravljanje zalihama.
- Niži obrt = roba stoji, potencijalni dead stock.

---

### 3.2. Dead stock

**Dead stock** je roba koja se ne prodaje uopšte ili praktično uopšte u definisanom periodu.

- Tipično se definiše kao:
  - artikli koji **nisu imali prodaju X dana**, a i dalje su na zalihama.
- Posljedice:
  - vezan kapital,
  - rizik zastarijevanja, kvarenja ili rasprodaje sa velikim popustom.
- U analitičkom sistemu:
  - identifikuje se lista ovih artikala po pumpi,
  - koristi se za akcije:
    - rasprodaje,
    - povrat dobavljaču,
    - interni transfer.

---

### 3.3. Slow-moving stock

**Slow-moving stock** su artikli koji se prodaju sporo, ali ipak imaju prodaju.

- Tipično:
  - nizak obrt zaliha,
  - prodaja postoji, ali je mala u odnosu na nivo zaliha.
- Koriste se pragovi:
  - npr. „sporo“ = obrt zaliha < određene granice,
  - ili zalihe pokrivaju više od X dana prosječne prodaje.

---

### 3.4. Cover days / Days of supply

**Cover days** (ili **days of supply**) pokazuju koliko dana trenutne zalihe pokrivaju prosječnu prodaju.

**Formula:**
```text
Cover days = Zalihe / Prosječna dnevna prodaja
```

- Ako je cover days previsok:
  - previše zaliha (rizik dead/slow-moving stocka).
- Ako je prenizak:
  - rizik stockout‑a (nedostatka robe).

---

## 4. Marža i profitabilnost

### 4.1. Bruto marža (Gross Margin)

**Bruto marža** mjeri koliko od prihoda ostaje nakon što se pokrije COGS (nabavna vrijednost prodate robe).

**Apsolutna bruto marža:**
```text
Bruto marža = Prihodi – COGS
```

**Procentualna bruto marža:**
```text
Bruto marža % = (Bruto marža / Prihodi) × 100
```

- Koristi se po:
  - artiklu, kategoriji, pumpi, cijeloj firmi.
- Viša marža = veći prostor za pokrivanje ostalih troškova (plate, renta, energija, marketing).

---

### 4.2. Neto profit

**Neto profit** je krajnja dobit nakon svih troškova, uključujući:

- COGS,
- operativne troškove (plate, energija, zakup),
- amortizaciju,
- kamate,
- porez na dobit.

U analitičkom sistemu ga obično ne računaš direktno, već preuzimaš iz računovodstva, ali ga možeš povezati sa:

- pumpom,
- kategorijom,
- kanalima prodaje.

---

## 5. Kompenzacije (barter) – specifične metrike

### 5.1. Net Barter Exposure (NBE)

**Net Barter Exposure** pokazuje neto poziciju kompenzacije prema partneru.

**Formula (po pojedinom deal‑u):**
```text
NBE = Vrijednost goriva isporučenog partneru – Vrijednost primljene robe
```

- Ako je NBE > 0:
  - partner ti „duguje“ robu (više goriva je isporučeno nego robe primljeno).
- Ako je NBE < 0:
  - primio si više robe nego što si isporučio goriva (potencijalno dobro, ali treba gledati kako se ta roba prodaje).

---

### 5.2. Barter Inventory Burden

**Barter Inventory Burden** mjeri koliki dio tvojih zaliha čini roba primljena kroz kompenzacije.

**Formula (u %):**
```text
Barter Inventory Burden = (Vrijednost zalihâ iz kompenzacija / Ukupna vrijednost zalihâ) × 100
```

- Visok udio može značiti:
  - da te kompenzacije opterećuju zalihama koje se sporo prodaju.

---

### 5.3. Barter Realization Rate

**Barter Realization Rate** pokazuje koliko se kompenzacijska roba zaista „realizuje“ kroz prodaju.

Moguće definicije, npr.:

1. **Na nivou ugovora:**
```text
Barter Realization Rate = Vrijednost robe koja je prodata / Ukupna vrijednost robe primljene u kompenzaciji
```

2. **Kao odnos roba vs gorivo:**
```text
Barter Realization Rate = Vrijednost primljene robe / Vrijednost goriva isporučenog partneru
```

- Nizak ratio:
  - roba se ne prodaje dovoljno brzo ili se prodaje ispod stvarne vrijednosti.

---

## 6. Optimizacija nabavke

### 6.1. EOQ – Economic Order Quantity

**EOQ** je teorijski optimalna količina narudžbe koja minimizira ukupne troškove:

- troškove naručivanja (svaki put kada radiš narudžbu),
- troškove držanja zaliha.

Klasična formula:
```text
EOQ = √(2 × D × S / H)
```
gdje je:
- `D` – godišnja potražnja,
- `S` – trošak jedne narudžbe,
- `H` – godišnji trošak držanja jedne jedinice zalihe.

U praksi za početak često koristiš uproštene verzije (min/max zalihe, cover days).

---

### 6.2. Sigurnosne zalihe (Safety stock)

**Safety stock** je dodatna količina zaliha koju držiš iznad očekivane potražnje, kao zaštitu od:

- nepredviđenih skokova u potražnji,
- kašnjenja dobavljača.

Što je veća neizvjesnost (volatilnost potražnje i lead time‑a), to je veći safety stock.

---

### 6.3. Reorder point

**Reorder point (ROP)** je nivo zalihe na kojem treba pokrenuti novu narudžbu.

Tipična formula:
```text
ROP = Potražnja po danu × Lead time (u danima) + Safety stock
```

Kada zalihe padnu na ili ispod ROP, sistem generiše signal za narudžbu.

---

## 7. Metrike kvaliteta predikcije (forecasting)

### 7.1. MAPE – Mean Absolute Percentage Error

**MAPE** je prosječna apsolutna procentualna greška između prognozirane i stvarne vrijednosti.

**Formula:**
```text
MAPE = (1/n) × Σ |(Actual_t – Forecast_t) / Actual_t| × 100%
```

- Što je MAPE niži, to je model tačniji.
- Problematičan kod vrlo malih stvarnih vrijednosti (kada je Actual blizu 0).

---

### 7.2. WAPE – Weighted Absolute Percentage Error

**WAPE** je sličan MAPE‑u, ali teži greške prema veličini (ukupnoj količini).

**Formula:**
```text
WAPE = (Σ |Actual_t – Forecast_t|) / Σ Actual_t × 100%
```

- Više je robustan u odnosu na MAPE kada imaš dosta malih vrijednosti.

---

### 7.3. RMSE – Root Mean Squared Error

**RMSE** je korijen prosječne kvadratne greške.

**Formula:**
```text
RMSE = √( (1/n) × Σ (Actual_t – Forecast_t)² )
```

- Osjetljiv na velike greške (outliere),
- Koristan kada želiš jače penalizovati velike promašaje.

---

## 8. Zaključak

Ove metrike i pojmovi zajedno omogućavaju:

- kontrolu likvidnosti (DIO, DSO, DPO, CCC),
- efikasno upravljanje zalihama (obrt, dead/slow-moving, cover days),
- razumijevanje profitabilnosti (bruto marža, neto profit),
- upravljanje rizikom kompenzacija (NBE, burden, realization rate),
- optimizaciju nabavke i logistike (EOQ, safety stock, ROP),
- evaluaciju kvaliteta predikcije (MAPE, WAPE, RMSE).

Kada su dobro implementirane u sistemu, ove metrike omogućavaju da menadžment donosi odluke zasnovane na podacima, a ne na osjećaju, i da na vrijeme prepozna probleme u likvidnosti, zalihama i kompenzacijama.
