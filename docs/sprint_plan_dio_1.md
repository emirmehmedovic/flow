# 🚀 SPRINT PLAN - DIO 1: Foundation & Infrastructure
## Analitički Sistem za Upravljanje Likvidnošću i Zalihama - Benzinske Pumpe

---

# 📋 Pregled DIO 1

**Obuhvata:** Sprint 0 - Sprint 5  
**Trajanje:** ~6-8 sedmica  
**Fokus:** Postavljanje temelja sistema, baze podataka, autentifikacije, importa podataka i osnovnih CRUD operacija

---

# 🎯 Tehnološki Stack

## Frontend
- **Next.js 14+** (App Router)
- **React 18+** (Server Components)
- **TypeScript**
- **Tailwind CSS**
- **Apache ECharts + Recharts** (vizualizacije)
- **React Query / SWR** (data fetching)
- **Zod** (validacija)

## Backend
- **Next.js API Routes** (REST API)
- **Prisma ORM**
- **PostgreSQL 15+**
- **NextAuth.js** (autentifikacija)

## Python Analytics Service
- **FastAPI**
- **pandas, numpy**
- **Prophet / scikit-learn** (ML)
- **SQLAlchemy** (DB pristup)

## DevOps
- **Docker & Docker Compose**
- **NGINX** (reverse proxy)
- **Git** (version control)

---

# 📊 Ekonomski KPI-jevi (Bosanski nazivi)

## 1. Likvidnost
- **DIO** - Dani Vezanih Zaliha (Days Inventory Outstanding)
- **DSO** - Dani Naplate Potraživanja (Days Sales Outstanding)
- **DPO** - Dani Odgode Plaćanja Obaveza (Days Payables Outstanding)
- **CCC** - Ciklus Konverzije Gotovine (Cash Conversion Cycle)

## 2. Zalihe
- **Obrt Zaliha** (Inventory Turnover)
- **Mrtve Zalihe** (Dead Stock)
- **Spore Zalihe** (Slow-moving Stock)
- **Dani Pokrića** (Cover Days / Days of Supply)

## 3. Profitabilnost
- **Bruto Marža** (Gross Margin)
- **Bruto Marža %** (Gross Margin Percentage)
- **Neto Profit** (Net Profit)

## 4. Kompenzacije (Barter)
- **NBE** - Neto Pozicija Kompenzacija (Net Barter Exposure)
- **Opterećenje Zaliha Kompenzacijama** (Barter Inventory Burden)
- **Stopa Realizacije Kompenzacija** (Barter Realization Rate)

## 5. Optimizacija
- **EOQ** - Ekonomična Količina Narudžbe (Economic Order Quantity)
- **Sigurnosne Zalihe** (Safety Stock)
- **Tačka Ponovne Narudžbe** (Reorder Point)

## 6. Tačnost Predikcije
- **MAPE** - Prosječna Apsolutna Procentualna Greška
- **WAPE** - Težinska Apsolutna Procentualna Greška
- **RMSE** - Korijen Prosječne Kvadratne Greške

---

# 🗄️ Database Schema - Konceptualni Model

## Glavne Tabele

### 1. **companies** (Kompanije)
```prisma
model Company {
  id          String   @id @default(cuid())
  naziv       String   // Naziv kompanije
  pib         String?  @unique // PIB
  adresa      String?
  telefon     String?
  email       String?
  createdAt   DateTime @default(now())
  updatedAt   DateTime @updatedAt
  
  stations    Station[]
  users       User[]
}
```

### 2. **stations** (Pumpe/Lokacije)
```prisma
model Station {
  id              String   @id @default(cuid())
  companyId       String
  naziv           String   // Naziv pumpe
  lokacija        String   // Adresa
  tip             String   // "pumpa", "pumpa+shop", "samo_shop"
  aktivna         Boolean  @default(true)
  latitude        Float?
  longitude       Float?
  createdAt       DateTime @default(now())
  updatedAt       DateTime @updatedAt
  
  company         Company  @relation(fields: [companyId], references: [id])
  products        StationProduct[]
  sales           Sale[]
  inventorySnapshots InventorySnapshot[]
  purchaseOrders  PurchaseOrder[]
  
  @@index([companyId])
}
```

### 3. **categories** (Kategorije Proizvoda)
```prisma
model Category {
  id          String   @id @default(cuid())
  naziv       String   // "Gorivo", "Cigarete", "Pića", "Hrana"
  opis        String?
  parentId    String?  // Za hijerarhiju kategorija
  createdAt   DateTime @default(now())
  
  parent      Category?  @relation("CategoryHierarchy", fields: [parentId], references: [id])
  children    Category[] @relation("CategoryHierarchy")
  products    Product[]
}
```

### 4. **products** (Proizvodi/Artikli)
```prisma
model Product {
  id              String   @id @default(cuid())
  sifra           String   @unique // Šifra artikla
  barkod          String?  @unique
  naziv           String   // Naziv proizvoda
  categoryId      String
  jedinicaMjere   String   // "litar", "komad", "kilogram"
  opis            String?
  aktivanProizvod Boolean  @default(true)
  createdAt       DateTime @default(now())
  updatedAt       DateTime @updatedAt
  
  category        Category @relation(fields: [categoryId], references: [id])
  stationProducts StationProduct[]
  salesItems      SaleItem[]
  inventoryItems  InventoryItem[]
  poItems         PurchaseOrderItem[]
  
  @@index([categoryId])
  @@index([sifra])
}
```

### 5. **station_products** (Proizvodi po Pumpi)
```prisma
model StationProduct {
  id                String   @id @default(cuid())
  stationId         String
  productId         String
  nabavnaCijena     Decimal  @db.Decimal(10, 2) // Nabavna cijena
  prodajnaCijena    Decimal  @db.Decimal(10, 2) // Prodajna cijena
  minZalihe         Decimal  @db.Decimal(10, 2) // Minimalne zalihe
  maxZalihe         Decimal  @db.Decimal(10, 2) // Maksimalne zalihe
  aktivanNaPumpi    Boolean  @default(true)
  createdAt         DateTime @default(now())
  updatedAt         DateTime @updatedAt
  
  station           Station  @relation(fields: [stationId], references: [id])
  product           Product  @relation(fields: [productId], references: [id])
  
  @@unique([stationId, productId])
  @@index([stationId])
  @@index([productId])
}
```

### 6. **sales** (Prodaja - Zaglavlje)
```prisma
model Sale {
  id              String   @id @default(cuid())
  stationId       String
  datumVrijeme    DateTime // Datum i vrijeme transakcije
  posTransakcijaId String? // ID iz POS sistema
  ukupnoIznos     Decimal  @db.Decimal(10, 2)
  ukupnoCOGS      Decimal  @db.Decimal(10, 2) // Ukupna nabavna vrijednost
  nacinPlacanja   String   // "gotovina", "kartica", "virman", "kompenzacija"
  kupac           String?  // Ime kupca (za B2B)
  napomena        String?
  createdAt       DateTime @default(now())
  
  station         Station  @relation(fields: [stationId], references: [id])
  items           SaleItem[]
  
  @@index([stationId])
  @@index([datumVrijeme])
  @@index([nacinPlacanja])
}
```

### 7. **sale_items** (Stavke Prodaje)
```prisma
model SaleItem {
  id              String   @id @default(cuid())
  saleId          String
  productId       String
  kolicina        Decimal  @db.Decimal(10, 3)
  cijena          Decimal  @db.Decimal(10, 2) // Prodajna cijena po jedinici
  nabavnaCijena   Decimal  @db.Decimal(10, 2) // Nabavna cijena po jedinici
  popust          Decimal  @db.Decimal(5, 2) @default(0) // Popust %
  ukupnoIznos     Decimal  @db.Decimal(10, 2) // Ukupan iznos stavke
  ukupnoCOGS      Decimal  @db.Decimal(10, 2) // Nabavna vrijednost stavke
  
  sale            Sale     @relation(fields: [saleId], references: [id], onDelete: Cascade)
  product         Product  @relation(fields: [productId], references: [id])
  
  @@index([saleId])
  @@index([productId])
}
```

