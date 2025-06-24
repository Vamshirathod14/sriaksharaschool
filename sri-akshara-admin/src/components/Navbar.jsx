import { Link } from 'react-router-dom'
import { FaHome, FaBullhorn, FaImages, FaCog } from 'react-icons/fa'

export default function Navbar() {
  return (
    <nav className="admin-navbar">
      <div className="admin-logo">
        <h2>Sri Akshara Admin</h2>
      </div>
      <ul className="admin-menu">
 
        <li>
          <Link to="/announcements">
            <FaBullhorn /> Marquee Announcements
          </Link>
        </li>
        <li>
          <Link to="/gallery">
            <FaImages /> Gallery Management
          </Link>
        </li>
         
      </ul>
    </nav>
  )
}