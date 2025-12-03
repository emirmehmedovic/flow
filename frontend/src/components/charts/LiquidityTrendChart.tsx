'use client'

import { useEffect, useRef } from 'react'
import * as echarts from 'echarts'

interface LiquidityData {
  month: string
  dio: number
  dso: number
  dpo: number
  ccc: number
}

interface Props {
  data: LiquidityData[]
  height?: number
}

export default function LiquidityTrendChart({ data, height = 350 }: Props) {
  const chartRef = useRef<HTMLDivElement>(null)
  const chartInstance = useRef<echarts.ECharts | null>(null)

  useEffect(() => {
    if (!chartRef.current) return

    // Initialize chart
    chartInstance.current = echarts.init(chartRef.current)

    const option: echarts.EChartsOption = {
      tooltip: {
        trigger: 'axis',
        backgroundColor: 'rgba(255, 255, 255, 0.95)',
        borderColor: '#e2e8f0',
        borderWidth: 1,
        textStyle: {
          color: '#334155',
        },
        formatter: (params: unknown) => {
          const items = params as Array<{ seriesName: string; value: number; color: string }>
          let html = `<div class="font-medium mb-2">${(params as Array<{ axisValue: string }>)[0].axisValue}</div>`
          items.forEach((item) => {
            html += `<div class="flex items-center gap-2 text-sm">
              <span style="background:${item.color}" class="w-3 h-3 rounded-full"></span>
              <span>${item.seriesName}: <strong>${item.value} dana</strong></span>
            </div>`
          })
          return html
        },
      },
      legend: {
        data: ['CCC', 'DIO', 'DSO', 'DPO'],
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
        boundaryGap: false,
        data: data.map((d) => d.month),
        axisLine: {
          lineStyle: {
            color: '#e2e8f0',
          },
        },
        axisLabel: {
          color: '#64748b',
        },
      },
      yAxis: {
        type: 'value',
        name: 'Dana',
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
        },
      },
      series: [
        {
          name: 'CCC',
          type: 'line',
          data: data.map((d) => d.ccc),
          smooth: true,
          lineStyle: {
            width: 3,
            color: '#3b82f6',
          },
          itemStyle: {
            color: '#3b82f6',
          },
          areaStyle: {
            color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
              { offset: 0, color: 'rgba(59, 130, 246, 0.3)' },
              { offset: 1, color: 'rgba(59, 130, 246, 0.05)' },
            ]),
          },
        },
        {
          name: 'DIO',
          type: 'line',
          data: data.map((d) => d.dio),
          smooth: true,
          lineStyle: {
            width: 2,
            color: '#8b5cf6',
          },
          itemStyle: {
            color: '#8b5cf6',
          },
        },
        {
          name: 'DSO',
          type: 'line',
          data: data.map((d) => d.dso),
          smooth: true,
          lineStyle: {
            width: 2,
            color: '#10b981',
          },
          itemStyle: {
            color: '#10b981',
          },
        },
        {
          name: 'DPO',
          type: 'line',
          data: data.map((d) => d.dpo),
          smooth: true,
          lineStyle: {
            width: 2,
            color: '#f59e0b',
          },
          itemStyle: {
            color: '#f59e0b',
          },
        },
      ],
    }

    chartInstance.current.setOption(option)

    // Resize handler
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