### 8. **inventory_snapshots** (Snimci Stanja Zaliha)
```prisma
model InventorySnapshot {
  id          String   @id @default(cuid())
  stationId   String
  datum       DateTime // Datum inventure
  tip         String   // "dnevna", "mjesečna", "godišnja", "ad-hoc"
  napomena    String?
  createdAt   DateTime @default(now())
  
  station     Station  @relation(fields: [stationId], references: [id])
  items       InventoryItem[]
  
  @@index([stationId])
  @@index([datum])
}
```

### 9. **inventory_items** (Stavke Zaliha)
```prisma
model InventoryItem {
  id              String   @id @default(cuid())
  snapshotId      String
  productId       String
  kolicina        Decimal  @db.Decimal(10, 3) // Količina na zalihama
  nabavnaCijena   Decimal  @db.Decimal(10, 2) // Nabavna cijena
  prodajnaCijena  Decimal  @db.Decimal(10, 2) // Prodajna cijena
  ukupnaVrijednost Decimal @db.Decimal(12, 2) // kolicina * nabavnaCijena
  
  snapshot        InventorySnapshot @relation(fields: [snapshotId], references: [id], onDelete: Cascade)
  product         Product  @relation(fields: [productId], references: [id])
  
  @@index([snapshotId])
  @@index([productId])
}
```

### 10. **suppliers** (Dobavljači)
```prisma
model Supplier {
  id          String   @id @default(cuid())
  naziv       String
  pib         String?
  adresa      String?
  kontaktOsoba String?
  telefon     String?
  email       String?
  usloviPlacanja Int?  // Broj dana odgode plaćanja
  aktivan     Boolean  @default(true)
  createdAt   DateTime @default(now())
  updatedAt   DateTime @updatedAt
  
  purchaseOrders PurchaseOrder[]
}
```

### 11. **purchase_orders** (Narudžbenice/Nabavke)
```prisma
model PurchaseOrder {
  id              String   @id @default(cuid())
  stationId       String
  supplierId      String
  brojNarudzbe    String   @unique
  datumNarudzbe   DateTime
  datumIsporuke   DateTime?
  ukupanIznos     Decimal  @db.Decimal(12, 2)
  status          String   // "naručeno", "isporučeno", "fakturisano", "plaćeno"
  rokPlacanja     DateTime? // Datum dospijeća
  datumPlacanja   DateTime? // Stvarni datum plaćanja
  napomena        String?
  createdAt       DateTime @default(now())
  updatedAt       DateTime @updatedAt
  
  station         Station  @relation(fields: [stationId], references: [id])
  supplier        Supplier @relation(fields: [supplierId], references: [id])
  items           PurchaseOrderItem[]
  
  @@index([stationId])
  @@index([supplierId])
  @@index([datumNarudzbe])
  @@index([status])
}
```

### 12. **purchase_order_items** (Stavke Narudžbi)
```prisma
model PurchaseOrderItem {
  id              String   @id @default(cuid())
  purchaseOrderId String
  productId       String
  kolicina        Decimal  @db.Decimal(10, 3)
  nabavnaCijena   Decimal  @db.Decimal(10, 2)
  ukupnoIznos     Decimal  @db.Decimal(12, 2)
  
  purchaseOrder   PurchaseOrder @relation(fields: [purchaseOrderId], references: [id], onDelete: Cascade)
  product         Product  @relation(fields: [productId], references: [id])
  
  @@index([purchaseOrderId])
  @@index([productId])
}
```

### 13. **receivables** (Potraživanja)
```prisma
model Receivable {
  id              String   @id @default(cuid())
  companyId       String
  stationId       String?
  brojFakture     String   @unique
  datumIzdavanja  DateTime
  datumDospijeca  DateTime
  datumNaplate    DateTime?
  iznos           Decimal  @db.Decimal(12, 2)
  naplaceniIznos  Decimal  @db.Decimal(12, 2) @default(0)
  status          String   // "otvoreno", "djelimično_naplaćeno", "naplaćeno", "stornirano"
  kupac           String
  napomena        String?
  createdAt       DateTime @default(now())
  updatedAt       DateTime @updatedAt
  
  @@index([companyId])
  @@index([status])
  @@index([datumDospijeca])
}
```

### 14. **payables** (Obaveze)
```prisma
model Payable {
  id              String   @id @default(cuid())
  companyId       String
  supplierId      String
  brojFakture     String   @unique
  datumIzdavanja  DateTime
  datumDospijeca  DateTime
  datumPlacanja   DateTime?
  iznos           Decimal  @db.Decimal(12, 2)
  placeniIznos    Decimal  @db.Decimal(12, 2) @default(0)
  status          String   // "otvoreno", "djelimično_plaćeno", "plaćeno", "stornirano"
  napomena        String?
  createdAt       DateTime @default(now())
  updatedAt       DateTime @updatedAt
  
  @@index([companyId])
  @@index([supplierId])
  @@index([status])
  @@index([datumDospijeca])
}
```

### 15. **users** (Korisnici)
```prisma
model User {
  id            String    @id @default(cuid())
  companyId     String
  email         String    @unique
  ime           String
  prezime       String
  password      String    // Hashed
  role          String    // "admin", "manager", "analyst", "viewer"
  aktivanKorisnik Boolean @default(true)
  createdAt     DateTime  @default(now())
  updatedAt     DateTime  @updatedAt
  
  company       Company   @relation(fields: [companyId], references: [id])
  sessions      Session[]
  
  @@index([companyId])
  @@index([email])
}
```

### 16. **sessions** (Sesije - NextAuth)
```prisma
model Session {
  id           String   @id @default(cuid())
  userId       String
  sessionToken String   @unique
  expires      DateTime
  
  user         User     @relation(fields: [userId], references: [id], onDelete: Cascade)
  
  @@index([userId])
}
```

---

# 🏃 SPRINT 0: Project Setup & Infrastructure
**Trajanje:** 3-5 dana  
**Cilj:** Postaviti razvojno okruženje, inicijalizirati projekat, Docker kontejnere i osnovnu strukturu

## Prerequisites
- Node.js 18+ instaliran
- PostgreSQL 15+ instaliran (ili Docker)
- Python 3.10+ instaliran
- Git instaliran
- VS Code ili IntelliJ IDEA

---

## 📝 Task Lista

### Task 0.1: Inicijalizacija Next.js projekta (2h)
**Opis:** Kreiranje Next.js 14 projekta sa TypeScript i potrebnim dependencies

**Koraci:**
```bash
npx create-next-app@latest analytics-system --typescript --tailwind --app --src-dir
cd analytics-system
```

**Instaliraj dependencies:**
```bash
npm install @prisma/client @tanstack/react-query
npm install -D prisma
npm install next-auth
npm install zod react-hook-form @hookform/resolvers
npm install date-fns
npm install recharts echarts-for-react
npm install axios
npm install lucide-react
```

**Acceptance Criteria:**
- ✅ Next.js projekat pokrenut
- ✅ TypeScript konfigurisan
- ✅ Tailwind CSS radi
- ✅ Dev server radi na `localhost:3000`

---

### Task 0.2: Prisma inicijalizacija (1h)
**Opis:** Postaviti Prisma ORM i PostgreSQL konekciju

**Koraci:**
```bash
npx prisma init
```

**Uredi `.env` fajl:**
```env
DATABASE_URL="postgresql://postgres:password@localhost:5432/analytics_db?schema=public"
NEXTAUTH_SECRET="your-secret-key-min-32-chars"
NEXTAUTH_URL="http://localhost:3000"
```

**Acceptance Criteria:**
- ✅ Prisma inicijaliziran
- ✅ `.env` fajl konfigurisan
- ✅ PostgreSQL baza kreirana

---

### Task 0.3: Docker setup za PostgreSQL i Python (2h)
**Opis:** Kreirati Docker Compose za bazu i Python service

**Kreiraj `docker-compose.yml`:**
```yaml
version: '3.8'

services:
  postgres:
    image: postgres:15-alpine
    container_name: analytics_postgres
    environment:
      POSTGRES_USER: postgres
      POSTGRES_PASSWORD: password
      POSTGRES_DB: analytics_db
    ports:
      - "5432:5432"
    volumes:
      - postgres_data:/var/lib/postgresql/data
    restart: unless-stopped

  redis:
    image: redis:7-alpine
    container_name: analytics_redis
    ports:
      - "6379:6379"
    restart: unless-stopped

  python-analytics:
    build:
      context: ./python-analytics
      dockerfile: Dockerfile
    container_name: analytics_python
    ports:
      - "8000:8000"
    environment:
      DATABASE_URL: "postgresql://postgres:password@postgres:5432/analytics_db"
    depends_on:
      - postgres
    restart: unless-stopped

volumes:
  postgres_data:
```

