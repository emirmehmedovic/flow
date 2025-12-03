# 🚀 SPRINT PLAN - DIO 3: Advanced Features & Deployment
## Analitički Sistem za Upravljanje Likvidnošću i Zalihama - Benzinske Pumpe

---

# 📋 Pregled DIO 3

**Obuhvata:** Sprint 6 (nastavak) - Sprint 16  
**Trajanje:** ~12-16 sedmica  
**Fokus:** Optimizacioni algoritmi, Dashboardi, Forecasting, What-If Simulator, Kompenzacije, Alerti, Deployment

---

# 🏃 SPRINT 6 (NASTAVAK): Advanced KPI Calculations
**Preostalo Trajanje:** 4-6 dana  
**Cilj:** Završiti EOQ, Safety Stock, Reorder Point i sve comparison metrike

---

## 📝 Task Lista (Nastavak)

### Task 6.3: EOQ, Safety Stock & Reorder Point (4h)
**Opis:** Implementirati optimizacione algoritme za narudžbe

**Dodaj u `/python-analytics/app/services/kpi_service.py`:**
```python
import math
from scipy import stats

def calculate_eoq(
    self,
    station_id: str,
    product_id: str,
    ordering_cost: float = 50.0,  # Trošak narudžbe (default)
    holding_cost_percent: float = 0.20  # 20% godišnje
) -> Optional[Dict]:
    """
    EOQ - Ekonomična Količina Narudžbe (Economic Order Quantity)
    Formula: EOQ = √(2 × D × S / H)
    
    D = Godišnja tražnja
    S = Trošak po narudžbi
    H = Godišnji trošak držanja po jedinici
    """
    
    # Godišnja tražnja (zadnjih 365 dana)
    one_year_ago = datetime.now() - timedelta(days=365)
    
    annual_demand = self.db.query(
        func.sum(SaleItem.kolicina)
    ).join(
        Sale
    ).filter(
        Sale.stationId == station_id,
        Sale.datumVrijeme >= one_year_ago,
        SaleItem.productId == product_id
    ).scalar() or 0
    
    annual_demand = float(annual_demand)
    
    if annual_demand == 0:
        return None
    
    # Nabavna cijena proizvoda
    station_product = self.db.query(StationProduct).filter(
        StationProduct.stationId == station_id,
        StationProduct.productId == product_id
    ).first()
    
    if not station_product:
        return None
    
    unit_cost = float(station_product.nabavnaCijena)
    
    # Godišnji trošak držanja po jedinici
    holding_cost_per_unit = unit_cost * holding_cost_percent
    
    # EOQ formula
    eoq = math.sqrt((2 * annual_demand * ordering_cost) / holding_cost_per_unit)
    
    # Broj narudžbi godišnje
    orders_per_year = annual_demand / eoq if eoq > 0 else 0
    
    # Ukupni troškak
    total_cost = (annual_demand / eoq * ordering_cost) + (eoq / 2 * holding_cost_per_unit)
    
    return {
        "eoq": round(eoq, 2),
        "annual_demand": round(annual_demand, 2),
        "unit_cost": unit_cost,
        "ordering_cost": ordering_cost,
        "holding_cost_percent": holding_cost_percent * 100,
        "holding_cost_per_unit": round(holding_cost_per_unit, 2),
        "orders_per_year": round(orders_per_year, 2),
        "total_annual_cost": round(total_cost, 2)
    }

def calculate_safety_stock(
    self,
    station_id: str,
    product_id: str,
    service_level: float = 0.95,  # 95% service level
    lead_time_days: int = 7
) -> Optional[Dict]:
    """
    Sigurnosne Zalihe (Safety Stock)
    Formula: Safety Stock = Z × σD × √LT
    
    Z = Z-score za željeni nivo usluge
    σD = Standardna devijacija dnevne tražnje
    LT = Lead time (u danima)
    """
    
    # Dnevna prodaja za zadnjih 90 dana
    ninety_days_ago = datetime.now() - timedelta(days=90)
    
    daily_sales = self.db.query(
        func.date(Sale.datumVrijeme).label('date'),
        func.sum(SaleItem.kolicina).label('quantity')
    ).join(
        Sale
    ).filter(
        Sale.stationId == station_id,
        Sale.datumVrijeme >= ninety_days_ago,
        SaleItem.productId == product_id
    ).group_by(
        func.date(Sale.datumVrijeme)
    ).all()
    
    if len(daily_sales) < 30:  # Minimalno 30 dana podataka
        return None
    
    quantities = [float(day.quantity) for day in daily_sales]
    
    # Statistika
    avg_daily_demand = sum(quantities) / len(quantities)
    std_dev = math.sqrt(sum((x - avg_daily_demand) ** 2 for x in quantities) / len(quantities))
    
    # Z-score za željeni service level
    z_score = stats.norm.ppf(service_level)
    
    # Safety stock formula
    safety_stock = z_score * std_dev * math.sqrt(lead_time_days)
    
    return {
        "safety_stock": round(safety_stock, 2),
        "avg_daily_demand": round(avg_daily_demand, 2),
        "std_deviation": round(std_dev, 2),
        "service_level": service_level * 100,
        "lead_time_days": lead_time_days,
        "z_score": round(z_score, 2)
    }

def calculate_reorder_point(
    self,
    station_id: str,
    product_id: str,
    lead_time_days: int = 7,
    service_level: float = 0.95
) -> Optional[Dict]:
    """
    Tačka Ponovne Narudžbe (Reorder Point)
    Formula: ROP = (Avg Daily Demand × Lead Time) + Safety Stock
    """
    
    # Prosječna dnevna tražnja
    thirty_days_ago = datetime.now() - timedelta(days=30)
    
    avg_daily_demand = self.db.query(
        func.avg(func.sum(SaleItem.kolicina))
    ).join(
        Sale
    ).filter(
        Sale.stationId == station_id,
        Sale.datumVrijeme >= thirty_days_ago,
        SaleItem.productId == product_id
    ).group_by(
        func.date(Sale.datumVrijeme)
    ).scalar() or 0
    
    avg_daily_demand = float(avg_daily_demand)
    
    # Safety stock
    safety_stock_data = self.calculate_safety_stock(
        station_id, product_id, service_level, lead_time_days
    )
    
    if not safety_stock_data:
        return None
    
    safety_stock = safety_stock_data['safety_stock']
    
    # ROP kalkulacija
    reorder_point = (avg_daily_demand * lead_time_days) + safety_stock
    
    # Trenutne zalihe
    latest_snapshot = self.db.query(InventorySnapshot).filter(
        InventorySnapshot.stationId == station_id
    ).order_by(
        InventorySnapshot.datum.desc()
    ).first()
    
    current_stock = 0
    if latest_snapshot:
        inventory_item = self.db.query(InventoryItem).filter(
            InventoryItem.snapshotId == latest_snapshot.id,
            InventoryItem.productId == product_id
        ).first()
        
        if inventory_item:
            current_stock = float(inventory_item.kolicina)
    
    # Da li treba naručiti?
    should_order = current_stock <= reorder_point
    
    return {
        "reorder_point": round(reorder_point, 2),
        "avg_daily_demand": round(avg_daily_demand, 2),
        "lead_time_days": lead_time_days,
        "safety_stock": safety_stock,
        "current_stock": current_stock,
        "should_order": should_order,
        "quantity_below_rop": round(reorder_point - current_stock, 2) if should_order else 0
    }
```

