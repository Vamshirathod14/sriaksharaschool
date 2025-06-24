import { useState, useEffect } from 'react'
import { getAnnouncements, addAnnouncement } from '../utils/api'

export default function MarqueeEditor() {
  const [text, setText] = useState('')
  const [announcements, setAnnouncements] = useState([])
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    fetchAnnouncements()
  }, [])

  const fetchAnnouncements = async () => {
    setIsLoading(true)
    try {
      const data = await getAnnouncements()
      setAnnouncements(data)
    } catch (error) {
      console.error('Error fetching announcements:', error)
    } finally {
      setIsLoading(false)
    }
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!text.trim()) return

    try {
      await addAnnouncement(text)
      setText('')
      fetchAnnouncements()
    } catch (error) {
      console.error('Error adding announcement:', error)
    }
  }

  return (
    <div className="marquee-editor">
      <h3>Manage Marquee Announcements</h3>
      <form onSubmit={handleSubmit}>
        <textarea
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder="Enter announcement text..."
          required
        />
        <button type="submit">Add Announcement</button>
      </form>

      <div className="announcements-list">
        <h4>Current Announcements</h4>
        {isLoading ? (
          <p>Loading...</p>
        ) : announcements.length === 0 ? (
          <p>No announcements yet</p>
        ) : (
          <ul>
            {announcements.map((item) => (
              <li key={item._id}>
                <p>{item.text}</p>
                <small>{new Date(item.createdAt).toLocaleString()}</small>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  )
}