import { useState } from 'react'

export default function Settings() {
  const [schoolInfo, setSchoolInfo] = useState({
    name: 'Sri Akshara High School',
    address: 'Mansanpally Road, Maheshwaram, R.R. Dist. 501359',
    phone1: '8801919395',
    phone2: '9700837774'
  })

  const handleChange = (e) => {
    setSchoolInfo({
      ...schoolInfo,
      [e.target.name]: e.target.value
    })
  }

  const handleSubmit = (e) => {
    e.preventDefault()
    // Save to API
    alert('Settings saved successfully!')
  }

  return (
    <div className="settings-page">
      <h1>School Settings</h1>
      <form onSubmit={handleSubmit}>
        <div className="form-group">
          <label>School Name:</label>
          <input
            type="text"
            name="name"
            value={schoolInfo.name}
            onChange={handleChange}
            required
          />
        </div>
        <div className="form-group">
          <label>Address:</label>
          <textarea
            name="address"
            value={schoolInfo.address}
            onChange={handleChange}
            required
          />
        </div>
        <div className="form-group">
          <label>Phone Number 1:</label>
          <input
            type="tel"
            name="phone1"
            value={schoolInfo.phone1}
            onChange={handleChange}
            required
          />
        </div>
        <div className="form-group">
          <label>Phone Number 2:</label>
          <input
            type="tel"
            name="phone2"
            value={schoolInfo.phone2}
            onChange={handleChange}
          />
        </div>
        <button type="submit">Save Settings</button>
      </form>
    </div>
  )
}