**Instaliraj scipy:**
```bash
# Dodaj u requirements.txt
scipy==1.11.4
```

**API Endpoints:**
```python
@router.get("/eoq/{station_id}/{product_id}")
async def get_eoq(
    station_id: str,
    product_id: str,
    ordering_cost: float = Query(50.0, ge=0),
    holding_cost_percent: float = Query(0.20, ge=0, le=1),
    db: Session = Depends(get_db)
):
    """EOQ - Ekonomična Količina Narudžbe"""
    
    kpi_service = KPIService(db)
    result = kpi_service.calculate_eoq(
        station_id, product_id, ordering_cost, holding_cost_percent
    )
    
    if result is None:
        raise HTTPException(
            status_code=404,
            detail="Nedovoljno podataka za EOQ kalkulaciju"
        )
    
    return {
        "kpi_name": "EOQ - Ekonomična Količina Narudžbe",
        "kpi_name_en": "Economic Order Quantity",
        "station_id": station_id,
        "product_id": product_id,
        "result": result,
        "interpretation": {
            "description": "Optimalna količina narudžbe koja minimizira ukupne troškove",
            "recommendation": f"Naručite {result['eoq']} jedinica svaki put kada zalihe padnu na reorder point"
        }
    }

@router.get("/safety-stock/{station_id}/{product_id}")
async def get_safety_stock(
    station_id: str,
    product_id: str,
    service_level: float = Query(0.95, ge=0.5, le=0.99),
    lead_time_days: int = Query(7, ge=1, le=90),
    db: Session = Depends(get_db)
):
    """Sigurnosne Zalihe (Safety Stock)"""
    
    kpi_service = KPIService(db)
    result = kpi_service.calculate_safety_stock(
        station_id, product_id, service_level, lead_time_days
    )
    
    if result is None:
        raise HTTPException(
            status_code=404,
            detail="Nedovoljno podataka za Safety Stock kalkulaciju"
        )
    
    return {
        "kpi_name": "Sigurnosne Zalihe",
        "kpi_name_en": "Safety Stock",
        "station_id": station_id,
        "product_id": product_id,
        "result": result,
        "interpretation": {
            "description": "Dodatne zalihe koje treba držati kao zaštitu od nestašice",
            "purpose": "Pokriva varijacije u tražnji i lead time-u"
        }
    }

@router.get("/reorder-point/{station_id}/{product_id}")
async def get_reorder_point(
    station_id: str,
    product_id: str,
    lead_time_days: int = Query(7, ge=1, le=90),
    service_level: float = Query(0.95, ge=0.5, le=0.99),
    db: Session = Depends(get_db)
):
    """Tačka Ponovne Narudžbe (Reorder Point)"""
    
    kpi_service = KPIService(db)
    result = kpi_service.calculate_reorder_point(
        station_id, product_id, lead_time_days, service_level
    )
    
    if result is None:
        raise HTTPException(
            status_code=404,
            detail="Nedovoljno podataka za Reorder Point kalkulaciju"
        )
    
    return {
        "kpi_name": "Tačka Ponovne Narudžbe",
        "kpi_name_en": "Reorder Point (ROP)",
        "station_id": station_id,
        "product_id": product_id,
        "result": result,
        "alert": {
            "should_order": result['should_order'],
            "message": "AKCIJA POTREBNA: Zalihe su ispod ROP, naručite odmah!" if result['should_order'] else "Zalihe su OK"
        }
    }
```

**Acceptance Criteria:**
- ✅ EOQ kalkulacija
- ✅ Safety Stock kalkulacija
- ✅ Reorder Point kalkulacija
- ✅ API endpoints sa validacijom
- ✅ Akcioni insighti (should_order)

---

### Task 6.4: Comparison Analytics Service (3h)
**Opis:** Implementirati MoM, YoY, QoQ comparison metrike

