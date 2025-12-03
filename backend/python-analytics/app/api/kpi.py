"""
KPI API Endpoints
Business KPI calculations (DIO, DSO, DPO, CCC, etc.)
"""

from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.orm import Session
from typing import Optional
from datetime import datetime, timedelta

from app.core.database import get_db
from app.services.kpi_service import KPIService

router = APIRouter(prefix="/kpi", tags=["KPI"])


@router.get("/test")
async def test_kpi_endpoint():
    """Test KPI endpoint"""
    return {
        "status": "success",
        "message": "KPI endpoint is working",
        "available_kpis": [
            "DIO - Days Inventory Outstanding",
            "DSO - Days Sales Outstanding",
            "DPO - Days Payables Outstanding",
            "CCC - Cash Conversion Cycle",
            "Inventory Turnover",
            "EOQ - Economic Order Quantity",
            "Safety Stock",
            "Reorder Point"
        ]
    }


@router.get("/dio/{station_id}")
async def get_dio(
    station_id: str,
    days: int = Query(365, ge=30, le=730),
    db: Session = Depends(get_db)
):
    """
    Calculate DIO (Days Inventory Outstanding)
    Formula: (Average Inventory / COGS) × Days
    """
    kpi_service = KPIService(db)
    result = kpi_service.calculate_dio(station_id, days)

    if result is None:
        raise HTTPException(
            status_code=404,
            detail="Nedovoljno podataka za DIO kalkulaciju"
        )

    return {
        "kpi_name": "DIO - Days Inventory Outstanding",
        "kpi_name_sr": "Dani Vezanih Zaliha",
        "station_id": station_id,
        **result,
        "unit": "dana",
        "formula": "DIO = (Prosječne Zalihe / COGS) × Dani"
    }


@router.get("/dso/{company_id}")
async def get_dso(
    company_id: str,
    days: int = Query(365, ge=30, le=730),
    db: Session = Depends(get_db)
):
    """
    Calculate DSO (Days Sales Outstanding)
    Formula: (Accounts Receivable / Revenue) × Days
    """
    kpi_service = KPIService(db)
    result = kpi_service.calculate_dso(company_id, days)

    if result is None:
        raise HTTPException(
            status_code=404,
            detail="Nedovoljno podataka za DSO kalkulaciju"
        )

    return {
        "kpi_name": "DSO - Days Sales Outstanding",
        "kpi_name_sr": "Dani Naplate Potraživanja",
        "company_id": company_id,
        **result,
        "unit": "dana",
        "formula": "DSO = (Potraživanja / Prihod) × Dani"
    }


@router.get("/dpo/{company_id}")
async def get_dpo(
    company_id: str,
    days: int = Query(365, ge=30, le=730),
    db: Session = Depends(get_db)
):
    """
    Calculate DPO (Days Payables Outstanding)
    Formula: (Accounts Payable / COGS) × Days
    """
    kpi_service = KPIService(db)
    result = kpi_service.calculate_dpo(company_id, days)

    if result is None:
        raise HTTPException(
            status_code=404,
            detail="Nedovoljno podataka za DPO kalkulaciju"
        )

    return {
        "kpi_name": "DPO - Days Payables Outstanding",
        "kpi_name_sr": "Dani Odgode Plaćanja",
        "company_id": company_id,
        **result,
        "unit": "dana",
        "formula": "DPO = (Obaveze / COGS) × Dani"
    }


@router.get("/ccc/{company_id}")
async def get_ccc(
    company_id: str,
    station_id: Optional[str] = None,
    days: int = Query(365, ge=30, le=730),
    db: Session = Depends(get_db)
):
    """
    Calculate CCC (Cash Conversion Cycle)
    Formula: CCC = DIO + DSO - DPO
    """
    kpi_service = KPIService(db)
    result = kpi_service.calculate_ccc(company_id, station_id, days)

    if result is None:
        raise HTTPException(
            status_code=404,
            detail="Nedovoljno podataka za CCC kalkulaciju"
        )

    return {
        "kpi_name": "CCC - Cash Conversion Cycle",
        "kpi_name_sr": "Ciklus Konverzije Gotovine",
        "company_id": company_id,
        "station_id": station_id,
        **result,
        "unit": "dana",
        "formula": "CCC = DIO + DSO - DPO"
    }


