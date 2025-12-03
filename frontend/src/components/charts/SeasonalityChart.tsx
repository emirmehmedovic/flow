'use client'

import { useEffect, useRef } from 'react'
import * as echarts from 'echarts'

interface WeeklyData {
  day: string
  avg_sales: number
}

interface MonthlyData {
  month: string
  avg_sales: number
}

interface Props {
  weeklyData: WeeklyData[]
  monthlyData: MonthlyData[]
  height?: number
}

export default function SeasonalityChart({ weeklyData, monthlyData, height = 300 }: Props) {
  const weeklyChartRef = useRef<HTMLDivElement>(null)
  const monthlyChartRef = useRef<HTMLDivElement>(null)
  const weeklyInstance = useRef<echarts.ECharts | null>(null)
  const monthlyInstance = useRef<echarts.ECharts | null>(null)

  useEffect(() => {
    // Weekly Chart
    if (weeklyChartRef.current && weeklyData.length > 0) {
      weeklyInstance.current = echarts.init(weeklyChartRef.current)

      const weeklyOption: echarts.EChartsOption = {
        title: {
          text: 'Sedmični Pattern',
          left: 'center',
          textStyle: {
            fontSize: 14,
            fontWeight: 600,
            color: '#1e293b',
          },
        },
        tooltip: {
          trigger: 'axis',
          formatter: (params: unknown) => {
            const item = (params as Array<{ name: string; value: number }>)[0]
            return `${item.name}: <strong>${item.value.toFixed(0)} L</strong>`
          },
        },
        grid: {
          left: '3%',
          right: '4%',
          bottom: '10%',
          top: '20%',
          containLabel: true,
        },
        xAxis: {
          type: 'category',
          data: weeklyData.map((d) => d.day),
          axisLine: {
            lineStyle: { color: '#e2e8f0' },
          },
          axisLabel: { color: '#64748b' },
        },
        yAxis: {
          type: 'value',
          axisLine: { show: false },
          axisTick: { show: false },
          splitLine: {
            lineStyle: { color: '#f1f5f9' },
          },
          axisLabel: {
            color: '#64748b',
            formatter: (value: number) => `${(value / 1000).toFixed(1)}K`,
          },
        },
        series: [
          {
            type: 'bar',
            data: weeklyData.map((d) => ({
              value: d.avg_sales,
              itemStyle: {
                color: d.day === 'Sub' || d.day === 'Ned' ? '#10b981' : '#3b82f6',
                borderRadius: [4, 4, 0, 0],
              },
            })),
            barWidth: '60%',
          },
        ],
      }

      weeklyInstance.current.setOption(weeklyOption)
    }

    // Monthly Chart
    if (monthlyChartRef.current && monthlyData.length > 0) {
      monthlyInstance.current = echarts.init(monthlyChartRef.current)

      const monthlyOption: echarts.EChartsOption = {
        title: {
          text: 'Mjesečni Pattern',
          left: 'center',
          textStyle: {
            fontSize: 14,
            fontWeight: 600,
            color: '#1e293b',
          },
        },
        tooltip: {
          trigger: 'axis',
          formatter: (params: unknown) => {
            const item = (params as Array<{ name: string; value: number }>)[0]
            return `${item.name}: <strong>${item.value.toFixed(0)} L</strong>`
          },
        },
        grid: {
          left: '3%',
          right: '4%',
          bottom: '10%',
          top: '20%',
          containLabel: true,
        },
        xAxis: {
          type: 'category',
          data: monthlyData.map((d) => d.month),
          axisLine: {
            lineStyle: { color: '#e2e8f0' },
          },
          axisLabel: { color: '#64748b', fontSize: 10 },
        },
        yAxis: {
          type: 'value',
          axisLine: { show: false },
          axisTick: { show: false },
          splitLine: {
            lineStyle: { color: '#f1f5f9' },
          },
          axisLabel: {
            color: '#64748b',
            formatter: (value: number) => `${(value / 1000).toFixed(1)}K`,
          },
        },
        series: [
          {
            type: 'line',
            data: monthlyData.map((d) => d.avg_sales),
            smooth: true,
            lineStyle: {
              width: 3,
              color: '#8b5cf6',
            },
            itemStyle: {
              color: '#8b5cf6',
            },
            areaStyle: {
              color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
                { offset: 0, color: 'rgba(139, 92, 246, 0.3)' },
                { offset: 1, color: 'rgba(139, 92, 246, 0.05)' },
              ]),
            },
            symbol: 'circle',
            symbolSize: 8,
          },
        ],
      }

      monthlyInstance.current.setOption(monthlyOption)
    }

    const handleResize = () => {
      weeklyInstance.current?.resize()
      monthlyInstance.current?.resize()
    }
    window.addEventListener('resize', handleResize)

    return () => {
      window.removeEventListener('resize', handleResize)
      weeklyInstance.current?.dispose()
      monthlyInstance.current?.dispose()
    }
  }, [weeklyData, monthlyData])

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
      <div ref={weeklyChartRef} style={{ width: '100%', height }} />
      <div ref={monthlyChartRef} style={{ width: '100%', height }} />
    </div>
  )
}