**Pokreni:**
```bash
docker-compose up -d postgres redis
```

**Acceptance Criteria:**
- ✅ PostgreSQL radi u Docker-u
- ✅ Redis radi (opciono za caching)
- ✅ Konekcija sa bazom uspješna

---

### Task 0.4: Python FastAPI projekat setup (2h)
**Opis:** Kreirati bazičnu strukturu Python analytics servisa

**Struktura foldera:**
```
/python-analytics
  /app
    /api
      __init__.py
      health.py
    /models
      __init__.py
    /services
      __init__.py
    /utils
      __init__.py
    main.py
  requirements.txt
  Dockerfile
  .env
```

**`requirements.txt`:**
```txt
fastapi==0.104.1
uvicorn[standard]==0.24.0
pandas==2.1.3
numpy==1.26.2
sqlalchemy==2.0.23
psycopg2-binary==2.9.9
python-dotenv==1.0.0
prophet==1.1.5
scikit-learn==1.3.2
```

**`main.py`:**
```python
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

app = FastAPI(title="Analytics Service", version="1.0.0")

# CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.get("/health")
async def health_check():
    return {"status": "healthy", "service": "analytics"}

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)
```

**`Dockerfile`:**
```dockerfile
FROM python:3.10-slim

WORKDIR /app

COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt

COPY . .

CMD ["uvicorn", "app.main:app", "--host", "0.0.0.0", "--port", "8000", "--reload"]
```

**Pokreni lokalno:**
```bash
cd python-analytics
pip install -r requirements.txt
python -m app.main
```

**Acceptance Criteria:**
- ✅ FastAPI servis radi na `localhost:8000`
- ✅ `/health` endpoint radi
- ✅ CORS konfigurisan

---

### Task 0.5: Git repository setup (1h)
**Opis:** Inicijalizirati Git repo i kreirati `.gitignore`

**`.gitignore`:**
```
# Dependencies
node_modules/
python-analytics/venv/
python-analytics/__pycache__/

# Next.js
.next/
out/
build/

# Environment
.env
.env.local
.env.production

# Database
*.db
*.db-journal

# IDE
.vscode/
.idea/

# Logs
*.log
npm-debug.log*

# OS
.DS_Store
Thumbs.db
```

**Koraci:**
```bash
git init
git add .
git commit -m "Initial project setup"
```

**Acceptance Criteria:**
- ✅ Git repo inicijaliziran
- ✅ `.gitignore` konfigurisan
- ✅ Initial commit kreiran

---

### Task 0.6: Project folder structure (1h)
**Opis:** Kreirati čistu folder strukturu za Next.js projekat

**Struktura:**
```
/src
  /app
    /api
      /auth
      /stations
      /products
      /sales
    /(dashboard)
      layout.tsx
      page.tsx
    /login
      page.tsx
    layout.tsx
    page.tsx
  /components
    /ui
    /charts
    /forms
    /layout
  /lib
    /prisma.ts
    /utils.ts
    /api-client.ts
  /types
    /api.types.ts
    /domain.types.ts
  /services
    /station.service.ts
    /sales.service.ts
```

**Kreiraj osnovne fajlove:**

**`/src/lib/prisma.ts`:**
```typescript
import { PrismaClient } from '@prisma/client'

const globalForPrisma = globalThis as unknown as {
  prisma: PrismaClient | undefined
}

export const prisma = globalForPrisma.prisma ?? new PrismaClient()

if (process.env.NODE_ENV !== 'production') globalForPrisma.prisma = prisma
```

**Acceptance Criteria:**
- ✅ Folder struktura kreirana
- ✅ Osnovni fajlovi postoje
- ✅ Prisma client setup

---

## 🎯 Sprint 0 - Definition of Done
- ✅ Next.js projekat pokrenut
- ✅ PostgreSQL baza radi
- ✅ Python FastAPI service radi
- ✅ Docker Compose konfigurisan
- ✅ Git repo inicijaliziran
- ✅ Folder struktura postavljena

---

# 🏃 SPRINT 1: Database Schema Implementation
**Trajanje:** 5-7 dana  
**Cilj:** Implementirati kompletan Prisma schema i pokrenuti migracije

---

## 📝 Task Lista

### Task 1.1: Kreiranje Prisma schema - Core Models (3h)
**Opis:** Definisati osnovne modele (Company, Station, Category, Product)

**Uredi `prisma/schema.prisma`:**
```prisma
generator client {
  provider = "prisma-client-js"
}

datasource db {
  provider = "postgresql"
  url      = env("DATABASE_URL")
}

model Company {
  id          String   @id @default(cuid())
  naziv       String
  pib         String?  @unique
  adresa      String?
  telefon     String?
  email       String?
  createdAt   DateTime @default(now())
  updatedAt   DateTime @updatedAt
  
  stations    Station[]
  users       User[]
  
  @@map("companies")
}

model Station {
  id              String   @id @default(cuid())
  companyId       String
  naziv           String
  lokacija        String
  tip             String
  aktivna         Boolean  @default(true)
  latitude        Float?
  longitude       Float?
  createdAt       DateTime @default(now())
  updatedAt       DateTime @updatedAt
  
  company         Company  @relation(fields: [companyId], references: [id], onDelete: Cascade)
  products        StationProduct[]
  sales           Sale[]
  inventorySnapshots InventorySnapshot[]
  purchaseOrders  PurchaseOrder[]
  
  @@index([companyId])
  @@map("stations")
}

model Category {
  id          String   @id @default(cuid())
  naziv       String
  opis        String?
  parentId    String?
  createdAt   DateTime @default(now())
  
  parent      Category?  @relation("CategoryHierarchy", fields: [parentId], references: [id])
  children    Category[] @relation("CategoryHierarchy")
  products    Product[]
  
  @@map("categories")
}

model Product {
  id              String   @id @default(cuid())
  sifra           String   @unique
  barkod          String?  @unique
  naziv           String
  categoryId      String
  jedinicaMjere   String
  opis            String?
  aktivanProizvod Boolean  @default(true)
  createdAt       DateTime @default(now())
  updatedAt       DateTime @updatedAt
  
  category        Category @relation(fields: [categoryId], references: [id])
  stationProducts StationProduct[]
  salesItems      SaleItem[]
  inventoryItems  InventoryItem[]
  poItems         PurchaseOrderItem[]
  
  @@index([categoryId])
  @@index([sifra])
  @@map("products")
}

model StationProduct {
  id                String   @id @default(cuid())
  stationId         String
  productId         String
  nabavnaCijena     Decimal  @db.Decimal(10, 2)
  prodajnaCijena    Decimal  @db.Decimal(10, 2)
  minZalihe         Decimal  @db.Decimal(10, 2)
  maxZalihe         Decimal  @db.Decimal(10, 2)
  aktivanNaPumpi    Boolean  @default(true)
  createdAt         DateTime @default(now())
  updatedAt         DateTime @updatedAt
  
  station           Station  @relation(fields: [stationId], references: [id], onDelete: Cascade)
  product           Product  @relation(fields: [productId], references: [id])
  
  @@unique([stationId, productId])
  @@index([stationId])
  @@index([productId])
  @@map("station_products")
}
```

**Pokrenuti migraciju:**
```bash
npx prisma migrate dev --name init_core_models
npx prisma generate
```

**Acceptance Criteria:**
- ✅ Core modeli kreirani
- ✅ Migracija uspješna
- ✅ Prisma client generisan

---

### Task 1.2: Kreiranje Prisma schema - Sales Models (2h)
**Opis:** Dodati modele za prodaju (Sale, SaleItem)

