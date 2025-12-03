# Flow - Analitički Sistem za Upravljanje Likvidnošću i Zalihama

Kompleksni analitički sistem za praćenje likvidnosti, zaliha i prodaje na mreži benzinskih pumpi.

## 📋 Pregled Projekta

Sistem omogućava:
- 📊 **Analiza likvidnosti** - DIO, DSO, DPO, CCC metrike
- 📦 **Upravljanje zalihama** - Dead stock, slow-moving stock, cover days
- 💰 **Kompenzacije (barter)** - Praćenje i analiza kompenzacijskih ugovora
- 📈 **Forecasting** - Predikcija potražnje i optimizacija narudžbi
- 🎯 **KPI Dashboards** - Interaktivni dashboardi za odlučivanje
- 🔔 **Alert sistem** - Automatski alerti za kritične metrike

## 🏗️ Arhitektura

### Frontend
- **Next.js 14+** (App Router)
- **TypeScript**
- **Tailwind CSS** - Moderan UI dizajn
- **NextAuth.js** - Autentikacija i autorizacija
- **ECharts & Recharts** - Vizualizacija podataka
- **React Query** - State management i caching

### Backend
- **Next.js API Routes** - API za frontend
- **Python FastAPI** - Analitički engine
- **PostgreSQL 15+** - Glavna baza podataka
- **Prisma ORM** - Type-safe database access
- **Redis** - Caching i session storage

### Analytics Engine
- **pandas & numpy** - Data processing
- **Prophet** - Time series forecasting
- **scikit-learn** - Machine learning models

## 📁 Struktura Projekta

```
flow/
├── frontend/                 # Next.js aplikacija
│   ├── src/
│   │   ├── app/             # App Router pages
│   │   ├── components/      # React komponente
│   │   ├── lib/             # Utility funkcije
│   │   └── styles/          # Global styles
│   ├── prisma/              # Prisma schema i migrations
│   └── public/              # Static assets
│
├── backend/
│   └── python-analytics/    # Python FastAPI analytics API
│       ├── app/
│       │   ├── services/    # KPI servisi
│       │   ├── models/      # SQLAlchemy modeli
│       │   ├── routers/     # API endpoints
│       │   └── schemas/     # Pydantic schemas
│       └── tests/           # Unit tests
│
├── database/                # Database scripts i backups
│   └── migrations/          # SQL migracije
│
├── scripts/                 # Deployment i automation scripts
│
└── docs/                    # Dokumentacija projekta
    ├── sprint_plan_dio_1.md
    ├── sprint_plan_dio_2.md
    ├── sprint_plan_dio_3.md
    ├── plan_realizacije.md
    ├── ekonomski_pojmovi_i_metrike.md
    ├── best_practices_security.md
    └── dashboard_tailwind_dizajn_uputstvo.md
```

## 🚀 Quick Start

### Prerequisites
- Node.js 18+
- Python 3.10+
- PostgreSQL 15+
- Redis 7+
- Docker & Docker Compose (optional)

### Setup Development Environment

1. **Clone repository**
```bash
git clone <repo-url>
cd flow
```

2. **Frontend setup**
```bash
cd frontend
npm install
cp .env.example .env.local
# Edit .env.local sa database credentials
npx prisma generate
npx prisma db push
npm run dev
```

3. **Python Analytics setup**
```bash
cd backend/python-analytics
python -m venv venv
source venv/bin/activate  # Windows: venv\Scripts\activate
pip install -r requirements.txt
uvicorn app.main:app --reload
```

4. **Docker setup (alternative)**
```bash
docker-compose up -d
```

## 📊 Ključni Moduli

### 1. Liquidity Management
- **DIO** (Days Inventory Outstanding) - Dani vezanih zaliha
- **DSO** (Days Sales Outstanding) - Dani naplate potraživanja
- **DPO** (Days Payables Outstanding) - Dani odgode plaćanja
- **CCC** (Cash Conversion Cycle) - Ciklus konverzije gotovine

### 2. Inventory Management
- Dead Stock analiza
- Slow-moving stock identifikacija
- Cover days kalkulacija
- EOQ (Economic Order Quantity)
- Safety Stock & Reorder Point

### 3. Compensation (Barter) Tracking
- Net Barter Exposure
- Barter Inventory Burden
- Realization Rate tracking

### 4. Forecasting & Optimization
- Demand forecasting sa Prophet
- What-If simulator
- Optimalne narudžbe

## 🔐 Security Features

- **NextAuth.js** - Session-based auth
- **RBAC** - Role-based access control (Admin, Manager, Analyst, Viewer)
- **Multi-tenant** - Izolacija podataka po kompanijama
- **API Rate Limiting**
- **SQL Injection Prevention** - Prisma parameterized queries
- **XSS Protection** - Input sanitization
- **CSRF Protection** - Built-in Next.js protection

## 📈 Development Roadmap

### ✅ Sprint 0 (Setup) - 3-5 dana
- [x] Project struktura
- [ ] Next.js + TypeScript setup
- [ ] Prisma + PostgreSQL setup
- [ ] Python FastAPI setup
- [ ] Docker configuration

### 🚧 Sprint 1 (Core Models) - 5-7 dana
- [ ] Prisma schema definicija
- [ ] Database migrations
- [ ] Seed data skripte
- [ ] SQLAlchemy modeli (Python)

### 📋 Sprint 2-16 - Vidi dokumentaciju
- Sprint planovi dostupni u `/docs/sprint_plan_dio_*.md`

## 🧪 Testing

```bash
# Frontend tests
cd frontend
npm run test

# Python tests
cd backend/python-analytics
pytest
```

## 📝 Environment Variables

### Frontend (.env.local)
```env
DATABASE_URL="postgresql://user:password@localhost:5432/flow_db"
NEXTAUTH_SECRET="generated-secret"
NEXTAUTH_URL="http://localhost:3000"
NEXT_PUBLIC_ANALYTICS_API_URL="http://localhost:8000"
```

### Python (.env)
```env
DATABASE_URL="postgresql://user:password@localhost:5432/flow_db"
REDIS_HOST="localhost"
REDIS_PORT=6379
API_KEY="your-api-key"
```

## 📖 Dokumentacija

Detaljna dokumentacija dostupna u `/docs` folderu:
- **Sprint planovi** - Detaljni zadaci po sprintovima
- **Plan realizacije** - Faze implementacije
- **Ekonomski pojmovi** - Objašnjenje KPI-jeva
- **Best practices** - Security i performance guidelines
- **Dashboard dizajn** - UI/UX uputstva

## 👥 Tim

- **Solo Developer** - Emir (Full-stack + Analytics)

## 📄 License

Proprietary - Internal Business Use Only

## 📞 Support

Za pitanja i podršku kontaktirajte IT tim.

---

**Verzija:** 0.1.0 (Development)
**Datum kreiranja:** Decembar 2024
