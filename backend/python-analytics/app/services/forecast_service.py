"""
Forecast Service
Time series forecasting using Prophet
"""

from prophet import Prophet
import pandas as pd
import numpy as np
from datetime import datetime, timedelta
from typing import Dict, List, Optional
from sqlalchemy.orm import Session
from sqlalchemy import func

from app.models.models import Sale, SaleItem, Station, Product


class ForecastService:
    def __init__(self, db: Session):
        self.db = db

    def get_sales_history(
        self,
        station_id: str,
        product_id: Optional[str] = None,
        days: int = 365
    ) -> pd.DataFrame:
        """Get historical sales data for forecasting"""
        end_date = datetime.now()
        start_date = end_date - timedelta(days=days)

        query = self.db.query(
            func.date(Sale.datumVrijeme).label('ds'),
            func.sum(SaleItem.kolicina).label('y')
        ).join(SaleItem).filter(
            Sale.stationId == station_id,
            Sale.datumVrijeme >= start_date,
            Sale.datumVrijeme <= end_date
        )

        if product_id:
            query = query.filter(SaleItem.productId == product_id)

        query = query.group_by(func.date(Sale.datumVrijeme)).order_by('ds')

        results = query.all()

        if not results:
            return pd.DataFrame(columns=['ds', 'y'])

        df = pd.DataFrame(results, columns=['ds', 'y'])
        df['ds'] = pd.to_datetime(df['ds'])
        df['y'] = df['y'].astype(float)

        return df

    def forecast_demand(
        self,
        station_id: str,
        product_id: Optional[str] = None,
        periods: int = 30,
        history_days: int = 365
    ) -> Dict:
        """
        Forecast demand using Prophet
        Returns predictions for next N periods (days)
        """
        # Get historical data
        df = self.get_sales_history(station_id, product_id, history_days)

        if len(df) < 30:
            # Not enough data, return simple average-based forecast
            return self._simple_forecast(df, periods)

        try:
            # Initialize Prophet
            model = Prophet(
                yearly_seasonality=True,
                weekly_seasonality=True,
                daily_seasonality=False,
                changepoint_prior_scale=0.05,
                seasonality_prior_scale=10,
            )

            # Add custom seasonality for fuel stations (weekday patterns)
            model.add_seasonality(
                name='monthly',
                period=30.5,
                fourier_order=5
            )

            # Fit model
            model.fit(df)

            # Make future dataframe
            future = model.make_future_dataframe(periods=periods)

            # Predict
            forecast = model.predict(future)

            # Get only future predictions
            future_forecast = forecast[forecast['ds'] > df['ds'].max()]

            # Calculate metrics
            total_predicted = future_forecast['yhat'].sum()
            avg_daily = future_forecast['yhat'].mean()
            peak_day = future_forecast.loc[future_forecast['yhat'].idxmax()]
            low_day = future_forecast.loc[future_forecast['yhat'].idxmin()]

            # Trend analysis
            trend_start = future_forecast['trend'].iloc[0]
            trend_end = future_forecast['trend'].iloc[-1]
            trend_change = ((trend_end - trend_start) / trend_start) * 100 if trend_start != 0 else 0

            return {
                "success": True,
                "station_id": station_id,
                "product_id": product_id,
                "periods": periods,
                "history_days": history_days,
                "data_points": len(df),
                "forecast": [
                    {
                        "date": row['ds'].strftime('%Y-%m-%d'),
                        "predicted": round(row['yhat'], 2),
                        "lower": round(row['yhat_lower'], 2),
                        "upper": round(row['yhat_upper'], 2),
                    }
                    for _, row in future_forecast.iterrows()
                ],
                "summary": {
                    "total_predicted": round(total_predicted, 2),
                    "avg_daily": round(avg_daily, 2),
                    "peak_day": {
                        "date": peak_day['ds'].strftime('%Y-%m-%d'),
                        "value": round(peak_day['yhat'], 2)
                    },
                    "low_day": {
                        "date": low_day['ds'].strftime('%Y-%m-%d'),
                        "value": round(low_day['yhat'], 2)
                    },
                    "trend_change_percent": round(trend_change, 2),
                    "trend_direction": "up" if trend_change > 0 else "down" if trend_change < 0 else "stable"
                },
                "components": {
                    "has_weekly_seasonality": True,
                    "has_yearly_seasonality": True,
                    "has_trend": True
                }
            }

        except Exception as e:
            return {
                "success": False,
                "error": str(e),
                "fallback": self._simple_forecast(df, periods)
            }

    def _simple_forecast(self, df: pd.DataFrame, periods: int) -> Dict:
        """Simple average-based forecast when not enough data for Prophet"""
        if len(df) == 0:
            avg = 0
        else:
            avg = df['y'].mean()

        future_dates = pd.date_range(
            start=datetime.now() + timedelta(days=1),
            periods=periods
        )

        return {
            "success": True,
            "method": "simple_average",
            "periods": periods,
            "data_points": len(df),
            "forecast": [
                {
                    "date": date.strftime('%Y-%m-%d'),
                    "predicted": round(avg, 2),
                    "lower": round(avg * 0.8, 2),
                    "upper": round(avg * 1.2, 2),
                }
                for date in future_dates
            ],
            "summary": {
                "total_predicted": round(avg * periods, 2),
                "avg_daily": round(avg, 2),
                "trend_direction": "stable"
            }
        }

    def forecast_inventory_needs(
        self,
        station_id: str,
        product_id: str,
        lead_time_days: int = 7,
        safety_stock_days: int = 3
    ) -> Dict:
        """
        Forecast inventory needs based on demand prediction
        """
        # Get demand forecast
        forecast = self.forecast_demand(
            station_id,
            product_id,
            periods=lead_time_days + safety_stock_days + 14
        )

        if not forecast.get("success"):
            return forecast

        # Calculate needs
        forecast_data = forecast.get("forecast", [])
        lead_time_demand = sum(
            f["predicted"] for f in forecast_data[:lead_time_days]
        )
        safety_stock = sum(
            f["predicted"] for f in forecast_data[:safety_stock_days]
        )

        total_need = lead_time_demand + safety_stock

        # Get current stock (mock for now)
        current_stock = 10000  # This should come from inventory

        reorder_needed = current_stock < total_need

        return {
            "success": True,
            "station_id": station_id,
            "product_id": product_id,
            "lead_time_days": lead_time_days,
            "safety_stock_days": safety_stock_days,
            "lead_time_demand": round(lead_time_demand, 2),
            "safety_stock": round(safety_stock, 2),
            "total_need": round(total_need, 2),
            "current_stock": current_stock,
            "reorder_needed": reorder_needed,
            "recommended_order_qty": round(max(0, total_need - current_stock + safety_stock), 2),
            "days_until_stockout": round(current_stock / forecast["summary"]["avg_daily"], 1) if forecast["summary"]["avg_daily"] > 0 else 999
        }

    def get_seasonality_analysis(
        self,
        station_id: str,
        product_id: Optional[str] = None
    ) -> Dict:
        """Analyze seasonality patterns in sales data"""
        df = self.get_sales_history(station_id, product_id, days=365)

        if len(df) < 30:
            return {"success": False, "error": "Nedovoljno podataka za analizu"}

        # Add day of week
        df['day_of_week'] = df['ds'].dt.dayofweek
        df['month'] = df['ds'].dt.month
        df['week_of_year'] = df['ds'].dt.isocalendar().week

        # Weekly pattern
        weekly = df.groupby('day_of_week')['y'].mean().to_dict()
        day_names = ['Pon', 'Uto', 'Sri', 'Čet', 'Pet', 'Sub', 'Ned']
        weekly_pattern = [
            {"day": day_names[i], "avg_sales": round(weekly.get(i, 0), 2)}
            for i in range(7)
        ]

        # Monthly pattern
        monthly = df.groupby('month')['y'].mean().to_dict()
        month_names = ['Jan', 'Feb', 'Mar', 'Apr', 'Maj', 'Jun', 'Jul', 'Aug', 'Sep', 'Okt', 'Nov', 'Dec']
        monthly_pattern = [
            {"month": month_names[i], "avg_sales": round(monthly.get(i + 1, 0), 2)}
            for i in range(12)
        ]

        # Find peaks
        peak_day = max(weekly_pattern, key=lambda x: x['avg_sales'])
        low_day = min(weekly_pattern, key=lambda x: x['avg_sales'])
        peak_month = max(monthly_pattern, key=lambda x: x['avg_sales'])
        low_month = min(monthly_pattern, key=lambda x: x['avg_sales'])

        return {
            "success": True,
            "station_id": station_id,
            "product_id": product_id,
            "weekly_pattern": weekly_pattern,
            "monthly_pattern": monthly_pattern,
            "insights": {
                "peak_day": peak_day,
                "low_day": low_day,
                "peak_month": peak_month,
                "low_month": low_month,
                "weekend_vs_weekday": {
                    "weekday_avg": round(sum(weekly.get(i, 0) for i in range(5)) / 5, 2),
                    "weekend_avg": round(sum(weekly.get(i, 0) for i in range(5, 7)) / 2, 2)
                }
            }
        }
