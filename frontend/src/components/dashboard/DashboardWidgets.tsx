'use client'

import {
  LiveSalesWidget,
  WeatherWidget,
  AlertsWidget,
  TopProductsWidget,
} from '@/components/widgets'

export default function DashboardWidgets() {
  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
      {/* Left Column */}
      <div className="space-y-6">
        <LiveSalesWidget />
        <AlertsWidget />
      </div>

      {/* Right Column */}
      <div className="space-y-6">
        <TopProductsWidget />
        <WeatherWidget />
      </div>
    </div>
  )
}