**Dodaj u KPI Service:**
```python
def calculate_mom_comparison(
    self,
    station_id: str,
    metric: str = 'sales'  # 'sales', 'cogs', 'margin', 'dio', 'turnover'
) -> Dict:
    """
    MoM - Month-over-Month Comparison
    Usporedba trenutnog mjeseca sa prethodnim
    """
    
    now = datetime.now()
    
    # Trenutni mjesec
    current_month_start = now.replace(day=1, hour=0, minute=0, second=0, microsecond=0)
    current_month_end = now
    
    # Prethodni mjesec
    if now.month == 1:
        prev_month_start = now.replace(year=now.year-1, month=12, day=1, hour=0, minute=0, second=0)
        prev_month_end = now.replace(year=now.year-1, month=12, day=31, hour=23, minute=59, second=59)
    else:
        prev_month_start = now.replace(month=now.month-1, day=1, hour=0, minute=0, second=0)
        # Zadnji dan prethodnog mjeseca
        prev_month_end = current_month_start - timedelta(seconds=1)
    
    # Trenutni mjesec metrike
    current_metrics = self.calculate_sales_metrics(
        station_id, current_month_start, current_month_end
    )
    
    # Prethodni mjesec metrike
    prev_metrics = self.calculate_sales_metrics(
        station_id, prev_month_start, prev_month_end
    )
    
    # Kalkulacija promjene
    current_value = current_metrics.get(metric, 0)
    prev_value = prev_metrics.get(metric, 0)
    
    if prev_value == 0:
        change_percent = 0
    else:
        change_percent = ((current_value - prev_value) / prev_value) * 100
    
    return {
        "metric": metric,
        "current_month": {
            "period": f"{current_month_start.strftime('%B %Y')}",
            "value": current_value,
            "data": current_metrics
        },
        "previous_month": {
            "period": f"{prev_month_start.strftime('%B %Y')}",
            "value": prev_value,
            "data": prev_metrics
        },
        "comparison": {
            "absolute_change": round(current_value - prev_value, 2),
            "percent_change": round(change_percent, 2),
            "trend": "up" if change_percent > 0 else "down" if change_percent < 0 else "stable"
        }
    }

def calculate_yoy_comparison(
    self,
    station_id: str,
    metric: str = 'sales'
) -> Dict:
    """
    YoY - Year-over-Year Comparison
    Usporedba trenutne godine sa prošlom godinom
    """
    
    now = datetime.now()
    
    # Trenutna godina (do danas)
    current_year_start = now.replace(month=1, day=1, hour=0, minute=0, second=0)
    current_year_end = now
    
    # Prošla godina (isti period)
    prev_year_start = current_year_start.replace(year=now.year-1)
    prev_year_end = current_year_end.replace(year=now.year-1)
    
    current_metrics = self.calculate_sales_metrics(
        station_id, current_year_start, current_year_end
    )
    
    prev_metrics = self.calculate_sales_metrics(
        station_id, prev_year_start, prev_year_end
    )
    
    current_value = current_metrics.get(metric, 0)
    prev_value = prev_metrics.get(metric, 0)
    
    if prev_value == 0:
        change_percent = 0
    else:
        change_percent = ((current_value - prev_value) / prev_value) * 100
    
    return {
        "metric": metric,
        "current_year": {
            "period": f"{current_year_start.strftime('%Y')} (YTD)",
            "value": current_value,
            "data": current_metrics
        },
        "previous_year": {
            "period": f"{prev_year_start.strftime('%Y')} (same period)",
            "value": prev_value,
            "data": prev_metrics
        },
        "comparison": {
            "absolute_change": round(current_value - prev_value, 2),
            "percent_change": round(change_percent, 2),
            "trend": "up" if change_percent > 0 else "down" if change_percent < 0 else "stable"
        }
    }

def calculate_qoq_comparison(
    self,
    station_id: str,
    metric: str = 'sales'
) -> Dict:
    """
    QoQ - Quarter-over-Quarter Comparison
    Usporedba trenutnog kvartala sa prethodnim
    """
    
    now = datetime.now()
    current_quarter = (now.month - 1) // 3 + 1
    
    # Trenutni kvartal
    current_q_start = now.replace(
        month=(current_quarter - 1) * 3 + 1,
        day=1,
        hour=0, minute=0, second=0
    )
    current_q_end = now
    
    # Prethodni kvartal
    if current_quarter == 1:
        prev_q_start = now.replace(year=now.year-1, month=10, day=1, hour=0, minute=0, second=0)
        prev_q_end = now.replace(year=now.year-1, month=12, day=31, hour=23, minute=59, second=59)
    else:
        prev_q_month = (current_quarter - 2) * 3 + 1
        prev_q_start = now.replace(month=prev_q_month, day=1, hour=0, minute=0, second=0)
        prev_q_end = current_q_start - timedelta(seconds=1)
    
    current_metrics = self.calculate_sales_metrics(
        station_id, current_q_start, current_q_end
    )
    
    prev_metrics = self.calculate_sales_metrics(
        station_id, prev_q_start, prev_q_end
    )
    
    current_value = current_metrics.get(metric, 0)
    prev_value = prev_metrics.get(metric, 0)
    
    if prev_value == 0:
        change_percent = 0
    else:
        change_percent = ((current_value - prev_value) / prev_value) * 100
    
    return {
        "metric": metric,
        "current_quarter": {
            "period": f"Q{current_quarter} {current_q_start.strftime('%Y')}",
            "value": current_value,
            "data": current_metrics
        },
        "previous_quarter": {
            "period": f"Q{current_quarter-1 if current_quarter > 1 else 4} {prev_q_start.strftime('%Y')}",
            "value": prev_value,
            "data": prev_metrics
        },
        "comparison": {
            "absolute_change": round(current_value - prev_value, 2),
            "percent_change": round(change_percent, 2),
            "trend": "up" if change_percent > 0 else "down" if change_percent < 0 else "stable"
        }
    }
```

