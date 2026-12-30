import { useState } from 'react';
import axios from 'axios';

function BulkSMS() {
  const [message, setMessage] = useState('');
  const [status, setStatus] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      setStatus('Sending...');
      await axios.post('https://sriakshara-backend.onrender.com/api/sms/bulk', { message });
      setStatus('Bulk SMS sent successfully!');
      setMessage('');
    } catch (error) {
      setStatus(error.response?.data?.error || 'Error sending bulk SMS');
    }
  };

  return (
    <div className="sms-container">
      <h2>Send Bulk SMS to All Students</h2>
      <form onSubmit={handleSubmit}>
        <textarea
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          placeholder="Enter your message here"
          required
          rows={5}
          cols={50}
        />
        <button type="submit">Send to All Students</button>
      </form>
      {status && <div className="status">{status}</div>}
    </div>
  );
}

export default BulkSMS;