**Dodaj u schema:**
```prisma
model Sale {
  id              String   @id @default(cuid())
  stationId       String
  datumVrijeme    DateTime
  posTransakcijaId String?
  ukupnoIznos     Decimal  @db.Decimal(10, 2)
  ukupnoCOGS      Decimal  @db.Decimal(10, 2)
  nacinPlacanja   String
  kupac           String?
  napomena        String?
  createdAt       DateTime @default(now())
  
  station         Station  @relation(fields: [stationId], references: [id], onDelete: Cascade)
  items           SaleItem[]
  
  @@index([stationId])
  @@index([datumVrijeme])
  @@index([nacinPlacanja])
  @@map("sales")
}

model SaleItem {
  id              String   @id @default(cuid())
  saleId          String
  productId       String
  kolicina        Decimal  @db.Decimal(10, 3)
  cijena          Decimal  @db.Decimal(10, 2)
  nabavnaCijena   Decimal  @db.Decimal(10, 2)
  popust          Decimal  @db.Decimal(5, 2) @default(0)
  ukupnoIznos     Decimal  @db.Decimal(10, 2)
  ukupnoCOGS      Decimal  @db.Decimal(10, 2)
  
  sale            Sale     @relation(fields: [saleId], references: [id], onDelete: Cascade)
  product         Product  @relation(fields: [productId], references: [id])
  
  @@index([saleId])
  @@index([productId])
  @@map("sale_items")
}
```

**Migracija:**
```bash
npx prisma migrate dev --name add_sales_models
```

**Acceptance Criteria:**
- ✅ Sales modeli dodati
- ✅ Migracija uspješna

---

### Task 1.3: Kreiranje Prisma schema - Inventory Models (2h)
**Opis:** Dodati modele za zalihe (InventorySnapshot, InventoryItem)

**Dodaj u schema:**
```prisma
model InventorySnapshot {
  id          String   @id @default(cuid())
  stationId   String
  datum       DateTime
  tip         String
  napomena    String?
  createdAt   DateTime @default(now())
  
  station     Station  @relation(fields: [stationId], references: [id], onDelete: Cascade)
  items       InventoryItem[]
  
  @@index([stationId])
  @@index([datum])
  @@map("inventory_snapshots")
}

model InventoryItem {
  id              String   @id @default(cuid())
  snapshotId      String
  productId       String
  kolicina        Decimal  @db.Decimal(10, 3)
  nabavnaCijena   Decimal  @db.Decimal(10, 2)
  prodajnaCijena  Decimal  @db.Decimal(10, 2)
  ukupnaVrijednost Decimal @db.Decimal(12, 2)
  
  snapshot        InventorySnapshot @relation(fields: [snapshotId], references: [id], onDelete: Cascade)
  product         Product  @relation(fields: [productId], references: [id])
  
  @@index([snapshotId])
  @@index([productId])
  @@map("inventory_items")
}
```

**Migracija:**
```bash
npx prisma migrate dev --name add_inventory_models
```

**Acceptance Criteria:**
- ✅ Inventory modeli dodati
- ✅ Migracija uspješna

---

### Task 1.4: Kreiranje Prisma schema - Purchase & Finance Models (3h)
**Opis:** Dodati modele za nabavku, dobavljače, potraživanja, obaveze

**Dodaj u schema:**
```prisma
model Supplier {
  id          String   @id @default(cuid())
  naziv       String
  pib         String?
  adresa      String?
  kontaktOsoba String?
  telefon     String?
  email       String?
  usloviPlacanja Int?
  aktivan     Boolean  @default(true)
  createdAt   DateTime @default(now())
  updatedAt   DateTime @updatedAt
  
  purchaseOrders PurchaseOrder[]
  payables    Payable[]
  
  @@map("suppliers")
}

model PurchaseOrder {
  id              String   @id @default(cuid())
  stationId       String
  supplierId      String
  brojNarudzbe    String   @unique
  datumNarudzbe   DateTime
  datumIsporuke   DateTime?
  ukupanIznos     Decimal  @db.Decimal(12, 2)
  status          String
  rokPlacanja     DateTime?
  datumPlacanja   DateTime?
  napomena        String?
  createdAt       DateTime @default(now())
  updatedAt       DateTime @updatedAt
  
  station         Station  @relation(fields: [stationId], references: [id], onDelete: Cascade)
  supplier        Supplier @relation(fields: [supplierId], references: [id])
  items           PurchaseOrderItem[]
  
  @@index([stationId])
  @@index([supplierId])
  @@index([datumNarudzbe])
  @@index([status])
  @@map("purchase_orders")
}

model PurchaseOrderItem {
  id              String   @id @default(cuid())
  purchaseOrderId String
  productId       String
  kolicina        Decimal  @db.Decimal(10, 3)
  nabavnaCijena   Decimal  @db.Decimal(10, 2)
  ukupnoIznos     Decimal  @db.Decimal(12, 2)
  
  purchaseOrder   PurchaseOrder @relation(fields: [purchaseOrderId], references: [id], onDelete: Cascade)
  product         Product  @relation(fields: [productId], references: [id])
  
  @@index([purchaseOrderId])
  @@index([productId])
  @@map("purchase_order_items")
}

model Receivable {
  id              String   @id @default(cuid())
  companyId       String
  stationId       String?
  brojFakture     String   @unique
  datumIzdavanja  DateTime
  datumDospijeca  DateTime
  datumNaplate    DateTime?
  iznos           Decimal  @db.Decimal(12, 2)
  naplaceniIznos  Decimal  @db.Decimal(12, 2) @default(0)
  status          String
  kupac           String
  napomena        String?
  createdAt       DateTime @default(now())
  updatedAt       DateTime @updatedAt
  
  @@index([companyId])
  @@index([status])
  @@index([datumDospijeca])
  @@map("receivables")
}

model Payable {
  id              String   @id @default(cuid())
  companyId       String
  supplierId      String
  brojFakture     String   @unique
  datumIzdavanja  DateTime
  datumDospijeca  DateTime
  datumPlacanja   DateTime?
  iznos           Decimal  @db.Decimal(12, 2)
  placeniIznos    Decimal  @db.Decimal(12, 2) @default(0)
  status          String
  napomena        String?
  createdAt       DateTime @default(now())
  updatedAt       DateTime @updatedAt
  
  supplier        Supplier @relation(fields: [supplierId], references: [id])
  
  @@index([companyId])
  @@index([supplierId])
  @@index([status])
  @@index([datumDospijeca])
  @@map("payables")
}
```

**Migracija:**
```bash
npx prisma migrate dev --name add_purchase_finance_models
```

**Acceptance Criteria:**
- ✅ Purchase & Finance modeli dodati
- ✅ Migracija uspješna

---

### Task 1.5: Kreiranje Prisma schema - Auth Models (2h)
**Opis:** Dodati modele za autentifikaciju (User, Session)

**Dodaj u schema:**
```prisma
model User {
  id            String    @id @default(cuid())
  companyId     String
  email         String    @unique
  ime           String
  prezime       String
  password      String
  role          String
  aktivanKorisnik Boolean @default(true)
  createdAt     DateTime  @default(now())
  updatedAt     DateTime  @updatedAt
  
  company       Company   @relation(fields: [companyId], references: [id], onDelete: Cascade)
  sessions      Session[]
  
  @@index([companyId])
  @@index([email])
  @@map("users")
}

model Session {
  id           String   @id @default(cuid())
  userId       String
  sessionToken String   @unique
  expires      DateTime
  
  user         User     @relation(fields: [userId], references: [id], onDelete: Cascade)
  
  @@index([userId])
  @@map("sessions")
}
```

**Migracija:**
```bash
npx prisma migrate dev --name add_auth_models
npx prisma generate
```

**Acceptance Criteria:**
- ✅ Auth modeli dodati
- ✅ Finalna migracija uspješna
- ✅ Prisma client regenerisan

---

### Task 1.6: Database schema dokumentacija (1h)
**Opis:** Kreirati vizuelnu dokumentaciju baze podataka

**Generisanje ERD dijagrama:**
```bash
# Instalacija
npm install -D prisma-erd-generator @mermaid-js/mermaid-cli

# Dodaj u schema.prisma
generator erd {
  provider = "prisma-erd-generator"
  output   = "../docs/erd.svg"
}

# Generiši
npx prisma generate
```