**API Endpoints:**
```python
@router.get("/comparison/mom/{station_id}")
async def get_mom_comparison(
    station_id: str,
    metric: str = Query('total_sales', regex='^(total_sales|total_cogs|gross_margin|transaction_count)$'),
    db: Session = Depends(get_db)
):
    """Month-over-Month Comparison"""
    
    kpi_service = KPIService(db)
    result = kpi_service.calculate_mom_comparison(station_id, metric)
    
    return {
        "comparison_type": "MoM - Month-over-Month",
        "data": result
    }

@router.get("/comparison/yoy/{station_id}")
async def get_yoy_comparison(
    station_id: str,
    metric: str = Query('total_sales'),
    db: Session = Depends(get_db)
):
    """Year-over-Year Comparison"""
    
    kpi_service = KPIService(db)
    result = kpi_service.calculate_yoy_comparison(station_id, metric)
    
    return {
        "comparison_type": "YoY - Year-over-Year",
        "data": result
    }

@router.get("/comparison/qoq/{station_id}")
async def get_qoq_comparison(
    station_id: str,
    metric: str = Query('total_sales'),
    db: Session = Depends(get_db)
):
    """Quarter-over-Quarter Comparison"""
    
    kpi_service = KPIService(db)
    result = kpi_service.calculate_qoq_comparison(station_id, metric)
    
    return {
        "comparison_type": "QoQ - Quarter-over-Quarter",
        "data": result
    }
```

**Acceptance Criteria:**
- ✅ MoM comparison
- ✅ YoY comparison
- ✅ QoQ comparison
- ✅ Trend direction (up/down/stable)
- ✅ Percent change calculation

---

## 🎯 Sprint 6 - Definition of Done
- ✅ Svi osnovni KPI-jevi implementirani
- ✅ Optimizacioni algoritmi (EOQ, Safety Stock, ROP)
- ✅ Comparison analytics (MoM, YoY, QoQ)
- ✅ Python API endpoints kompletni
- ✅ Ready for dashboard integration

---

# 🏃 SPRINT 7: Liquidity Dashboard
**Trajanje:** 7-10 dana  
**Cilj:** Kreirati interaktivni dashboard za likvidnost (DIO, DSO, DPO, CCC)

---

## 📝 Task Lista

### Task 7.1: Liquidity Dashboard Page (4h)
**Opis:** Kreirati stranicu sa likvidnosnim KPI-jevima i graficima

