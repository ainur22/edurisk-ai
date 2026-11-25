import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer
} from 'recharts'

import { ChartNoAxesCombined } from 'lucide-react'

export default function GpaChart({ data = [] }) {
  if (!data.length) {
    return (
      <div className="empty-chart">
        <ChartNoAxesCombined size={48} />

        <h3>Әзірге деректер жоқ</h3>

        <span>
          Деректер жүктелгеннен кейін
          GPA динамикасы көрсетіледі
        </span>
      </div>
    )
  }

  return (
    <div style={{ width: '100%', height: 260 }}>

      <ResponsiveContainer width="100%" height="100%">

        <AreaChart data={data}>

          <defs>
            <linearGradient
              id="gpaGradient"
              x1="0"
              y1="0"
              x2="0"
              y2="1"
            >
              <stop
                offset="5%"
                stopColor="#2563EB"
                stopOpacity={0.35}
              />

              <stop
                offset="95%"
                stopColor="#2563EB"
                stopOpacity={0.02}
              />
            </linearGradient>
          </defs>

          <CartesianGrid
            strokeDasharray="3 3"
            vertical={false}
          />

          <XAxis dataKey="period" />

          <YAxis domain={[0, 4]} />

          <Tooltip />

          <Area
            type="monotone"
            dataKey="gpa"
            name="Орташа GPA"
            stroke="#2563EB"
            strokeWidth={3}
            fill="url(#gpaGradient)"
            dot={{ r: 4 }}
            activeDot={{ r: 6 }}
          />

        </AreaChart>

      </ResponsiveContainer>

    </div>
  )
}