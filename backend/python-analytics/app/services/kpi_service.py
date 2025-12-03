"""
KPI Service
Business logic for KPI calculations
"""

from sqlalchemy.orm import Session
from sqlalchemy import func, and_
from datetime import datetime, timedelta
from typing import Dict, Optional, List
from decimal import Decimal
import math

from app.models.models import (
    Sale, SaleItem, InventorySnapshot, InventoryItem,
    Station, Product, Invoice, StationProduct
)


class KPIService:
    def __init__(self, db: Session):
        self.db = db

    # ===========================
    # SALES METRICS
    # ===========================

    def calculate_sales_metrics(
        self,
        station_id: str,
        start_date: datetime,
        end_date: datetime
    ) -> Dict:
        """Calculate sales metrics for a period"""

        result = self.db.query(
            func.sum(Sale.ukupnoIznos).label('total_sales'),
            func.sum(Sale.ukupnoCOGS).label('total_cogs'),
            func.count(Sale.id).label('transaction_count')
        ).filter(
            Sale.stationId == station_id,
            Sale.datumVrijeme >= start_date,
            Sale.datumVrijeme <= end_date
        ).first()

        total_sales = float(result.total_sales or 0)
        total_cogs = float(result.total_cogs or 0)
        transaction_count = result.transaction_count or 0

        gross_margin = total_sales - total_cogs
        gross_margin_percent = (gross_margin / total_sales * 100) if total_sales > 0 else 0
        avg_transaction = total_sales / transaction_count if transaction_count > 0 else 0

        return {
            "total_sales": round(total_sales, 2),
            "total_cogs": round(total_cogs, 2),
            "gross_margin": round(gross_margin, 2),
            "gross_margin_percent": round(gross_margin_percent, 2),
            "transaction_count": transaction_count,
            "avg_transaction_value": round(avg_transaction, 2)
        }

    # ===========================
    # DIO - Days Inventory Outstanding
    # ===========================

    def calculate_dio(
        self,
        station_id: str,
        days: int = 365
    ) -> Optional[Dict]:
        """
        DIO = (Average Inventory / COGS) × Days
        """
        end_date = datetime.now()
        start_date = end_date - timedelta(days=days)

        # Get COGS for the period
        cogs_result = self.db.query(
            func.sum(Sale.ukupnoCOGS)
        ).filter(
            Sale.stationId == station_id,
            Sale.datumVrijeme >= start_date,
            Sale.datumVrijeme <= end_date
        ).scalar() or 0

        cogs = float(cogs_result)

        if cogs == 0:
            return None

        # Get average inventory value
        snapshots = self.db.query(InventorySnapshot).filter(
            InventorySnapshot.stationId == station_id,
            InventorySnapshot.datum >= start_date,
            InventorySnapshot.datum <= end_date
        ).all()

        if not snapshots:
            # Use latest snapshot if no snapshots in period
            latest = self.db.query(InventorySnapshot).filter(
                InventorySnapshot.stationId == station_id
            ).order_by(InventorySnapshot.datum.desc()).first()

            if not latest:
                return None

            snapshots = [latest]

        # Calculate average inventory
        total_inventory_value = 0
        for snapshot in snapshots:
            items = self.db.query(
                func.sum(InventoryItem.vrijednost)
            ).filter(
                InventoryItem.snapshotId == snapshot.id
            ).scalar() or 0
            total_inventory_value += float(items)

        avg_inventory = total_inventory_value / len(snapshots) if snapshots else 0

        # DIO calculation
        dio = (avg_inventory / cogs) * days if cogs > 0 else 0

        # Calculate previous period for trend
        prev_start = start_date - timedelta(days=days)
        prev_end = start_date

        prev_cogs = self.db.query(
            func.sum(Sale.ukupnoCOGS)
        ).filter(
            Sale.stationId == station_id,
            Sale.datumVrijeme >= prev_start,
            Sale.datumVrijeme <= prev_end
        ).scalar() or 0

        prev_dio = (avg_inventory / float(prev_cogs)) * days if prev_cogs and float(prev_cogs) > 0 else dio

        change = dio - prev_dio
        trend = "down" if change < 0 else "up" if change > 0 else "stable"

        return {
            "value": round(dio, 1),
            "avg_inventory": round(avg_inventory, 2),
            "cogs": round(cogs, 2),
            "period_days": days,
            "trend": trend,
            "change": round(change, 1)
        }

    # ===========================
    # DSO - Days Sales Outstanding
    # ===========================

    def calculate_dso(
        self,
        company_id: str,
        days: int = 365
    ) -> Optional[Dict]:
        """
        DSO = (Accounts Receivable / Total Credit Sales) × Days
        """
        end_date = datetime.now()
        start_date = end_date - timedelta(days=days)

        # Get total revenue (credit sales)
        revenue = self.db.query(
            func.sum(Invoice.iznos)
        ).filter(
            Invoice.companyId == company_id,
            Invoice.tip == "AR",
            Invoice.datumFakture >= start_date,
            Invoice.datumFakture <= end_date
        ).scalar() or 0

        revenue = float(revenue)

        if revenue == 0:
            # Fallback to sales data
            sales_revenue = self.db.query(
                func.sum(Sale.ukupnoIznos)
            ).join(Station).filter(
                Station.companyId == company_id,
                Sale.datumVrijeme >= start_date,
                Sale.datumVrijeme <= end_date
            ).scalar() or 0

            revenue = float(sales_revenue)

        if revenue == 0:
            return None

        # Get outstanding receivables
        receivables = self.db.query(
            func.sum(Invoice.iznos)
        ).filter(
            Invoice.companyId == company_id,
            Invoice.tip == "AR",
            Invoice.placeno == False
        ).scalar() or 0

        receivables = float(receivables)

        # DSO calculation
        dso = (receivables / revenue) * days if revenue > 0 else 0

        return {
            "value": round(dso, 1),
            "receivables": round(receivables, 2),
            "revenue": round(revenue, 2),
            "period_days": days,
            "trend": "stable",
            "change": 0
        }

    # ===========================
    # DPO - Days Payables Outstanding
    # ===========================

    def calculate_dpo(
        self,
        company_id: str,
        days: int = 365
    ) -> Optional[Dict]:
        """
        DPO = (Accounts Payable / COGS) × Days
        """
        end_date = datetime.now()
        start_date = end_date - timedelta(days=days)

        # Get COGS
        cogs = self.db.query(
            func.sum(Sale.ukupnoCOGS)
        ).join(Station).filter(
            Station.companyId == company_id,
            Sale.datumVrijeme >= start_date,
            Sale.datumVrijeme <= end_date
        ).scalar() or 0

        cogs = float(cogs)

        if cogs == 0:
            return None

        # Get outstanding payables
        payables = self.db.query(
            func.sum(Invoice.iznos)
        ).filter(
            Invoice.companyId == company_id,
            Invoice.tip == "AP",
            Invoice.placeno == False
        ).scalar() or 0

        payables = float(payables)

        # DPO calculation
        dpo = (payables / cogs) * days if cogs > 0 else 0

        return {
            "value": round(dpo, 1),
            "payables": round(payables, 2),
            "cogs": round(cogs, 2),
            "period_days": days,
            "trend": "stable",
            "change": 0
        }

    # ===========================
    # CCC - Cash Conversion Cycle
    # ===========================

    def calculate_ccc(
        self,
        company_id: str,
        station_id: Optional[str] = None,
        days: int = 365
    ) -> Optional[Dict]:
        """
        CCC = DIO + DSO - DPO
        """
        # Get DIO (station level or average across stations)
        if station_id:
            dio_result = self.calculate_dio(station_id, days)
        else:
            # Average DIO across all stations
            stations = self.db.query(Station).filter(
                Station.companyId == company_id,
                Station.aktivna == True
            ).all()

            dio_values = []
            for station in stations:
                dio = self.calculate_dio(station.id, days)
                if dio:
                    dio_values.append(dio["value"])

            dio_result = {
                "value": sum(dio_values) / len(dio_values) if dio_values else 0
            }

        dso_result = self.calculate_dso(company_id, days)
        dpo_result = self.calculate_dpo(company_id, days)

        dio = dio_result["value"] if dio_result else 0
        dso = dso_result["value"] if dso_result else 0
        dpo = dpo_result["value"] if dpo_result else 0

        ccc = dio + dso - dpo

        return {
            "value": round(ccc, 1),
            "dio": round(dio, 1),
            "dso": round(dso, 1),
            "dpo": round(dpo, 1),
            "trend": "stable",
            "change": 0,
            "breakdown": {
                "dio": dio_result,
                "dso": dso_result,
                "dpo": dpo_result
            }
        }

    # ===========================
    # Inventory Turnover
    # ===========================

    def calculate_inventory_turnover(
        self,
        station_id: str,
        days: int = 365
    ) -> Optional[Dict]:
        """
        Inventory Turnover = COGS / Average Inventory
        """
        dio_result = self.calculate_dio(station_id, days)

        if not dio_result or dio_result["avg_inventory"] == 0:
            return None

        turnover = dio_result["cogs"] / dio_result["avg_inventory"]

        return {
            "value": round(turnover, 2),
            "cogs": dio_result["cogs"],
            "avg_inventory": dio_result["avg_inventory"],
            "trend": "stable",
            "change": 0
        }

    # ===========================
    # EOQ - Economic Order Quantity
    # ===========================

    def calculate_eoq(
        self,
        station_id: str,
        product_id: str,
        ordering_cost: float = 50.0,
        holding_cost_percent: float = 0.20
    ) -> Optional[Dict]:
        """
        EOQ = sqrt((2 × D × S) / H)
        D = Annual demand
        S = Ordering cost
        H = Holding cost per unit
        """
        one_year_ago = datetime.now() - timedelta(days=365)

        # Annual demand
        annual_demand = self.db.query(
            func.sum(SaleItem.kolicina)
        ).join(Sale).filter(
            Sale.stationId == station_id,
            Sale.datumVrijeme >= one_year_ago,
            SaleItem.productId == product_id
        ).scalar() or 0

        annual_demand = float(annual_demand)

        if annual_demand == 0:
            return None

        # Get unit cost
        station_product = self.db.query(StationProduct).filter(
            StationProduct.stationId == station_id,
            StationProduct.productId == product_id
        ).first()

        if not station_product:
            return None

        unit_cost = float(station_product.nabavnaCijena)
        holding_cost_per_unit = unit_cost * holding_cost_percent

        # EOQ formula
        eoq = math.sqrt((2 * annual_demand * ordering_cost) / holding_cost_per_unit)
        orders_per_year = annual_demand / eoq if eoq > 0 else 0
        total_cost = (annual_demand / eoq * ordering_cost) + (eoq / 2 * holding_cost_per_unit)

        return {
            "eoq": round(eoq, 2),
            "annual_demand": round(annual_demand, 2),
            "unit_cost": unit_cost,
            "ordering_cost": ordering_cost,
            "holding_cost_percent": holding_cost_percent * 100,
            "orders_per_year": round(orders_per_year, 2),
            "total_annual_cost": round(total_cost, 2)
        }

    # ===========================
    # Safety Stock
    # ===========================

    def calculate_safety_stock(
        self,
        station_id: str,
        product_id: str,
        service_level: float = 0.95,
        lead_time_days: int = 7
    ) -> Optional[Dict]:
        """
        Safety Stock = Z × σD × √LT
        Z = Z-score for service level
        σD = Standard deviation of daily demand
        LT = Lead time in days
        """
        ninety_days_ago = datetime.now() - timedelta(days=90)

        # Daily sales
        daily_sales = self.db.query(
            func.date(Sale.datumVrijeme).label('date'),
            func.sum(SaleItem.kolicina).label('quantity')
        ).join(SaleItem).filter(
            Sale.stationId == station_id,
            Sale.datumVrijeme >= ninety_days_ago,
            SaleItem.productId == product_id
        ).group_by(
            func.date(Sale.datumVrijeme)
        ).all()

        if len(daily_sales) < 30:
            return None

        quantities = [float(day.quantity) for day in daily_sales]
        avg_daily_demand = sum(quantities) / len(quantities)
        std_dev = math.sqrt(sum((x - avg_daily_demand) ** 2 for x in quantities) / len(quantities))

        # Z-score lookup (approximate)
        z_scores = {0.90: 1.28, 0.95: 1.65, 0.99: 2.33}
        z_score = z_scores.get(service_level, 1.65)

        safety_stock = z_score * std_dev * math.sqrt(lead_time_days)

        return {
            "safety_stock": round(safety_stock, 2),
            "avg_daily_demand": round(avg_daily_demand, 2),
            "std_deviation": round(std_dev, 2),
            "service_level": service_level * 100,
            "lead_time_days": lead_time_days
        }

    # ===========================
    # Reorder Point
    # ===========================

    def calculate_reorder_point(
        self,
        station_id: str,
        product_id: str,
        lead_time_days: int = 7,
        service_level: float = 0.95
    ) -> Optional[Dict]:
        """
        ROP = (Avg Daily Demand × Lead Time) + Safety Stock
        """
        safety_stock_data = self.calculate_safety_stock(
            station_id, product_id, service_level, lead_time_days
        )

        if not safety_stock_data:
            return None

        avg_daily_demand = safety_stock_data["avg_daily_demand"]
        safety_stock = safety_stock_data["safety_stock"]

        reorder_point = (avg_daily_demand * lead_time_days) + safety_stock

        # Get current stock
        latest_snapshot = self.db.query(InventorySnapshot).filter(
            InventorySnapshot.stationId == station_id
        ).order_by(InventorySnapshot.datum.desc()).first()

        current_stock = 0
        if latest_snapshot:
            item = self.db.query(InventoryItem).filter(
                InventoryItem.snapshotId == latest_snapshot.id,
                InventoryItem.productId == product_id
            ).first()
            if item:
                current_stock = float(item.kolicina)

        should_order = current_stock <= reorder_point

        return {
            "reorder_point": round(reorder_point, 2),
            "avg_daily_demand": round(avg_daily_demand, 2),
            "lead_time_days": lead_time_days,
            "safety_stock": round(safety_stock, 2),
            "current_stock": current_stock,
            "should_order": should_order
        }