@router.get("/inventory-turnover/{station_id}")
async def get_inventory_turnover(
    station_id: str,
    days: int = Query(365, ge=30, le=730),
    db: Session = Depends(get_db)
):
    """
    Calculate Inventory Turnover
    Formula: COGS / Average Inventory
    """
    kpi_service = KPIService(db)
    result = kpi_service.calculate_inventory_turnover(station_id, days)

    if result is None:
        raise HTTPException(
            status_code=404,
            detail="Nedovoljno podataka za Inventory Turnover kalkulaciju"
        )

    return {
        "kpi_name": "Inventory Turnover",
        "kpi_name_sr": "Obrt Zaliha",
        "station_id": station_id,
        **result,
        "unit": "x godišnje",
        "formula": "Obrt = COGS / Prosječne Zalihe"
    }


@router.get("/sales-metrics/{station_id}")
async def get_sales_metrics(
    station_id: str,
    start_date: str = Query(..., description="Format: YYYY-MM-DD"),
    end_date: str = Query(..., description="Format: YYYY-MM-DD"),
    db: Session = Depends(get_db)
):
    """
    Get sales metrics for a period
    """
    try:
        start = datetime.strptime(start_date, "%Y-%m-%d")
        end = datetime.strptime(end_date, "%Y-%m-%d")
    except ValueError:
        raise HTTPException(
            status_code=400,
            detail="Invalid date format. Use YYYY-MM-DD"
        )

    kpi_service = KPIService(db)
    result = kpi_service.calculate_sales_metrics(station_id, start, end)

    return {
        "station_id": station_id,
        "period": {"start": start_date, "end": end_date},
        **result
    }


@router.get("/eoq/{station_id}/{product_id}")
async def get_eoq(
    station_id: str,
    product_id: str,
    ordering_cost: float = Query(50.0, ge=0),
    holding_cost_percent: float = Query(0.20, ge=0, le=1),
    db: Session = Depends(get_db)
):
    """
    Calculate EOQ (Economic Order Quantity)
    """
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
        "kpi_name": "EOQ - Economic Order Quantity",
        "kpi_name_sr": "Ekonomična Količina Narudžbe",
        "station_id": station_id,
        "product_id": product_id,
        **result
    }


@router.get("/safety-stock/{station_id}/{product_id}")
async def get_safety_stock(
    station_id: str,
    product_id: str,
    service_level: float = Query(0.95, ge=0.5, le=0.99),
    lead_time_days: int = Query(7, ge=1, le=90),
    db: Session = Depends(get_db)
):
    """
    Calculate Safety Stock
    """
    kpi_service = KPIService(db)
    result = kpi_service.calculate_safety_stock(
        station_id, product_id, service_level, lead_time_days
    )

    if result is None:
        raise HTTPException(
            status_code=404,
            detail="Nedovoljno podataka za Safety Stock kalkulaciju (min 30 dana)"
        )

    return {
        "kpi_name": "Safety Stock",
        "kpi_name_sr": "Sigurnosne Zalihe",
        "station_id": station_id,
        "product_id": product_id,
        **result
    }


@router.get("/reorder-point/{station_id}/{product_id}")
async def get_reorder_point(
    station_id: str,
    product_id: str,
    lead_time_days: int = Query(7, ge=1, le=90),
    service_level: float = Query(0.95, ge=0.5, le=0.99),
    db: Session = Depends(get_db)
):
    """
    Calculate Reorder Point
    """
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
        "kpi_name": "Reorder Point",
        "kpi_name_sr": "Tačka Ponovne Narudžbe",
        "station_id": station_id,
        "product_id": product_id,
        **result,
        "alert": {
            "should_order": result["should_order"],
            "message": "NARUČITE ODMAH!" if result["should_order"] else "Zalihe OK"
        }
    }