**Kreiraj `/docs/database-schema.md`:**
```markdown
# Database Schema Documentation

## Tabele po funkcionalnosti

### Core
- companies
- stations
- categories
- products
- station_products

### Sales
- sales
- sale_items

### Inventory
- inventory_snapshots
- inventory_items

### Purchase & Finance
- suppliers
- purchase_orders
- purchase_order_items
- receivables
- payables

### Auth
- users
- sessions

## Relacije

[Vidi ERD dijagram: erd.svg]
```

**Acceptance Criteria:**
- ✅ ERD dijagram generisan
- ✅ Dokumentacija kreirana

---

## 🎯 Sprint 1 - Definition of Done
- ✅ Kompletan Prisma schema implementiran
- ✅ Sve migracije uspješne
- ✅ Prisma client generisan
- ✅ ERD dijagram kreiran
- ✅ Database dokumentacija napisana

---

# 🏃 SPRINT 2: Authentication & Basic UI
**Trajanje:** 5-7 dana  
**Cilj:** Implementirati NextAuth autentifikaciju i osnovni UI layout

---

## 📝 Task Lista

### Task 2.1: NextAuth konfiguracija (3h)
**Opis:** Postaviti NextAuth sa credentials providerom

**Kreiraj `/src/app/api/auth/[...nextauth]/route.ts`:**
```typescript
import NextAuth, { NextAuthOptions } from "next-auth"
import CredentialsProvider from "next-auth/providers/credentials"
import { prisma } from "@/lib/prisma"
import bcrypt from "bcryptjs"

export const authOptions: NextAuthOptions = {
  providers: [
    CredentialsProvider({
      name: "credentials",
      credentials: {
        email: { label: "Email", type: "email" },
        password: { label: "Password", type: "password" }
      },
      async authorize(credentials) {
        if (!credentials?.email || !credentials?.password) {
          throw new Error("Nedostaju kredencijali")
        }

        const user = await prisma.user.findUnique({
          where: { email: credentials.email },
          include: { company: true }
        })

        if (!user || !user.aktivanKorisnik) {
          throw new Error("Korisnik nije pronađen ili nije aktivan")
        }

        const isPasswordValid = await bcrypt.compare(
          credentials.password,
          user.password
        )

        if (!isPasswordValid) {
          throw new Error("Neispravna lozinka")
        }

        return {
          id: user.id,
          email: user.email,
          name: `${user.ime} ${user.prezime}`,
          role: user.role,
          companyId: user.companyId,
          companyName: user.company.naziv
        }
      }
    })
  ],
  session: {
    strategy: "jwt"
  },
  pages: {
    signIn: "/login",
  },
  callbacks: {
    async jwt({ token, user }) {
      if (user) {
        token.role = user.role
        token.companyId = user.companyId
        token.companyName = user.companyName
      }
      return token
    },
    async session({ session, token }) {
      if (session.user) {
        session.user.role = token.role
        session.user.companyId = token.companyId
        session.user.companyName = token.companyName
      }
      return session
    }
  }
}

const handler = NextAuth(authOptions)
export { handler as GET, handler as POST }
```

**Instaliraj bcrypt:**
```bash
npm install bcryptjs
npm install -D @types/bcryptjs
```

**Acceptance Criteria:**
- ✅ NextAuth konfigurisan
- ✅ Credentials provider radi
- ✅ JWT session implementiran

---

### Task 2.2: Login stranica (3h)
**Opis:** Kreirati login formu sa validacijom

**Kreiraj `/src/app/login/page.tsx`:**
```typescript
"use client"

import { signIn } from "next-auth/react"
import { useRouter } from "next/navigation"
import { useState } from "react"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { z } from "zod"

const loginSchema = z.object({
  email: z.string().email("Neispravna email adresa"),
  password: z.string().min(6, "Lozinka mora imati minimum 6 karaktera")
})

type LoginFormData = z.infer<typeof loginSchema>

export default function LoginPage() {
  const router = useRouter()
  const [error, setError] = useState<string | null>(null)
  const [isLoading, setIsLoading] = useState(false)

  const {
    register,
    handleSubmit,
    formState: { errors }
  } = useForm<LoginFormData>({
    resolver: zodResolver(loginSchema)
  })

  const onSubmit = async (data: LoginFormData) => {
    setIsLoading(true)
    setError(null)

    try {
      const result = await signIn("credentials", {
        email: data.email,
        password: data.password,
        redirect: false
      })

      if (result?.error) {
        setError("Neispravni kredencijali")
      } else {
        router.push("/dashboard")
        router.refresh()
      }
    } catch (error) {
      setError("Došlo je do greške prilikom prijave")
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50">
      <div className="max-w-md w-full space-y-8 p-8 bg-white rounded-lg shadow-md">
        <div>
          <h2 className="text-center text-3xl font-bold text-gray-900">
            Analitički Sistem
          </h2>
          <p className="mt-2 text-center text-sm text-gray-600">
            Prijavite se na vaš nalog
          </p>
        </div>

        <form className="mt-8 space-y-6" onSubmit={handleSubmit(onSubmit)}>
          <div className="space-y-4">
            <div>
              <label htmlFor="email" className="block text-sm font-medium text-gray-700">
                Email adresa
              </label>
              <input
                {...register("email")}
                type="email"
                className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
              />
              {errors.email && (
                <p className="mt-1 text-sm text-red-600">{errors.email.message}</p>
              )}
            </div>

            <div>
              <label htmlFor="password" className="block text-sm font-medium text-gray-700">
                Lozinka
              </label>
              <input
                {...register("password")}
                type="password"
                className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
              />
              {errors.password && (
                <p className="mt-1 text-sm text-red-600">{errors.password.message}</p>
              )}
            </div>
          </div>

          {error && (
            <div className="bg-red-50 border border-red-200 text-red-600 px-4 py-3 rounded">
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={isLoading}
            className="w-full flex justify-center py-2 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {isLoading ? "Prijava u toku..." : "Prijavite se"}
          </button>
        </form>
      </div>
    </div>
  )
}
```

**Acceptance Criteria:**
- ✅ Login forma radi
- ✅ Validacija implementirana
- ✅ Error handling radi

---

### Task 2.3: Middleware za protected routes (1h)
**Opis:** Zaštititi dashboard rute od neautentifikovanih korisnika

**Kreiraj `/src/middleware.ts`:**
```typescript
import { withAuth } from "next-auth/middleware"
import { NextResponse } from "next/server"

export default withAuth(
  function middleware(req) {
    // Ovdje možeš dodati dodatnu logiku za role-based access
    return NextResponse.next()
  },
  {
    callbacks: {
      authorized: ({ token }) => !!token
    },
  }
)

export const config = {
  matcher: [
    "/dashboard/:path*",
    "/api/stations/:path*",
    "/api/products/:path*",
    "/api/sales/:path*"
  ]
}
```

**Acceptance Criteria:**
- ✅ Protected routes funkcionišu
- ✅ Redirect na login za neautentifikovane korisnike

---

### Task 2.4: Dashboard layout komponenta (3h)
**Opis:** Kreirati glavnu layout komponentu sa sidebar-om i header-om

