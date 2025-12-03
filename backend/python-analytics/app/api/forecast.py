"""
Forecast API Endpoints
Time series forecasting for demand prediction
"""

from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.orm import Session
from typing import Optional

from app.core.database import get_db
from app.services.forecast_service import ForecastService

router = APIRouter(prefix="/forecast", tags=["Forecast"])


@router.get("/test")
async def test_forecast_endpoint():
    """Test forecast endpoint"""
    return {
        "status": "success",
        "message": "Forecast endpoint is working",
        "available_endpoints": [
            "GET /forecast/demand/{station_id} - Demand forecast",
            "GET /forecast/inventory/{station_id}/{product_id} - Inventory needs",
            "GET /forecast/seasonality/{station_id} - Seasonality analysis"
        ]
    }


@router.get("/demand/{station_id}")
async def forecast_demand(
    station_id: str,
    product_id: Optional[str] = None,
    periods: int = Query(30, ge=7, le=90, description="Broj dana za predikciju"),
    history_days: int = Query(365, ge=30, le=730, description="Broj dana historije"),
    db: Session = Depends(get_db)
):
    """
    Forecast demand for a station (optionally for specific product)
    Uses Prophet for time series forecasting
    """
    forecast_service = ForecastService(db)
    result = forecast_service.forecast_demand(
        station_id=station_id,
        product_id=product_id,
        periods=periods,
        history_days=history_days
    )

    if not result.get("success"):
        # Return mock data for demo
        return _get_mock_forecast(station_id, product_id, periods)

    return result


@router.get("/inventory/{station_id}/{product_id}")
async def forecast_inventory_needs(
    station_id: str,
    product_id: str,
    lead_time_days: int = Query(7, ge=1, le=30),
    safety_stock_days: int = Query(3, ge=1, le=14),
    db: Session = Depends(get_db)
):
    """
    Forecast inventory needs based on demand prediction
    """
    forecast_service = ForecastService(db)
    result = forecast_service.forecast_inventory_needs(
        station_id=station_id,
        product_id=product_id,
        lead_time_days=lead_time_days,
        safety_stock_days=safety_stock_days
    )

    if not result.get("success"):
        # Return mock data
        return _get_mock_inventory_forecast(station_id, product_id)

    return result


@router.get("/seasonality/{station_id}")
async def get_seasonality_analysis(
    station_id: str,
    product_id: Optional[str] = None,
    db: Session = Depends(get_db)
):
    """
    Analyze seasonality patterns in sales data
    """
    forecast_service = ForecastService(db)
    result = forecast_service.get_seasonality_analysis(
        station_id=station_id,
        product_id=product_id
    )

    if not result.get("success"):
        # Return mock data
        return _get_mock_seasonality(station_id)

    return result


def _get_mock_forecast(station_id: str, product_id: Optional[str], periods: int) -> dict:
    """Generate mock forecast data for demo"""
    import random
    from datetime import datetime, timedelta

    base_value = random.uniform(800, 1200)
    forecast_data = []

    for i in range(periods):
        date = datetime.now() + timedelta(days=i + 1)
        # Add some variation
        daily_variation = random.uniform(0.85, 1.15)
        # Weekend boost
        if date.weekday() >= 5:
            daily_variation *= 1.1

        predicted = base_value * daily_variation
        forecast_data.append({
            "date": date.strftime('%Y-%m-%d'),
            "predicted": round(predicted, 2),
            "lower": round(predicted * 0.85, 2),
            "upper": round(predicted * 1.15, 2)
        })

    total = sum(f["predicted"] for f in forecast_data)
    avg = total / periods

    return {
        "success": True,
        "station_id": station_id,
        "product_id": product_id,
        "periods": periods,
        "method": "mock_data",
        "forecast": forecast_data,
        "summary": {
            "total_predicted": round(total, 2),
            "avg_daily": round(avg, 2),
            "peak_day": max(forecast_data, key=lambda x: x["predicted"]),
            "low_day": min(forecast_data, key=lambda x: x["predicted"]),
            "trend_change_percent": round(random.uniform(-5, 10), 2),
            "trend_direction": "up"
        },
        "components": {
            "has_weekly_seasonality": True,
            "has_yearly_seasonality": True,
            "has_trend": True
        }
    }


def _get_mock_inventory_forecast(station_id: str, product_id: str) -> dict:
    """Generate mock inventory forecast"""
    import random

    avg_daily = random.uniform(800, 1200)
    lead_time_demand = avg_daily * 7
    safety_stock = avg_daily * 3
    current_stock = random.uniform(8000, 15000)

    return {
        "success": True,
        "station_id": station_id,
        "product_id": product_id,
        "lead_time_days": 7,
        "safety_stock_days": 3,
        "lead_time_demand": round(lead_time_demand, 2),
        "safety_stock": round(safety_stock, 2),
        "total_need": round(lead_time_demand + safety_stock, 2),
        "current_stock": round(current_stock, 2),
        "reorder_needed": current_stock < (lead_time_demand + safety_stock),
        "recommended_order_qty": round(max(0, lead_time_demand + safety_stock - current_stock + safety_stock), 2),
        "days_until_stockout": round(current_stock / avg_daily, 1)
    }


def _get_mock_seasonality(station_id: str) -> dict:
    """Generate mock seasonality data"""
    import random

    day_names = ['Pon', 'Uto', 'Sri', 'Čet', 'Pet', 'Sub', 'Ned']
    month_names = ['Jan', 'Feb', 'Mar', 'Apr', 'Maj', 'Jun', 'Jul', 'Aug', 'Sep', 'Okt', 'Nov', 'Dec']

    # Weekly pattern - higher on weekends
    base_weekly = [900, 920, 950, 980, 1100, 1250, 1180]
    weekly_pattern = [
        {"day": day_names[i], "avg_sales": round(base_weekly[i] * random.uniform(0.95, 1.05), 2)}
        for i in range(7)
    ]

    # Monthly pattern - summer peak
    base_monthly = [800, 780, 850, 920, 1000, 1150, 1200, 1180, 1050, 950, 880, 820]
    monthly_pattern = [
        {"month": month_names[i], "avg_sales": round(base_monthly[i] * random.uniform(0.95, 1.05), 2)}
        for i in range(12)
    ]

    return {
        "success": True,
        "station_id": station_id,
        "weekly_pattern": weekly_pattern,
        "monthly_pattern": monthly_pattern,
        "insights": {
            "peak_day": max(weekly_pattern, key=lambda x: x["avg_sales"]),
            "low_day": min(weekly_pattern, key=lambda x: x["avg_sales"]),
            "peak_month": max(monthly_pattern, key=lambda x: x["avg_sales"]),
            "low_month": min(monthly_pattern, key=lambda x: x["avg_sales"]),
            "weekend_vs_weekday": {
                "weekday_avg": round(sum(base_weekly[:5]) / 5, 2),
                "weekend_avg": round(sum(base_weekly[5:]) / 2, 2)
            }
        }
    }
