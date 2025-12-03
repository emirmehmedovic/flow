# Flow Analytics - Python FastAPI

Analytics engine za kalkulaciju KPI metrika, likvidnost, zalihe i forecasting.

## 📋 Setup

### 1. Kreiranje Virtual Environment

```bash
python3 -m venv venv
source venv/bin/activate  # Linux/Mac
# venv\Scripts\activate    # Windows
```

### 2. Instalacija Dependencies

```bash
pip install -r requirements.txt
```

### 3. Environment Variables

Kopiraj `.env.example` u `.env` i edituj:

```bash
cp .env.example .env
```

Uredi `.env` sa database credentials.

### 4. Pokretanje Servera

```bash
# Development server sa auto-reload
uvicorn app.main:app --reload --host 0.0.0.0 --port 8000

# Production server
uvicorn app.main:app --host 0.0.0.0 --port 8000 --workers 4
```

## 📖 API Documentation

Nakon pokretanja servera, pristupiti:

- **Swagger UI:** http://localhost:8000/docs
- **ReDoc:** http://localhost:8000/redoc

## 🔌 API Endpoints

### Health & Status
- `GET /` - Root endpoint, API status
- `GET /health` - Health check
- `GET /api/v1/info` - API information

### KPI Endpoints (v1)
- `GET /api/v1/kpi/test` - Test KPI endpoint
- `GET /api/v1/kpi/dio/{station_id}` - Calculate DIO
- `GET /api/v1/kpi/ccc/{company_id}` - Calculate CCC

## 📁 Project Structure

```
python-analytics/
├── app/
│   ├── __init__.py
│   ├── main.py              # FastAPI application
│   ├── api/                 # API endpoints
│   │   ├── kpi.py          # KPI routes
│   │   └── ...
│   ├── core/                # Core configuration
│   │   ├── config.py       # Settings
│   │   └── database.py     # DB setup
│   ├── models/              # SQLAlchemy models
│   ├── schemas/             # Pydantic schemas
│   ├── services/            # Business logic
│   └── utils/               # Utilities
├── tests/                   # Unit tests
├── requirements.txt         # Dependencies
├── .env.example            # Environment template
└── README.md               # This file
```

## 🧪 Testing

```bash
pytest
```

## 📊 KPI Metrics

### Liquidity
- **DIO** - Days Inventory Outstanding
- **DSO** - Days Sales Outstanding
- **DPO** - Days Payables Outstanding
- **CCC** - Cash Conversion Cycle

### Inventory
- Inventory Turnover
- Dead Stock Analysis
- Slow Moving Stock
- Cover Days

### Forecasting (Coming Soon)
- Demand Prediction (Prophet)
- Optimal Order Quantity (EOQ)
- Safety Stock Calculation

## 🔐 Security

- API key authentication
- CORS configured for frontend
- SQL injection prevention (SQLAlchemy)
- Input validation (Pydantic)

## 📝 Environment Variables

```env
DATABASE_URL=postgresql://user:password@host:5432/dbname
API_KEY=your-api-key
ENVIRONMENT=development
DEBUG=True
```

## 🚀 Deployment

### Docker (TODO)

```bash
docker build -t flow-analytics .
docker run -p 8000:8000 flow-analytics
```

## 📄 License

Proprietary - Internal Use Only