**Kreiraj `/src/components/layout/DashboardLayout.tsx`:**
```typescript
"use client"

import { signOut, useSession } from "next-auth/react"
import Link from "next/link"
import { usePathname } from "next/navigation"
import { 
  LayoutDashboard, 
  GasStation, 
  Package, 
  TrendingUp,
  AlertCircle,
  Settings,
  LogOut,
  Menu,
  X
} from "lucide-react"
import { useState } from "react"

const navigation = [
  { name: "Dashboard", href: "/dashboard", icon: LayoutDashboard },
  { name: "Pumpe", href: "/dashboard/stations", icon: GasStation },
  { name: "Zalihe", href: "/dashboard/inventory", icon: Package },
  { name: "Analitika", href: "/dashboard/analytics", icon: TrendingUp },
  { name: "Upozorenja", href: "/dashboard/alerts", icon: AlertCircle },
  { name: "Postavke", href: "/dashboard/settings", icon: Settings },
]

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  const { data: session } = useSession()
  const pathname = usePathname()
  const [sidebarOpen, setSidebarOpen] = useState(false)

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Mobile sidebar */}
      {sidebarOpen && (
        <div className="fixed inset-0 z-40 lg:hidden">
          <div className="fixed inset-0 bg-gray-600 bg-opacity-75" onClick={() => setSidebarOpen(false)} />
          <div className="fixed inset-y-0 left-0 flex w-64 flex-col bg-white">
            <div className="flex h-16 items-center justify-between px-4 border-b">
              <span className="text-xl font-bold text-blue-600">Analytics</span>
              <button onClick={() => setSidebarOpen(false)}>
                <X className="h-6 w-6" />
              </button>
            </div>
            <nav className="flex-1 space-y-1 px-2 py-4">
              {navigation.map((item) => {
                const isActive = pathname === item.href
                return (
                  <Link
                    key={item.name}
                    href={item.href}
                    className={`flex items-center gap-3 px-3 py-2 text-sm font-medium rounded-md ${
                      isActive
                        ? "bg-blue-50 text-blue-600"
                        : "text-gray-700 hover:bg-gray-50"
                    }`}
                    onClick={() => setSidebarOpen(false)}
                  >
                    <item.icon className="h-5 w-5" />
                    {item.name}
                  </Link>
                )
              })}
            </nav>
          </div>
        </div>
      )}

      {/* Desktop sidebar */}
      <div className="hidden lg:fixed lg:inset-y-0 lg:flex lg:w-64 lg:flex-col">
        <div className="flex flex-col flex-1 min-h-0 bg-white border-r">
          <div className="flex h-16 items-center px-4 border-b">
            <span className="text-xl font-bold text-blue-600">Analytics</span>
          </div>
          <nav className="flex-1 space-y-1 px-2 py-4">
            {navigation.map((item) => {
              const isActive = pathname === item.href
              return (
                <Link
                  key={item.name}
                  href={item.href}
                  className={`flex items-center gap-3 px-3 py-2 text-sm font-medium rounded-md ${
                    isActive
                      ? "bg-blue-50 text-blue-600"
                      : "text-gray-700 hover:bg-gray-50"
                  }`}
                >
                  <item.icon className="h-5 w-5" />
                  {item.name}
                </Link>
              )
            })}
          </nav>
          <div className="border-t p-4">
            <div className="flex items-center gap-3 mb-3">
              <div className="h-10 w-10 rounded-full bg-blue-100 flex items-center justify-center">
                <span className="text-sm font-medium text-blue-600">
                  {session?.user?.name?.[0]}
                </span>
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-gray-900 truncate">
                  {session?.user?.name}
                </p>
                <p className="text-xs text-gray-500 truncate">
                  {session?.user?.role}
                </p>
              </div>
            </div>
            <button
              onClick={() => signOut()}
              className="flex items-center gap-2 w-full px-3 py-2 text-sm text-gray-700 hover:bg-gray-50 rounded-md"
            >
              <LogOut className="h-4 w-4" />
              Odjava
            </button>
          </div>
        </div>
      </div>

      {/* Main content */}
      <div className="lg:pl-64 flex flex-col flex-1">
        {/* Top bar */}
        <div className="sticky top-0 z-10 flex h-16 bg-white border-b">
          <button
            onClick={() => setSidebarOpen(true)}
            className="px-4 text-gray-500 focus:outline-none lg:hidden"
          >
            <Menu className="h-6 w-6" />
          </button>
          <div className="flex flex-1 justify-between px-4">
            <div className="flex flex-1 items-center">
              <h1 className="text-lg font-semibold text-gray-900">
                {session?.user?.companyName}
              </h1>
            </div>
          </div>
        </div>

        {/* Page content */}
        <main className="flex-1">
          <div className="py-6">
            <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
              {children}
            </div>
          </div>
        </main>
      </div>
    </div>
  )
}
```

**Kreiraj `/src/app/(dashboard)/layout.tsx`:**
```typescript
import DashboardLayout from "@/components/layout/DashboardLayout"

export default function Layout({ children }: { children: React.ReactNode }) {
  return <DashboardLayout>{children}</DashboardLayout>
}
```

**Acceptance Criteria:**
- ✅ Layout komponenta kreirana
- ✅ Sidebar navigacija radi
- ✅ Responsive design implementiran
- ✅ User info prikazani

---

### Task 2.5: Osnovni dashboard page (2h)
**Opis:** Kreirati placeholder dashboard stranicu

**Kreiraj `/src/app/(dashboard)/dashboard/page.tsx`:**
```typescript
export default function DashboardPage() {
  return (
    <div>
      <h1 className="text-2xl font-bold text-gray-900 mb-6">
        Dashboard
      </h1>
      
      <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
        {/* Placeholder kartice */}
        <div className="bg-white overflow-hidden shadow rounded-lg">
          <div className="p-5">
            <div className="flex items-center">
              <div className="flex-shrink-0">
                <div className="rounded-md bg-blue-500 p-3">
                  <svg className="h-6 w-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                </div>
              </div>
              <div className="ml-5 w-0 flex-1">
                <dl>
                  <dt className="text-sm font-medium text-gray-500 truncate">
                    Ukupna prodaja
                  </dt>
                  <dd className="text-lg font-semibold text-gray-900">
                    -
                  </dd>
                </dl>
              </div>
            </div>
          </div>
        </div>

        <div className="bg-white overflow-hidden shadow rounded-lg">
          <div className="p-5">
            <div className="flex items-center">
              <div className="flex-shrink-0">
                <div className="rounded-md bg-green-500 p-3">
                  <svg className="h-6 w-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                </div>
              </div>
              <div className="ml-5 w-0 flex-1">
                <dl>
                  <dt className="text-sm font-medium text-gray-500 truncate">
                    Aktivne pumpe
                  </dt>
                  <dd className="text-lg font-semibold text-gray-900">
                    -
                  </dd>
                </dl>
              </div>
            </div>
          </div>
        </div>

        <div className="bg-white overflow-hidden shadow rounded-lg">
          <div className="p-5">
            <div className="flex items-center">
              <div className="flex-shrink-0">
                <div className="rounded-md bg-yellow-500 p-3">
                  <svg className="h-6 w-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                  </svg>
                </div>
              </div>
              <div className="ml-5 w-0 flex-1">
                <dl>
                  <dt className="text-sm font-medium text-gray-500 truncate">
                    Upozorenja
                  </dt>
                  <dd className="text-lg font-semibold text-gray-900">
                    -
                  </dd>
                </dl>
              </div>
            </div>
          </div>
        </div>

        <div className="bg-white overflow-hidden shadow rounded-lg">
          <div className="p-5">
            <div className="flex items-center">
              <div className="flex-shrink-0">
                <div className="rounded-md bg-purple-500 p-3">
                  <svg className="h-6 w-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" />
                  </svg>
                </div>
              </div>
              <div className="ml-5 w-0 flex-1">
                <dl>
                  <dt className="text-sm font-medium text-gray-500 truncate">
                    Vrijednost zaliha
                  </dt>
                  <dd className="text-lg font-semibold text-gray-900">
                    -
                  </dd>
                </dl>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="mt-8">
        <div className="bg-white shadow rounded-lg p-6">
          <h2 className="text-lg font-medium text-gray-900 mb-4">
            Dobrodošli u Analitički Sistem
          </h2>
          <p className="text-gray-600">
            Sistem je spreman za upotrebu. U narednim sprintovima ćemo dodati funkcionalnosti za 
            uvoz podataka, analitiku, dashboarde i predikcije.
          </p>
        </div>
      </div>
    </div>
  )
}
```

**Acceptance Criteria:**
- ✅ Dashboard stranica prikazana
- ✅ Placeholder kartice kreirane
- ✅ Layout se pravilno prikazuje

---

## 🎯 Sprint 2 - Definition of Done
- ✅ NextAuth implementiran
- ✅ Login stranica radi
- ✅ Protected routes zaštićeni
- ✅ Dashboard layout kreiran
- ✅ Osnovna dashboard stranica

---

# 🏃 SPRINT 3: Data Import & ETL Pipeline
**Trajanje:** 7-10 dana  
**Cilj:** Implementirati sistem za uvoz podataka (CSV/Excel i automatski ETL)

---

## 📝 Task Lista

### Task 3.1: Seed script - Generisanje test podataka (4h)
**Opis:** Kreirati Node.js script koji generiše 5 godina simuliranih podataka

