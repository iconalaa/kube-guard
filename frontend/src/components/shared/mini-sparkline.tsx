'use client'

import { ResponsiveContainer, LineChart, Line } from 'recharts'
import { SparklineDataPoint } from '@/types'

interface MiniSparklineProps {
  data: SparklineDataPoint[]
  color?: string
  height?: number
}

export function MiniSparkline({ data, color = '#06b6d4', height = 32 }: MiniSparklineProps) {
  return (
    <ResponsiveContainer width="100%" height={height}>
      <LineChart data={data} margin={{ top: 2, right: 2, bottom: 2, left: 2 }}>
        <Line
          type="monotone"
          dataKey="value"
          stroke={color}
          strokeWidth={1.5}
          dot={false}
          isAnimationActive={false}
        />
      </LineChart>
    </ResponsiveContainer>
  )
}
