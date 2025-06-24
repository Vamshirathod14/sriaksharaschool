import MarqueeEditor from '../components/MarqueeEditor'

export default function Dashboard() {
  return (
    <div className="dashboard">
      <h1>Admin Dashboard</h1>
      <div className="dashboard-widgets">
        <div className="widget">
          <h3>Quick Actions</h3>
          <div className="quick-actions">
            <button>Add New Announcement</button>
            <button>Upload Gallery Image</button>
             
          </div>
        </div>
        <div className="widget">
          <MarqueeEditor />
        </div>
      </div>
    </div>
  )
}