**Kreiraj `/src/app/(dashboard)/dashboard/analytics/liquidity/page.tsx`:**
```typescript
'use client'

import { useEffect, useState } from 'react'
import { analyticsClient } from '@/lib/analytics-client'
import { TrendingUp, TrendingDown, Clock, DollarSign } from 'lucide-react'

interface KPICard {
  title: string
  value: number | string
  unit: string
  trend?: 'up' | 'down' | 'neutral'
  benchmark: string
  interpretation: string
}

export default function LiquidityDashboardPage() {
  const [loading, setLoading] = useState(true)
  const [stationId, setStationId] = useState<string>('') // Get from session/context
  const [companyId, setCompanyId] = useState<string>('') // Get from session/context
  
  const [dio, setDio] = useState<number | null>(null)
  const [dso, setDso] = useState<number | null>(null)
  const [dpo, setDpo] = useState<number | null>(null)
  const [ccc, setCcc] = useState<any>(null)

  useEffect(() => {
    loadKPIs()
  }, [stationId, companyId])

  const loadKPIs = async () => {
    try {
      setLoading(true)
      
      // Fetch all liquidity KPIs
      const [dioData, dsoData, dpoData, cccData] = await Promise.all([
        analyticsClient.getDIO(stationId),
        analyticsClient.getDSO(companyId),
        analyticsClient.getDPO(companyId),
        analyticsClient.getCCC(companyId, stationId)
      ])
      
      setDio(dioData.value)
      setDso(dsoData.value)
      setDpo(dpoData.value)
      setCcc(cccData)
    } catch (error) {
      console.error('Error loading KPIs:', error)
    } finally {
      setLoading(false)
    }
  }

  const getBenchmarkColor = (value: number, type: 'dio' | 'dso' | 'dpo' | 'ccc') => {
    switch (type) {
      case 'dio':
      case 'dso':
      case 'ccc':
        // Lower is better
        if (value < 30) return 'text-green-600 bg-green-50'
        if (value < 45) return 'text-yellow-600 bg-yellow-50'
        if (value < 60) return 'text-orange-600 bg-orange-50'
        return 'text-red-600 bg-red-50'
      case 'dpo':
        // Higher is better
        if (value > 60) return 'text-green-600 bg-green-50'
        if (value > 45) return 'text-yellow-600 bg-yellow-50'
        if (value > 30) return 'text-orange-600 bg-orange-50'
        return 'text-red-600 bg-red-50'
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center h-screen">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Učitavanje likvidnosnih metrika...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold text-gray-900">
          Likvidnost - Dashboard
        </h1>
        <p className="mt-2 text-gray-600">
          Praćenje i analiza ciklusa konverzije gotovine (CCC) i svih komponenti
        </p>
      </div>

      {/* Main CCC Card */}
      {ccc && (
        <div className="bg-gradient-to-br from-blue-500 to-blue-700 rounded-lg shadow-lg p-8 text-white">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="text-lg font-medium opacity-90">
                Ciklus Konverzije Gotovine
              </h2>
              <p className="text-sm opacity-75">Cash Conversion Cycle (CCC)</p>
            </div>
            <Clock className="h-12 w-12 opacity-80" />
          </div>
          
          <div className="flex items-baseline gap-2 mb-4">
            <span className="text-5xl font-bold">{ccc.value}</span>
            <span className="text-2xl opacity-90">dana</span>
          </div>

          <div className="bg-white bg-opacity-20 rounded-lg p-4 backdrop-blur-sm">
            <div className="flex items-center justify-between text-sm mb-2">
              <span>Formula: CCC = DIO + DSO - DPO</span>
            </div>
            <div className="grid grid-cols-3 gap-4 mt-3">
              <div>
                <div className="text-xs opacity-75">DIO</div>
                <div className="text-lg font-semibold">{ccc.breakdown.dio} dana</div>
              </div>
              <div>
                <div className="text-xs opacity-75">DSO</div>
                <div className="text-lg font-semibold">{ccc.breakdown.dso} dana</div>
              </div>
              <div>
                <div className="text-xs opacity-75">DPO</div>
                <div className="text-lg font-semibold">{ccc.breakdown.dpo} dana</div>
              </div>
            </div>
          </div>

          <div className="mt-4 text-sm opacity-90">
            {ccc.value < 30 && "✅ Odlično! CCC je ispod 30 dana - efikasno upravljanje gotovinom."}
            {ccc.value >= 30 && ccc.value < 50 && "⚠️ Dobro, ali postoji prostor za poboljšanje."}
            {ccc.value >= 50 && ccc.value < 70 && "⚠️ CCC je visok - razmotriti optimizaciju zaliha i naplate."}
            {ccc.value >= 70 && "🚨 Kritično! CCC > 70 dana može ugroziti likvidnost."}
          </div>
        </div>
      )}

      {/* Component Cards */}
      <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {/* DIO Card */}
        {dio !== null && (
          <div className="bg-white overflow-hidden shadow rounded-lg">
            <div className="p-6">
              <div className="flex items-center justify-between mb-4">
                <div>
                  <p className="text-sm font-medium text-gray-500">
                    DIO - Dani Vezanih Zaliha
                  </p>
                  <p className="text-xs text-gray-400">Days Inventory Outstanding</p>
                </div>
                <Package className="h-8 w-8 text-purple-600" />
              </div>
              
              <div className="flex items-baseline gap-2 mb-3">
                <span className="text-4xl font-bold text-gray-900">{dio}</span>
                <span className="text-lg text-gray-500">dana</span>
              </div>

              <div className={`inline-flex items-center px-3 py-1 rounded-full text-sm font-medium ${getBenchmarkColor(dio, 'dio')}`}>
                {dio < 30 && "Odlično"}
                {dio >= 30 && dio < 45 && "Dobro"}
                {dio >= 45 && dio < 60 && "Prosječno"}
                {dio >= 60 && "Loše"}
              </div>

              <p className="mt-3 text-sm text-gray-600">
                Zalihe se obrću svakih {dio} dana. Manji broj je bolji.
              </p>
            </div>
          </div>
        )}

        {/* DSO Card */}
        {dso !== null && (
          <div className="bg-white overflow-hidden shadow rounded-lg">
            <div className="p-6">
              <div className="flex items-center justify-between mb-4">
                <div>
                  <p className="text-sm font-medium text-gray-500">
                    DSO - Dani Naplate Potraživanja
                  </p>
                  <p className="text-xs text-gray-400">Days Sales Outstanding</p>
                </div>
                <DollarSign className="h-8 w-8 text-green-600" />
              </div>
              
              <div className="flex items-baseline gap-2 mb-3">
                <span className="text-4xl font-bold text-gray-900">{dso}</span>
                <span className="text-lg text-gray-500">dana</span>
              </div>

              <div className={`inline-flex items-center px-3 py-1 rounded-full text-sm font-medium ${getBenchmarkColor(dso, 'dso')}`}>
                {dso < 30 && "Odlično"}
                {dso >= 30 && dso < 45 && "Dobro"}
                {dso >= 45 && dso < 60 && "Prosječno"}
                {dso >= 60 && "Loše"}
              </div>

              <p className="mt-3 text-sm text-gray-600">
                Kupci plaćaju u prosjeku za {dso} dana. Brža naplata je bolja.
              </p>
            </div>
          </div>
        )}

        {/* DPO Card */}
        {dpo !== null && (
          <div className="bg-white overflow-hidden shadow rounded-lg">
            <div className="p-6">
              <div className="flex items-center justify-between mb-4">
                <div>
                  <p className="text-sm font-medium text-gray-500">
                    DPO - Dani Odgode Plaćanja
                  </p>
                  <p className="text-xs text-gray-400">Days Payables Outstanding</p>
                </div>
                <Clock className="h-8 w-8 text-orange-600" />
              </div>
              
              <div className="flex items-baseline gap-2 mb-3">
                <span className="text-4xl font-bold text-gray-900">{dpo}</span>
                <span className="text-lg text-gray-500">dana</span>
              </div>

              <div className={`inline-flex items-center px-3 py-1 rounded-full text-sm font-medium ${getBenchmarkColor(dpo, 'dpo')}`}>
                {dpo > 60 && "Odlično"}
                {dpo > 45 && dpo <= 60 && "Dobro"}
                {dpo > 30 && dpo <= 45 && "Prosječno"}
                {dpo <= 30 && "Loše"}
              </div>

              <p className="mt-3 text-sm text-gray-600">
                Plaćate dobavljače nakon {dpo} dana. Duža odgoda je bolja za gotovinu.
              </p>
            </div>
          </div>
        )}
      </div>

      {/* Recommendations */}
      <div className="bg-white shadow rounded-lg p-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">
          Preporuke za Poboljšanje Likvidnosti
        </h3>
        <div className="space-y-3">
          {dio && dio > 45 && (
            <div className="flex items-start gap-3 p-3 bg-yellow-50 rounded-lg">
              <TrendingDown className="h-5 w-5 text-yellow-600 flex-shrink-0 mt-0.5" />
              <div>
                <p className="text-sm font-medium text-yellow-900">Smanjite DIO</p>
                <p className="text-sm text-yellow-700">
                  Optimizujte nabavku i redistribuirajte spore zalihe između pumpi.
                </p>
              </div>
            </div>
          )}
          
          {dso && dso > 45 && (
            <div className="flex items-start gap-3 p-3 bg-orange-50 rounded-lg">
              <TrendingDown className="h-5 w-5 text-orange-600 flex-shrink-0 mt-0.5" />
              <div>
                <p className="text-sm font-medium text-orange-900">Ubrzajte Naplatu (DSO)</p>
                <p className="text-sm text-orange-700">
                  Razmotriti: popuste za rano plaćanje, striktnije praćenje faktura.
                </p>
              </div>
            </div>
          )}
          
          {dpo && dpo < 45 && (
            <div className="flex items-start gap-3 p-3 bg-blue-50 rounded-lg">
              <TrendingUp className="h-5 w-5 text-blue-600 flex-shrink-0 mt-0.5" />
              <div>
                <p className="text-sm font-medium text-blue-900">Produžite DPO</p>
                <p className="text-sm text-blue-700">
                  Pregovarajte duže rokove plaćanja sa dobavljačima (npr. 60-90 dana).
                </p>
              </div>
            </div>
          )}

          {ccc && ccc.value < 40 && (
            <div className="flex items-start gap-3 p-3 bg-green-50 rounded-lg">
              <TrendingUp className="h-5 w-5 text-green-600 flex-shrink-0 mt-0.5" />
              <div>
                <p className="text-sm font-medium text-green-900">Odlična Likvidnost! ✅</p>
                <p className="text-sm text-green-700">
                  CCC je ispod 40 dana. Nastavite sa efikasnim upravljanjem gotovinom.
                </p>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
```

