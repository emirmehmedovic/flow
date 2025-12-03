'use client'

import { useEffect, useRef } from 'react'
import * as echarts from 'echarts'

interface Props {
  value: number
  title: string
  min?: number
  max?: number
  thresholds?: { good: number; warning: number }
  unit?: string
  height?: number
  invertColors?: boolean // For DPO where higher is better
}

export default function KPIGaugeChart({
  value,
  title,
  min = 0,
  max = 100,
  thresholds = { good: 30, warning: 60 },
  unit = 'dana',
  height = 200,
  invertColors = false,
}: Props) {
  const chartRef = useRef<HTMLDivElement>(null)
  const chartInstance = useRef<echarts.ECharts | null>(null)

  useEffect(() => {
    if (!chartRef.current) return

    chartInstance.current = echarts.init(chartRef.current)

    // Determine color based on value and thresholds
    let color: string
    if (invertColors) {
      // Higher is better (DPO)
      if (value >= thresholds.warning) color = '#10b981' // green
      else if (value >= thresholds.good) color = '#f59e0b' // yellow
      else color = '#ef4444' // red
    } else {
      // Lower is better (DIO, DSO, CCC)
      if (value <= thresholds.good) color = '#10b981' // green
      else if (value <= thresholds.warning) color = '#f59e0b' // yellow
      else color = '#ef4444' // red
    }

    const option: echarts.EChartsOption = {
      series: [
        {
          type: 'gauge',
          startAngle: 180,
          endAngle: 0,
          min,
          max,
          splitNumber: 4,
          radius: '100%',
          center: ['50%', '75%'],
          axisLine: {
            lineStyle: {
              width: 20,
              color: [
                [thresholds.good / max, invertColors ? '#fecaca' : '#bbf7d0'],
                [thresholds.warning / max, '#fef08a'],
                [1, invertColors ? '#bbf7d0' : '#fecaca'],
              ],
            },
          },
          pointer: {
            icon: 'path://M12.8,0.7l12,40.1H0.7L12.8,0.7z',
            length: '60%',
            width: 10,
            offsetCenter: [0, '-10%'],
            itemStyle: {
              color,
            },
          },
          axisTick: {
            show: false,
          },
          splitLine: {
            show: false,
          },
          axisLabel: {
            show: false,
          },
          title: {
            offsetCenter: [0, '20%'],
            fontSize: 12,
            color: '#64748b',
          },
          detail: {
            fontSize: 28,
            fontWeight: 'bold',
            offsetCenter: [0, '-20%'],
            valueAnimation: true,
            formatter: `{value}`,
            color,
          },
          data: [
            {
              value,
              name: title,
            },
          ],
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
  }, [value, title, min, max, thresholds, invertColors])

  return (
    <div>
      <div ref={chartRef} style={{ width: '100%', height }} />
      <p className="text-center text-sm text-slate-500 -mt-4">{unit}</p>
    </div>
  )
}
