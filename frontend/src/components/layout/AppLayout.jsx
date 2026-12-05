import Sidebar from './Sidebar'
import Header from './Header'
import './AppLayout.css'

export default function AppLayout({
  children,
  role = 'advisor'
}) {
  return (
    <div className="app-layout">

      <Sidebar role={role} />

      <main className="app-main">

        <Header role={role} />

        <div className="app-content">
          {children}
        </div>

      </main>

    </div>
  )
}