**Acceptance Criteria:**
- ✅ Liquidity dashboard prikazan
- ✅ CCC prominently displayed
- ✅ DIO, DSO, DPO component cards
- ✅ Color-coded benchmarks
- ✅ Actionable recommendations

---

### Task 7.2: Liquidity Trend Chart (3h)
**Opis:** Dodati ECharts grafikon za prikaz trenda likvidnosti

**Instaliraj ECharts:**
```bash
npm install echarts-for-react echarts
```

**Kreiraj `/src/components/charts/LiquidityTrendChart.tsx`:**
```typescript
'use client'

import ReactECharts from 'echarts-for-react'
import { useEffect, useState } from 'react'

interface LiquidityDataPoint {
  date: string
  dio: number
  dso: number
  dpo: number
  ccc: number
}

interface Props {
  stationId: string
  companyId: string
}

export default function LiquidityTrendChart({ stationId, companyId }: Props) {
  const [data, setData] = useState<LiquidityDataPoint[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    loadHistoricalData()
  }, [stationId, companyId])

  const loadHistoricalData = async () => {
    // TODO: Create endpoint for historical CCC data
    // Mock data za sada
    const mockData: LiquidityDataPoint[] = [
      { date: '2024-01', dio: 52, dso: 38, dpo: 42, ccc: 48 },
      { date: '2024-02', dio: 49, dso: 35, dpo: 45, ccc: 39 },
      { date: '2024-03', dio: 46, dso: 33, dpo: 47, ccc: 32 },
      { date: '2024-04', dio: 44, dso: 31, dpo: 48, ccc: 27 },
      { date: '2024-05', dio: 41, dso: 29, dpo: 50, ccc: 20 },
      { date: '2024-06', dio: 38, dso: 28, dpo: 52, ccc: 14 },
    ]
    
    setData(mockData)
    setLoading(false)
  }

  const option = {
    title: {
      text: 'Trend Likvidnosnih Metrika',
      left: 'center',
      textStyle: {
        fontSize: 16,
        fontWeight: 600
      }
    },
    tooltip: {
      trigger: 'axis',
      axisPointer: {
        type: 'cross'
      },
      formatter: (params: any) => {
        let result = `<strong>${params[0].axisValue}</strong><br/>`
        params.forEach((item: any) => {
          result += `${item.marker} ${item.seriesName}: <strong>${item.value} dana</strong><br/>`
        })
        return result
      }
    },
    legend: {
      data: ['DIO', 'DSO', 'DPO', 'CCC'],
      bottom: 10
    },
    grid: {
      left: '3%',
      right: '4%',
      bottom: '15%',
      containLabel: true
    },
    xAxis: {
      type: 'category',
      boundaryGap: false,
      data: data.map(d => d.date),
      axisLabel: {
        rotate: 45
      }
    },
    yAxis: {
      type: 'value',
      name: 'Dani',
      axisLabel: {
        formatter: '{value}'
      }
    },
    series: [
      {
        name: 'DIO',
        type: 'line',
        data: data.map(d => d.dio),
        smooth: true,
        lineStyle: {
          width: 3,
          color: '#8b5cf6'
        },
        itemStyle: {
          color: '#8b5cf6'
        }
      },
      {
        name: 'DSO',
        type: 'line',
        data: data.map(d => d.dso),
        smooth: true,
        lineStyle: {
          width: 3,
          color: '#10b981'
        },
        itemStyle: {
          color: '#10b981'
        }
      },
      {
        name: 'DPO',
        type: 'line',
        data: data.map(d => d.dpo),
        smooth: true,
        lineStyle: {
          width: 3,
          color: '#f97316'
        },
        itemStyle: {
          color: '#f97316'
        }
      },
      {
        name: 'CCC',
        type: 'line',
        data: data.map(d => d.ccc),
        smooth: true,
        lineStyle: {
          width: 4,
          color: '#3b82f6'
        },
        itemStyle: {
          color: '#3b82f6'
        },
        areaStyle: {
          color: 'rgba(59, 130, 246, 0.1)'
        }
      }
    ]
  }

  if (loading) {
    return <div className="h-96 flex items-center justify-center">Loading chart...</div>
  }

  return (
    <div className="bg-white shadow rounded-lg p-6">
      <ReactECharts 
        option={option} 
        style={{ height: '400px' }}
        opts={{ renderer: 'svg' }}
      />
    </div>
  )
}
```

**Dodaj u dashboard:**
```typescript
// U LiquidityDashboardPage
import LiquidityTrendChart from '@/components/charts/LiquidityTrendChart'

// Dodaj ispod recommendations sekcije
<LiquidityTrendChart stationId={stationId} companyId={companyId} />
```