**Kreiraj `/prisma/seed.ts`:**
```typescript
import { PrismaClient } from '@prisma/client'
import bcrypt from 'bcryptjs'

const prisma = new PrismaClient()

async function main() {
  console.log('🌱 Početak seed procesa...')

  // 1. Kreiranje kompanije
  const company = await prisma.company.create({
    data: {
      naziv: 'Demo Pumpe d.o.o.',
      pib: '123456789',
      adresa: 'Sarajevska 123, Tuzla',
      telefon: '+387 35 123 456',
      email: 'info@demopumpe.ba'
    }
  })
  console.log('✅ Kompanija kreirana')

  // 2. Kreiranje korisnika
  const hashedPassword = await bcrypt.hash('password123', 10)
  const adminUser = await prisma.user.create({
    data: {
      companyId: company.id,
      email: 'admin@demopumpe.ba',
      ime: 'Admin',
      prezime: 'Korisnik',
      password: hashedPassword,
      role: 'admin'
    }
  })
  console.log('✅ Admin korisnik kreiran (email: admin@demopumpe.ba, password: password123)')

  // 3. Kreiranje kategorija
  const categoryGorivo = await prisma.category.create({
    data: { naziv: 'Gorivo', opis: 'Benzin i dizel' }
  })
  const categoryCigarete = await prisma.category.create({
    data: { naziv: 'Cigarete', opis: 'Sve vrste cigareta' }
  })
  const categoryPica = await prisma.category.create({
    data: { naziv: 'Pića', opis: 'Bezalkoholna pića' }
  })
  const categoryHrana = await prisma.category.create({
    data: { naziv: 'Hrana', opis: 'Grickalice i slatkiši' }
  })
  console.log('✅ Kategorije kreirane')

  // 4. Kreiranje proizvoda
  const products = await Promise.all([
    // Gorivo
    prisma.product.create({
      data: {
        sifra: 'BMB95',
        naziv: 'Benzin MB95',
        categoryId: categoryGorivo.id,
        jedinicaMjere: 'litar'
      }
    }),
    prisma.product.create({
      data: {
        sifra: 'BMB98',
        naziv: 'Benzin MB98',
        categoryId: categoryGorivo.id,
        jedinicaMjere: 'litar'
      }
    }),
    prisma.product.create({
      data: {
        sifra: 'DIZEL',
        naziv: 'Dizel',
        categoryId: categoryGorivo.id,
        jedinicaMjere: 'litar'
      }
    }),
    // Cigarete
    prisma.product.create({
      data: {
        sifra: 'CIG001',
        barkod: '8601234567890',
        naziv: 'Marlboro Red',
        categoryId: categoryCigarete.id,
        jedinicaMjere: 'komad'
      }
    }),
    prisma.product.create({
      data: {
        sifra: 'CIG002',
        barkod: '8601234567891',
        naziv: 'Lucky Strike',
        categoryId: categoryCigarete.id,
        jedinicaMjere: 'komad'
      }
    }),
    // Pića
    prisma.product.create({
      data: {
        sifra: 'PICE001',
        barkod: '3850104380013',
        naziv: 'Coca Cola 0.5L',
        categoryId: categoryPica.id,
        jedinicaMjere: 'komad'
      }
    }),
    prisma.product.create({
      data: {
        sifra: 'PICE002',
        barkod: '3850104380014',
        naziv: 'Fanta 0.5L',
        categoryId: categoryPica.id,
        jedinicaMjere: 'komad'
      }
    }),
    prisma.product.create({
      data: {
        sifra: 'PICE003',
        barkod: '3850104380015',
        naziv: 'Voda Rosa 0.5L',
        categoryId: categoryPica.id,
        jedinicaMjere: 'komad'
      }
    }),
    // Hrana
    prisma.product.create({
      data: {
        sifra: 'HRANA001',
        barkod: '8601234560001',
        naziv: 'Chipsy Paprika 100g',
        categoryId: categoryHrana.id,
        jedinicaMjere: 'komad'
      }
    }),
    prisma.product.create({
      data: {
        sifra: 'HRANA002',
        barkod: '8601234560002',
        naziv: 'Smoki 100g',
        categoryId: categoryHrana.id,
        jedinicaMjere: 'komad'
      }
    })
  ])
  console.log('✅ Proizvodi kreirani')

  // 5. Kreiranje pumpe
  const station = await prisma.station.create({
    data: {
      companyId: company.id,
      naziv: 'Pumpa Tuzla Centar',
      lokacija: 'Bulevar Meše Selimovića 23, Tuzla',
      tip: 'pumpa+shop',
      latitude: 44.5383,
      longitude: 18.6689
    }
  })
  console.log('✅ Pumpa kreirana')

  // 6. Povezivanje proizvoda sa pumpom (StationProduct)
  await Promise.all(
    products.map((product, index) => {
      let nabavna, prodajna, minZalihe, maxZalihe

      if (product.categoryId === categoryGorivo.id) {
        // Gorivo
        nabavna = 1.50
        prodajna = 1.85
        minZalihe = 5000
        maxZalihe = 30000
      } else if (product.categoryId === categoryCigarete.id) {
        // Cigarete
        nabavna = 4.50
        prodajna = 5.50
        minZalihe = 50
        maxZalihe = 500
      } else if (product.categoryId === categoryPica.id) {
        // Pića
        nabavna = 0.80
        prodajna = 1.50
        minZalihe = 100
        maxZalihe = 1000
      } else {
        // Hrana
        nabavna = 1.00
        prodajna = 1.80
        minZalihe = 50
        maxZalihe = 500
      }

      return prisma.stationProduct.create({
        data: {
          stationId: station.id,
          productId: product.id,
          nabavnaCijena: nabavna,
          prodajnaCijena: prodajna,
          minZalihe,
          maxZalihe
        }
      })
    })
  )
  console.log('✅ Proizvodi povezani sa pumpom')

  // 7. Kreiranje dobavljača
  const supplier = await prisma.supplier.create({
    data: {
      naziv: 'Energopetrol d.d. Sarajevo',
      pib: '200000000001',
      adresa: 'Sarajevo',
      kontaktOsoba: 'Marko Marković',
      telefon: '+387 33 111 222',
      email: 'marko@energopetrol.ba',
      usloviPlacanja: 30
    }
  })
  console.log('✅ Dobavljač kreiran')

  console.log('')
  console.log('🎉 Seed proces završen!')
  console.log('')
  console.log('📊 Kreirano:')
  console.log(`   - 1 kompanija`)
  console.log(`   - 1 admin korisnik`)
  console.log(`   - 4 kategorije`)
  console.log(`   - ${products.length} proizvoda`)
  console.log(`   - 1 pumpa`)
  console.log(`   - 1 dobavljač`)
  console.log('')
  console.log('🔑 Kredencijali za prijavu:')
  console.log('   Email: admin@demopumpe.ba')
  console.log('   Password: password123')
}

main()
  .catch((e) => {
    console.error(e)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })
```

**Dodaj u `package.json`:**
```json
{
  "prisma": {
    "seed": "ts-node --compiler-options {\"module\":\"CommonJS\"} prisma/seed.ts"
  }
}
```

**Instaliraj ts-node:**
```bash
npm install -D ts-node
```

**Pokreni seed:**
```bash
npx prisma db seed
```

**Acceptance Criteria:**
- ✅ Seed script kreira osnovne podatke
- ✅ Kompanija, korisnik, pumpa kreirani
- ✅ Kategorije i proizvodi kreirani
- ✅ Admin može se prijaviti

---

### Task 3.2: Seed script - Generisanje 5 godina prodajnih podataka (6h)
**Opis:** Proširiti seed script da generiše realističke prodajne podatke

