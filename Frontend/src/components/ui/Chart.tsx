import * as React from 'react'
import { ResponsiveContainer } from 'recharts'

export type ChartConfig = {
  [k in string]: {
    label?: React.ReactNode
    icon?: React.ComponentType
    color?: string
  }
}

interface ChartContainerProps extends React.HTMLAttributes<HTMLDivElement> {
  config?: ChartConfig
  children: React.ReactElement
  height?: number | string
}

export const ChartContainer = React.forwardRef<HTMLDivElement, ChartContainerProps>(
  ({ className = '', children, height = 280, ...props }, ref) => {
    return (
      <div
        ref={ref}
        className={`w-full ${className}`}
        style={{ height }}
        {...props}
      >
        <ResponsiveContainer width="100%" height="100%">
          {children}
        </ResponsiveContainer>
      </div>
    )
  },
)
ChartContainer.displayName = 'ChartContainer'

interface ChartTooltipContentProps {
  active?: boolean
  payload?: Array<{
    name?: string
    value?: number | string
    color?: string
    fill?: string
    dataKey?: string
  }>
  label?: string
  formatter?: (value: number | string | unknown) => React.ReactNode
}

export function ChartTooltipContent({
  active,
  payload,
  label,
  formatter,
}: ChartTooltipContentProps) {
  if (!active || !payload || !payload.length) {
    return null
  }

  return (
    <div className="rounded-lg border border-slate-200 bg-white/95 backdrop-blur-xs p-2.5 shadow-lg text-xs min-w-[140px]">
      {label && <p className="font-semibold text-slate-900 mb-1.5 pb-1 border-b border-slate-100">{label}</p>}
      <div className="space-y-1">
        {payload.map((item, index) => {
          const displayColor = item.color || item.fill || '#6366f1'
          return (
            <div key={index} className="flex items-center justify-between gap-3 text-slate-600">
              <div className="flex items-center gap-1.5 truncate">
                <span
                  className="w-2.5 h-2.5 rounded-full shrink-0"
                  style={{ backgroundColor: displayColor }}
                />
                <span className="font-medium text-slate-700 capitalize truncate">
                  {item.name || item.dataKey}:
                </span>
              </div>
              <span className="font-bold text-slate-900">
                {formatter ? formatter(item.value) : item.value}
              </span>
            </div>
          )
        })}
      </div>
    </div>
  )
}
