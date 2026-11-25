import Sidebar from './Sidebar'
import Header from './Header'
import './AppLayout.css'

export default function AppLayout({ children }) {
  return (
    <div className="app-layout">

      <Sidebar />

      <main className="app-main">

        <Header />

        <div className="app-content">
          {children}
        </div>

      </main>

    </div>
  )
}