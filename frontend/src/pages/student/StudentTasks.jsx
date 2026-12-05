import { useState } from 'react'
import {
  ClipboardList,
  Clock,
  CircleCheck,
  AlertCircle,
  Search
} from 'lucide-react'

import './StudentTasks.css'

const statistics = [
  {
    title: 'Барлық тапсырмалар',
    icon: ClipboardList,
    color: 'blue'
  },
  {
    title: 'Орындалуда',
    icon: Clock,
    color: 'orange'
  },
  {
    title: 'Аяқталған',
    icon: CircleCheck,
    color: 'green'
  },
  {
    title: 'Кешіктірілген',
    icon: AlertCircle,
    color: 'red'
  }
]

const tabs = [
  { id: 'all', title: 'Барлығы' },
  { id: 'progress', title: 'Орындалуда' },
  { id: 'completed', title: 'Аяқталған' },
  { id: 'overdue', title: 'Кешіктірілген' }
]

function StudentTasks() {
  const [activeTab, setActiveTab] = useState('all')
  const [search, setSearch] = useState('')

  return (
    <section className="st-page">

      <div className="st-heading">
        <h1>Тапсырмалар</h1>
        <p>
          Оқу тапсырмаларыңызды және тапсыру
          мерзімдерін бақылаңыз.
        </p>
      </div>

      <div className="st-stat-grid">

        {statistics.map(({ title, icon: Icon, color }) => (
          <div className="st-card st-stat" key={title}>

            <div className={`st-icon ${color}`}>
              <Icon size={23} />
            </div>

            <div>
              <p>{title}</p>
              <h2>—</h2>
              <small>Деректер күтілуде</small>
            </div>

          </div>
        ))}

      </div>

      <div className="st-card st-task-list">

        <div className="st-list-header">

          <div>
            <h3>Менің тапсырмаларым</h3>
            <p>Ағымдағы семестр</p>
          </div>

          <div className="st-search">
            <Search size={19} />

            <input
              type="search"
              placeholder="Тапсырманы іздеу..."
              aria-label="Тапсырманы іздеу"
              value={search}
              onChange={event => setSearch(event.target.value)}
            />
          </div>

        </div>

        <div className="st-tabs">

          {tabs.map(({ id, title }) => (
            <button
              key={id}
              type="button"
              aria-pressed={activeTab === id}
              className={activeTab === id ? 'active' : ''}
              onClick={() => setActiveTab(id)}
            >
              {title}
            </button>
          ))}

        </div>

        <div className="st-table-scroll">

          <table className="st-table">

            <thead>
              <tr>
                <th>Тапсырма атауы</th>
                <th>Пән</th>
                <th>Тапсыру мерзімі</th>
                <th>Маңыздылығы</th>
                <th>Күйі</th>
              </tr>
            </thead>

            <tbody>
              <tr>
                <td colSpan={5}>

                  <div className="st-empty">

                    <div className="st-empty-icon">
                      <ClipboardList size={34} />
                    </div>

                    <h3>Тапсырмалар әзірге қолжетімсіз</h3>

                    <p>
                      Тапсырмалар жүйеге енгізілгеннен
                      кейін осы жерде көрсетіледі.
                    </p>

                  </div>

                </td>
              </tr>
            </tbody>

          </table>

        </div>

      </div>

      <div className="st-note">

        <Clock size={21} />

        <div>
          <strong>Тапсыру мерзімдерін бақылаңыз</strong>
          <p>
            Тапсырмаларды уақытында орындау академиялық
            үлгерімді жақсартуға көмектеседі.
          </p>
        </div>

      </div>

    </section>
  )
}

export default StudentTasks