**Dodaj u `/prisma/seed-sales.ts`:**
```typescript
import { PrismaClient } from '@prisma/client'
import { subDays, subMonths, startOfDay } from 'date-fns'

const prisma = new PrismaClient()

// Helper funkcije
function randomBetween(min: number, max: number): number {
  return Math.random() * (max - min) + min
}

function randomInt(min: number, max: number): number {
  return Math.floor(randomBetween(min, max))
}

// Sezonalni faktor (1.0 = prosječna prodaja)
function getSeasonalityFactor(date: Date): number {
  const month = date.getMonth()
  
  // Ljeto (jun, jul, avg) = veća prodaja
  if (month >= 5 && month <= 7) return 1.3
  
  // Zima (dec, jan, feb) = manja prodaja
  if (month === 11 || month <= 1) return 0.8
  
  // Proljeće/jesen = normalna prodaja
  return 1.0
}

// Dnevni faktor (1.0 = prosječan dan)
function getDayFactor(date: Date): number {
  const day = date.getDay()
  
  // Vikend = veća prodaja
  if (day === 0 || day === 6) return 1.2
  
  // Radni dan
  return 1.0
}

async function seedSalesData() {
  console.log('🌱 Generisanje prodajnih podataka za 5 godina...')

  const company = await prisma.company.findFirst()
  const station = await prisma.station.findFirst()
  const products = await prisma.product.findMany()
  const stationProducts = await prisma.stationProduct.findMany()

  if (!company || !station || products.length === 0) {
    throw new Error('Prvo pokreni osnovni seed!')
  }

  const startDate = subMonths(new Date(), 60) // 5 godina unazad
  const endDate = new Date()
  
  let currentDate = startOfDay(startDate)
  let dayCounter = 0

  while (currentDate <= endDate) {
    dayCounter++
    
    if (dayCounter % 30 === 0) {
      console.log(`📅 Generisujem dan ${dayCounter}...`)
    }

    const seasonalFactor = getSeasonalityFactor(currentDate)
    const dayFactor = getDayFactor(currentDate)
    const combinedFactor = seasonalFactor * dayFactor

    // Kreiraj 20-50 transakcija dnevno
    const transactionCount = randomInt(20, 50)

    for (let i = 0; i < transactionCount; i++) {
      // Vrijeme transakcije (7:00 - 22:00)
      const hour = randomInt(7, 22)
      const minute = randomInt(0, 59)
      const transactionTime = new Date(currentDate)
      transactionTime.setHours(hour, minute, 0, 0)

      // Napravi prodaju
      const sale = await prisma.sale.create({
        data: {
          stationId: station.id,
          datumVrijeme: transactionTime,
          posTransakcijaId: `POS-${currentDate.getTime()}-${i}`,
          ukupnoIznos: 0, // Izračunat kasnije
          ukupnoCOGS: 0,
          nacinPlacanja: ['gotovina', 'kartica'][randomInt(0, 2)]
        }
      })

      // Dodaj stavke prodaje (1-5 proizvoda po transakciji)
      const itemCount = randomInt(1, 6)
      let totalAmount = 0
      let totalCOGS = 0

      for (let j = 0; j < itemCount; j++) {
        const randomProduct = products[randomInt(0, products.length)]
        const stationProduct = stationProducts.find(
          sp => sp.productId === randomProduct.id && sp.stationId === station.id
        )

        if (!stationProduct) continue

        let kolicina: number
        
        // Gorivo = veće količine
        if (randomProduct.sifra.includes('BMB') || randomProduct.sifra === 'DIZEL') {
          kolicina = randomBetween(20, 60) * combinedFactor
        } else {
          // Ostalo = 1-3 komada
          kolicina = randomInt(1, 4)
        }

        const cijena = Number(stationProduct.prodajnaCijena)
        const nabavna = Number(stationProduct.nabavnaCijena)
        const itemTotal = kolicina * cijena
        const itemCOGS = kolicina * nabavna

        await prisma.saleItem.create({
          data: {
            saleId: sale.id,
            productId: randomProduct.id,
            kolicina,
            cijena,
            nabavnaCijena: nabavna,
            popust: 0,
            ukupnoIznos: itemTotal,
            ukupnoCOGS: itemCOGS
          }
        })

        totalAmount += itemTotal
        totalCOGS += itemCOGS
      }

      // Update totala
      await prisma.sale.update({
        where: { id: sale.id },
        data: {
          ukupnoIznos: totalAmount,
          ukupnoCOGS: totalCOGS
        }
      })
    }

    // Sljedeći dan
    currentDate = subDays(currentDate, -1)
  }

  console.log(`✅ Generisano ${dayCounter} dana prodajnih podataka`)
}

seedSalesData()
  .catch((e) => {
    console.error(e)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })
```

**Instaliraj date-fns:**
```bash
npm install date-fns
```

**Pokreni:**
```bash
npx ts-node --compiler-options {\"module\":\"CommonJS\"} prisma/seed-sales.ts
```

**Napomena:** Ovo će trajati 10-15 minuta. Generiše ~55,000 transakcija za 5 godina.

**Acceptance Criteria:**
- ✅ 5 godina prodajnih podataka generisano
- ✅ Sezonalnost uključena
- ✅ Realistične količine i cijene

---

### Task 3.3: CSV/Excel upload endpoint (4h)
**Opis:** Kreirati API endpoint za upload CSV/Excel fajlova

**Instaliraj dependencies:**
```bash
npm install multer xlsx
npm install -D @types/multer
```

**Kreiraj `/src/app/api/import/sales/route.ts`:**
```typescript
import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import * as XLSX from 'xlsx'

export async function POST(request: NextRequest) {
  try {
    const formData = await request.formData()
    const file = formData.get('file') as File
    
    if (!file) {
      return NextResponse.json(
        { error: 'Fajl nije pronađen' },
        { status: 400 }
      )
    }

    // Pročitaj fajl
    const bytes = await file.arrayBuffer()
    const buffer = Buffer.from(bytes)

    // Parse Excel/CSV
    const workbook = XLSX.read(buffer, { type: 'buffer' })
    const sheetName = workbook.SheetNames[0]
    const worksheet = workbook.Sheets[sheetName]
    const data = XLSX.utils.sheet_to_json(worksheet)

    // Validacija i uvoz
    let importedCount = 0
    let errorCount = 0
    const errors: string[] = []

    for (const row of data as any[]) {
      try {
        // Očekivani format: datum, pumpa, artikl, kolicina, cijena
        const sale = await prisma.sale.create({
          data: {
            stationId: row.pumpaId,
            datumVrijeme: new Date(row.datum),
            ukupnoIznos: row.ukupno,
            ukupnoCOGS: row.nabavnaVrijednost,
            nacinPlacanja: row.nacinPlacanja || 'gotovina'
          }
        })

        await prisma.saleItem.create({
          data: {
            saleId: sale.id,
            productId: row.artiklId,
            kolicina: row.kolicina,
            cijena: row.cijena,
            nabavnaCijena: row.nabavnaCijena,
            ukupnoIznos: row.ukupno,
            ukupnoCOGS: row.nabavnaVrijednost
          }
        })

        importedCount++
      } catch (error) {
        errorCount++
        errors.push(`Red ${importedCount + errorCount}: ${error}`)
      }
    }

    return NextResponse.json({
      success: true,
      imported: importedCount,
      errors: errorCount,
      errorDetails: errors.slice(0, 10) // Prvih 10 grešaka
    })

  } catch (error) {
    console.error('Import error:', error)
    return NextResponse.json(
      { error: 'Greška prilikom uvoza' },
      { status: 500 }
    )
  }
}

export const config = {
  api: {
    bodyParser: false
  }
}
```

**Acceptance Criteria:**
- ✅ CSV/Excel upload radi
- ✅ Validacija podataka
- ✅ Error handling implementiran

---

## 🎯 Sprint 3 - Definition of Done
- ✅ Seed script generiše 5 godina podataka
- ✅ CSV/Excel upload endpoint radi
- ✅ Test podaci dostupni za razvoj

---

**NASTAVAK U DIO 2...**

---

# 📌 Napomene za DIO 1

## Completed Sprints: 0-3
- ✅ Sprint 0: Infrastructure setup
- ✅ Sprint 1: Database schema
- ✅ Sprint 2: Authentication & UI
- ✅ Sprint 3: Data import & seed data

## Next Steps (DIO 2):
- Sprint 4: Station Profiles & Core CRUD
- Sprint 5: Basic KPI Calculations
- Sprint 6-11: Advanced analytics, dashboards, forecasting

## Estimated Time: DIO 1
- **Total:** 6-8 sedmica (solo rad)
- **Sprint 0:** 3-5 dana
- **Sprint 1:** 5-7 dana  
- **Sprint 2:** 5-7 dana
- **Sprint 3:** 7-10 dana

---

**📁 Fajl:** `sprint_plan_dio_1.md`  
**Autor:** Analytics System Development Team  
**Datum:** 2024  
**Verzija:** 1.0
