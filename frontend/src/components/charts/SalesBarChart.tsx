'use client'

import { useEffect, useRef } from 'react'
import * as echarts from 'echarts'

interface SalesData {
  label: string
  sales: number
  cogs: number
  margin: number
}

interface Props {
  data: SalesData[]
  height?: number
}

export default function SalesBarChart({ data, height = 300 }: Props) {
  const chartRef = useRef<HTMLDivElement>(null)
  const chartInstance = useRef<echarts.ECharts | null>(null)

  useEffect(() => {
    if (!chartRef.current) return

    chartInstance.current = echarts.init(chartRef.current)

    const option: echarts.EChartsOption = {
      tooltip: {
        trigger: 'axis',
        axisPointer: {
          type: 'shadow',
        },
        backgroundColor: 'rgba(255, 255, 255, 0.95)',
        borderColor: '#e2e8f0',
        borderWidth: 1,
        textStyle: {
          color: '#334155',
        },
        formatter: (params: unknown) => {
          const items = params as Array<{ seriesName: string; value: number; color: string }>
          const label = (params as Array<{ axisValue: string }>)[0].axisValue
          let html = `<div class="font-medium mb-2">${label}</div>`
          items.forEach((item) => {
            const formatted = item.seriesName === 'Marža %' 
              ? `${item.value.toFixed(1)}%`
              : `${(item.value / 1000).toFixed(1)}K KM`
            html += `<div class="flex items-center gap-2 text-sm">
              <span style="background:${item.color}" class="w-3 h-3 rounded-full"></span>
              <span>${item.seriesName}: <strong>${formatted}</strong></span>
            </div>`
          })
          return html
        },
      },
      legend: {
        data: ['Prodaja', 'COGS', 'Marža %'],
        bottom: 0,
        textStyle: {
          color: '#64748b',
        },
      },
      grid: {
        left: '3%',
        right: '4%',
        bottom: '15%',
        top: '10%',
        containLabel: true,
      },
      xAxis: {
        type: 'category',
        data: data.map((d) => d.label),
        axisLine: {
          lineStyle: {
            color: '#e2e8f0',
          },
        },
        axisLabel: {
          color: '#64748b',
        },
      },
      yAxis: [
        {
          type: 'value',
          name: 'KM',
          position: 'left',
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
            formatter: (value: number) => `${(value / 1000).toFixed(0)}K`,
          },
        },
        {
          type: 'value',
          name: '%',
          position: 'right',
          min: 0,
          max: 50,
          axisLine: {
            show: false,
          },
          axisTick: {
            show: false,
          },
          splitLine: {
            show: false,
          },
          axisLabel: {
            color: '#64748b',
            formatter: '{value}%',
          },
        },
      ],
      series: [
        {
          name: 'Prodaja',
          type: 'bar',
          data: data.map((d) => d.sales),
          itemStyle: {
            color: '#3b82f6',
            borderRadius: [4, 4, 0, 0],
          },
          barWidth: '25%',
        },
        {
          name: 'COGS',
          type: 'bar',
          data: data.map((d) => d.cogs),
          itemStyle: {
            color: '#94a3b8',
            borderRadius: [4, 4, 0, 0],
          },
          barWidth: '25%',
        },
        {
          name: 'Marža %',
          type: 'line',
          yAxisIndex: 1,
          data: data.map((d) => d.margin),
          smooth: true,
          lineStyle: {
            width: 3,
            color: '#10b981',
          },
          itemStyle: {
            color: '#10b981',
          },
          symbol: 'circle',
          symbolSize: 8,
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
  }, [data])

  return <div ref={chartRef} style={{ width: '100%', height }} />
}
