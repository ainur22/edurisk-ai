import { History, Clock } from 'lucide-react'

export default function RecentActivity({ activities = [] }) {
  return (
    <section className="dashboard-card">

      <h2>Соңғы әрекеттер</h2>

      {activities.length === 0 ? (

        <div className="empty-chart">

          <History size={42} />

          <h3>Әзірге әрекеттер жоқ</h3>

          <span>
            Жүйедегі соңғы өзгерістер
            осы жерде көрсетіледі
          </span>

        </div>

      ) : (

        <div className="activity-list">

          {activities.map(activity => (

            <div
              className="activity-item"
              key={activity.id}
            >

              <div className="activity-icon">
                <Clock size={20} />
              </div>

              <div>
                <h4>{activity.title}</h4>
                <p>{activity.date}</p>
              </div>

            </div>

          ))}

        </div>

      )}

    </section>
  )
}