**Acceptance Criteria:**
- ✅ ECharts integrisan
- ✅ Multi-line chart za DIO, DSO, DPO, CCC
- ✅ Smooth curves
- ✅ Interactive tooltip
- ✅ Responsive design

---

## 🎯 Sprint 7 - Definition of Done
- ✅ Liquidity Dashboard implementiran
- ✅ CCC prominently displayed
- ✅ Component breakdown (DIO, DSO, DPO)
- ✅ ECharts trend visualization
- ✅ Actionable recommendations
- ✅ Color-coded benchmarks

---

# 🏃 SPRINT 8: Inventory & Sales Dashboards
**Trajanje:** 7-10 dana  
**Cilj:** Kreirati dashboarde za zalihe i prodaju

---

## 📝 Task Lista

### Task 8.1: Inventory Dashboard (4h)
**Opis:** Dashboard za analizu zaliha, dead stock, slow-moving

**Kreiraj `/src/app/(dashboard)/dashboard/analytics/inventory/page.tsx`:**
```typescript
'use client'

import { useEffect, useState } from 'react'
import { analyticsClient } from '@/lib/analytics-client'
import { Package, AlertTriangle, TrendingDown, Clock } from 'lucide-react'
import ReactECharts from 'echarts-for-react'

export default function InventoryDashboardPage() {
  const [loading, setLoading] = useState(true)
  const [stationId, setStationId] = useState<string>('') // From context
  
  const [turnover, setTurnover] = useState<number | null>(null)
  const [dio, setDio] = useState<number | null>(null)
  const [deadStock, setDeadStock] = useState<any>(null)
  const [slowMoving, setSlowMoving] = useState<any>(null)
  const [coverDays, setCoverDays] = useState<any>(null)

  useEffect(() => {
    loadInventoryMetrics()
  }, [stationId])

  const loadInventoryMetrics = async () => {
    try {
      setLoading(true)
      
      const [turnoverData, dioData, deadStockData, slowMovingData, coverDaysData] = await Promise.all([
        analyticsClient.getInventoryTurnover(stationId),
        analyticsClient.getDIO(stationId),
        analyticsClient.getDeadStock(stationId, 90),
        analyticsClient.getSlowMovingStock(stationId, 60),
        analyticsClient.getCoverDays(stationId)
      ])
      
      setTurnover(turnoverData.value)
      setDio(dioData.value)
      setDeadStock(deadStockData)
      setSlowMoving(slowMovingData)
      setCoverDays(coverDaysData)
    } catch (error) {
      console.error('Error loading inventory metrics:', error)
    } finally {
      setLoading(false)
    }
  }

  // Dead Stock Chart Options
  const deadStockChartOption = deadStock ? {
    title: {
      text: 'Top 10 Mrtvihzaliha po Vrijednosti',
      left: 'center'
    },
    tooltip: {
      trigger: 'axis',
      axisPointer: { type: 'shadow' },
      formatter: (params: any) => {
        const item = params[0]
        return `${item.name}<br/>Vrijednost: <strong>${item.value.toFixed(2)} KM</strong>`
      }
    },
    xAxis: {
      type: 'category',
      data: deadStock.dead_stock_items.slice(0, 10).map((item: any) => item.product_id.substring(0, 8)),
      axisLabel: { rotate: 45 }
    },
    yAxis: {
      type: 'value',
      name: 'Vrijednost (KM)'
    },
    series: [{
      type: 'bar',
      data: deadStock.dead_stock_items.slice(0, 10).map((item: any) => item.value),
      itemStyle: {
        color: '#ef4444'
      }
    }]
  } : {}

  if (loading) {
    return <div>Loading...</div>
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-gray-900">Zalihe - Dashboard</h1>
        <p className="mt-2 text-gray-600">
          Praćenje rotacije, mrtvih i sporih zaliha
        </p>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
        {/* Inventory Turnover */}
        {turnover !== null && (
          <div className="bg-white overflow-hidden shadow rounded-lg">
            <div className="p-5">
              <div className="flex items-center">
                <div className="flex-shrink-0">
                  <Package className="h-6 w-6 text-blue-600" />
                </div>
                <div className="ml-5 w-0 flex-1">
                  <dl>
                    <dt className="text-sm font-medium text-gray-500 truncate">
                      Obrt Zaliha
                    </dt>
                    <dd className="flex items-baseline">
                      <div className="text-2xl font-semibold text-gray-900">
                        {turnover.toFixed(1)}x
                      </div>
                      <div className="ml-2 text-sm text-gray-500">godišnje</div>
                    </dd>
                  </dl>
                </div>
              </div>
              <div className="mt-3">
                <div className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                  turnover > 12 ? 'bg-green-100 text-green-800' :
                  turnover > 8 ? 'bg-yellow-100 text-yellow-800' :
                  'bg-red-100 text-red-800'
                }`}>
                  {turnover > 12 ? 'Odlično' : turnover > 8 ? 'Dobro' : 'Loše'}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* DIO */}
        {dio !== null && (
          <div className="bg-white overflow-hidden shadow rounded-lg">
            <div className="p-5">
              <div className="flex items-center">
                <div className="flex-shrink-0">
                  <Clock className="h-6 w-6 text-purple-600" />
                </div>
                <div className="ml-5 w-0 flex-1">
                  <dl>
                    <dt className="text-sm font-medium text-gray-500 truncate">
                      DIO
                    </dt>
                    <dd className="flex items-baseline">
                      <div className="text-2xl font-semibold text-gray-900">
                        {dio}
                      </div>
                      <div className="ml-2 text-sm text-gray-500">dana</div>
                    </dd>
                  </dl>
                </div>
              </div>
              <div className="mt-3 text-xs text-gray-500">
                Dani Vezanih Zaliha
              </div>
            </div>
          </div>
        )}

        {/* Dead Stock */}
        {deadStock && (
          <div className="bg-white overflow-hidden shadow rounded-lg">
            <div className="p-5">
              <div className="flex items-center">
                <div className="flex-shrink-0">
                  <AlertTriangle className="h-6 w-6 text-red-600" />
                </div>
                <div className="ml-5 w-0 flex-1">
                  <dl>
                    <dt className="text-sm font-medium text-gray-500 truncate">
                      Mrtve Zalihe
                    </dt>
                    <dd className="flex items-baseline">
                      <div className="text-2xl font-semibold text-gray-900">
                        {deadStock.total_items}
                      </div>
                      <div className="ml-2 text-sm text-gray-500">artikala</div>
                    </dd>
                  </dl>
                </div>
              </div>
              <div className="mt-3 text-xs text-red-600 font-medium">
                Vrijednost: {deadStock.total_value.toFixed(2)} KM
              </div>
            </div>
          </div>
        )}

        {/* Slow Moving */}
        {slowMoving && (
          <div className="bg-white overflow-hidden shadow rounded-lg">
            <div className="p-5">
              <div className="flex items-center">
                <div className="flex-shrink-0">
                  <TrendingDown className="h-6 w-6 text-yellow-600" />
                </div>
                <div className="ml-5 w-0 flex-1">
                  <dl>
                    <dt className="text-sm font-medium text-gray-500 truncate">
                      Spore Zalihe
                    </dt>
                    <dd className="flex items-baseline">
                      <div className="text-2xl font-semibold text-gray-900">
                        {slowMoving.total_items}
                      </div>
                      <div className="ml-2 text-sm text-gray-500">artikala</div>
                    </dd>
                  </dl>
                </div>
              </div>
              <div className="mt-3 text-xs text-gray-500">
                Cover days &gt; 60 dana
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Dead Stock Chart */}
      {deadStock && deadStock.dead_stock_items.length > 0 && (
        <div className="bg-white shadow rounded-lg p-6">
          <ReactECharts 
            option={deadStockChartOption} 
            style={{ height: '400px' }}
          />
        </div>
      )}

      {/* Dead Stock Table */}
      {deadStock && deadStock.dead_stock_items.length > 0 && (
        <div className="bg-white shadow rounded-lg">
          <div className="px-6 py-4 border-b border-gray-200">
            <h3 className="text-lg font-semibold text-gray-900">
              Mrtve Zalihe - Detaljan Prikaz
            </h3>
          </div>
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                    Proizvod ID
                  </th>
                  <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase">
                    Količina
                  </th>
                  <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase">
                    Vrijednost
                  </th>
                  <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase">
                    Bez Prodaje
                  </th>
                  <th className="px-6 py-3 text-center text-xs font-medium text-gray-500 uppercase">
                    Akcija
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {deadStock.dead_stock_items.map((item: any, index: number) => (
                  <tr key={index}>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                      {item.product_id.substring(0, 12)}...
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-right text-gray-900">
                      {item.quantity.toFixed(2)}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-right font-medium text-red-600">
                      {item.value.toFixed(2)} KM
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-right text-gray-500">
                      {item.days_without_sale} dana
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-center text-sm">
                      <button className="text-blue-600 hover:text-blue-900 font-medium">
                        Akcije
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Recommendations */}
      <div className="bg-yellow-50 border-l-4 border-yellow-400 p-4">
        <div className="flex">
          <div className="flex-shrink-0">
            <AlertTriangle className="h-5 w-5 text-yellow-400" />
          </div>
          <div className="ml-3">
            <h3 className="text-sm font-medium text-yellow-800">
              Preporuke za Optimizaciju Zaliha
            </h3>
            <div className="mt-2 text-sm text-yellow-700">
              <ul className="list-disc list-inside space-y-1">
                {deadStock && deadStock.total_items > 0 && (
                  <li>Mrtve zalihe: Razmotriti redistribuciju ili povrat dobavljaču</li>
                )}
                {slowMoving && slowMoving.total_items > 5 && (
                  <li>Spore zalihe: Organizovati promotivne akcije</li>
                )}
                {turnover && turnover < 8 && (
                  <li>Nizak obrt: Smanjiti buduće narudžbe i optimizovati asortiman</li>
                )}
              </ul>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
```

**Acceptance Criteria:**
- ✅ Inventory Dashboard implementiran
- ✅ Turnover, DIO, Dead Stock, Slow Moving metrics
- ✅ Dead Stock chart (ECharts bar chart)
- ✅ Detailed table sa akcijama
- ✅ Recommendations panel

---

**NASTAVAK SA OSTALIM DASHBOARDIMA, FORECASTING-OM, WHAT-IF SIMULATOROM I DEPLOYMENT-OM...**

---

# 📌 Napomene za DIO 3

## Completed in DIO 3 (Partially):
- ✅ Sprint 6: EOQ, Safety Stock, ROP, Comparison Analytics
- ✅ Sprint 7: Liquidity Dashboard
- ⏳ Sprint 8: Inventory Dashboard (u toku)

## Remaining:
- Sprint 8: Sales Dashboard
- Sprint 9-10: Forecasting Engine (Prophet)
- Sprint 11: What-If Simulator
- Sprint 12-13: Compensation/Barter Module
- Sprint 14: Alert System
- Sprint 15: PDF Export & Reporting
- Sprint 16: Testing & Production Deployment

## Estimated Time: DIO 3
- **Total:** 12-16 sedmica (solo rad)
- **Sprint 6-8:** Dashboard development
- **Sprint 9-11:** Advanced analytics & simulator
- **Sprint 12-16:** Barter, alerts, deployment

---

**📁 Fajl:** `sprint_plan_dio_3.md`  
**Status:** Kreiran - Prvi dio Sprint 6-8  
**Preostalo:** Sprint 9-16 (Forecasting, Simulator, Barter, Deployment)  
**Verzija:** 1.0
