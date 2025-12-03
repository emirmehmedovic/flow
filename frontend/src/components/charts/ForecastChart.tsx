'use client'

import { useEffect, useRef } from 'react'
import * as echarts from 'echarts'

interface ForecastData {
  date: string
  predicted: number
  lower: number
  upper: number
}

interface Props {
  data: ForecastData[]
  title?: string
  height?: number
}

export default function ForecastChart({ data, title = 'Predikcija Potražnje', height = 400 }: Props) {
  const chartRef = useRef<HTMLDivElement>(null)
  const chartInstance = useRef<echarts.ECharts | null>(null)

  useEffect(() => {
    if (!chartRef.current || data.length === 0) return

    chartInstance.current = echarts.init(chartRef.current)

    const dates = data.map((d) => d.date)
    const predicted = data.map((d) => d.predicted)
    const lower = data.map((d) => d.lower)
    const upper = data.map((d) => d.upper)

    // Calculate confidence band
    const confidenceBand = data.map((d) => [d.lower, d.upper])

    const option: echarts.EChartsOption = {
      title: {
        text: title,
        left: 'center',
        textStyle: {
          fontSize: 16,
          fontWeight: 600,
          color: '#1e293b',
        },
      },
      tooltip: {
        trigger: 'axis',
        backgroundColor: 'rgba(255, 255, 255, 0.95)',
        borderColor: '#e2e8f0',
        borderWidth: 1,
        textStyle: {
          color: '#334155',
        },
        formatter: (params: unknown) => {
          const items = params as Array<{ axisValue: string; seriesName: string; value: number; color: string }>
          const date = items[0].axisValue
          let html = `<div class="font-medium mb-2">${date}</div>`
          
          const pred = items.find(i => i.seriesName === 'Predikcija')
          if (pred) {
            html += `<div class="text-sm">Predikcija: <strong>${pred.value.toFixed(0)} L</strong></div>`
          }
          
          const lowerItem = items.find(i => i.seriesName === 'Donja granica')
          const upperItem = items.find(i => i.seriesName === 'Gornja granica')
          if (lowerItem && upperItem) {
            html += `<div class="text-xs text-slate-500">Interval: ${lowerItem.value.toFixed(0)} - ${upperItem.value.toFixed(0)} L</div>`
          }
          
          return html
        },
      },
      legend: {
        data: ['Predikcija', 'Interval pouzdanosti'],
        bottom: 0,
        textStyle: {
          color: '#64748b',
        },
      },
      grid: {
        left: '3%',
        right: '4%',
        bottom: '15%',
        top: '15%',
        containLabel: true,
      },
      xAxis: {
        type: 'category',
        boundaryGap: false,
        data: dates,
        axisLine: {
          lineStyle: {
            color: '#e2e8f0',
          },
        },
        axisLabel: {
          color: '#64748b',
          rotate: 45,
          fontSize: 10,
        },
      },
      yAxis: {
        type: 'value',
        name: 'Litara',
        nameTextStyle: {
          color: '#64748b',
        },
        axisLine: {
          show: false,
        },
        axisTick: {
          show: false,
        },
        splitLine: {
          lineStyle: {
            color: '#f1f5f9',
          },
        },
        axisLabel: {
          color: '#64748b',
          formatter: (value: number) => `${(value / 1000).toFixed(1)}K`,
        },
      },
      series: [
        {
          name: 'Gornja granica',
          type: 'line',
          data: upper,
          lineStyle: {
            opacity: 0,
          },
          stack: 'confidence',
          symbol: 'none',
          areaStyle: {
            color: 'transparent',
          },
        },
        {
          name: 'Interval pouzdanosti',
          type: 'line',
          data: data.map((d) => d.upper - d.lower),
          lineStyle: {
            opacity: 0,
          },
          stack: 'confidence',
          symbol: 'none',
          areaStyle: {
            color: 'rgba(59, 130, 246, 0.15)',
          },
        },
        {
          name: 'Donja granica',
          type: 'line',
          data: lower,
          lineStyle: {
            opacity: 0,
          },
          symbol: 'none',
        },
        {
          name: 'Predikcija',
          type: 'line',
          data: predicted,
          smooth: true,
          lineStyle: {
            width: 3,
            color: '#3b82f6',
          },
          itemStyle: {
            color: '#3b82f6',
          },
          symbol: 'circle',
          symbolSize: 6,
          showSymbol: false,
        },
      ],
    }

    chartInstance.current.setOption(option)

    const handleResize = () => {
      chartInstance.current?.resize()
    }
    window.addEventListener('resize', handleResize)

    return () => {
      window.removeEventListener('resize', handleResize)
      chartInstance.current?.dispose()
    }
  }, [data, title])

  return <div ref={chartRef} style={{ width: '100%', height }} />
}
