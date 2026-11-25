import {
  PieChart,
  Pie,
  Cell,
  Tooltip,
  Legend,
  ResponsiveContainer
} from 'recharts'

import { ShieldAlert } from 'lucide-react'

export default function RiskChart({ statistics = null }) {

  const data = [
    {
      name: 'Жоғары',
      value: statistics?.highRisk ?? 0,
      color: '#EF4444'
    },
    {
      name: 'Орташа',
      value: statistics?.mediumRisk ?? 0,
      color: '#F59E0B'
    },
    {
      name: 'Төмен',
      value: statistics?.lowRisk ?? 0,
      color: '#2563EB'
    },
    {
      name: 'Анықталмаған',
      value: statistics?.unknownRisk ?? 0,
      color: '#94A3B8'
    }
  ]

  const total = data.reduce(
    (sum, item) => sum + item.value, 0
  )

  if (total === 0) {
    return (
      <div className="empty-chart">
        <ShieldAlert size={48} />
        <h3>Әзірге деректер жоқ</h3>
        <span>
          Талдау нәтижелері осы жерде көрсетіледі
        </span>
      </div>
    )
  }

  return (
    <div style={{ width: '100%', height: 260 }}>

      <ResponsiveContainer width="100%" height="100%">

        <PieChart>

          <Pie
            data={data.filter(item => item.value > 0)}
            dataKey="value"
            nameKey="name"
            cx="50%"
            cy="45%"
            innerRadius={65}
            outerRadius={95}
            paddingAngle={3}
          >

            {data.filter(item => item.value > 0).map(item => (
              <Cell
                key={item.name}
                fill={item.color}
              />
            ))}

          </Pie>

          <Tooltip />
          <Legend />

          <text
            x="50%"
            y="45%"
            textAnchor="middle"
            dominantBaseline="middle"
            fill="currentColor"
            fontSize={28}
            fontWeight={700}
          >
            {total}
          </text>

        </PieChart>

      </ResponsiveContainer>

    </div>
  )
}