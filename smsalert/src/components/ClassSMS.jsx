import { useState, useEffect } from 'react';
import axios from 'axios';

function ClassSMS() {
  const [classes, setClasses] = useState([]);
  const [selectedClass, setSelectedClass] = useState('');
  const [students, setStudents] = useState([]);
  const [selectedStudents, setSelectedStudents] = useState([]);
  const [message, setMessage] = useState('');
  const [status, setStatus] = useState('');

  useEffect(() => {
    const fetchClasses = async () => {
      try {
        const response = await axios.get('https://sriakshara-backend.onrender.com/api/students/classes');
        setClasses(response.data);
      } catch (error) {
        console.error('Error fetching classes:', error);
      }
    };
    fetchClasses();
  }, []);

  const handleClassChange = async (e) => {
    const className = e.target.value;
    setSelectedClass(className);
    setSelectedStudents([]); // Reset selected students when class changes
    if (className) {
      try {
        const response = await axios.get(`https://sriakshara-backend.onrender.com/api/students/class/${className}`);
        setStudents(response.data);
      } catch (error) {
        console.error('Error fetching students:', error);
      }
    } else {
      setStudents([]);
    }
  };

  const handleStudentSelect = (studentId, isSelected) => {
    if (isSelected) {
      setSelectedStudents([...selectedStudents, studentId]);
    } else {
      setSelectedStudents(selectedStudents.filter(id => id !== studentId));
    }
  };

  const handleSelectAll = (e) => {
    if (e.target.checked) {
      setSelectedStudents(students.map(student => student._id));
    } else {
      setSelectedStudents([]);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      setStatus('Sending...');
      
      // Send to all students in class if none selected, otherwise just to selected
      const recipients = selectedStudents.length > 0 
        ? students.filter(student => selectedStudents.includes(student._id))
        : students;

      // Send SMS to each recipient
      const sendPromises = recipients.map(student => {
        return axios.post('https://sriakshara-backend.onrender.com/api/sms/send', {
          phoneNumber: student.phoneNumber,
          message: message
        });
      });

      await Promise.all(sendPromises);
      
      setStatus(`SMS sent to ${recipients.length} student(s) in ${selectedClass} successfully!`);
      setMessage('');
      setSelectedStudents([]);
    } catch (error) {
      setStatus(error.response?.data?.error || 'Error sending SMS');
    }
  };

  return (
    <div className="sms-container">
      <h2>Send SMS by Class</h2>
      <div className="form-group">
        <label>Select Class:</label>
        <select value={selectedClass} onChange={handleClassChange}>
          <option value="">-- Select Class --</option>
          {classes.map((cls, index) => (
            <option key={index} value={cls}>{cls}</option>
          ))}
        </select>
      </div>

      {selectedClass && (
        <>
          <h3>Students in {selectedClass}</h3>
          <div className="students-table-container">
            <table className="students-table">
              <thead>
                <tr>
                  <th>
                    <input 
                      type="checkbox" 
                      onChange={handleSelectAll}
                      checked={selectedStudents.length === students.length && students.length > 0}
                    />
                  </th>
                  <th>Name</th>
                  <th>Roll No.</th>
                  <th>Father's Name</th>
                  <th>Phone Number</th>
                </tr>
              </thead>
              <tbody>
                {students.map(student => (
                  <tr key={student._id}>
                    <td>
                      <input
                        type="checkbox"
                        checked={selectedStudents.includes(student._id)}
                        onChange={(e) => handleStudentSelect(student._id, e.target.checked)}
                      />
                    </td>
                    <td>{student.name}</td>
                    <td>{student.rollNumber}</td>
                    <td>{student.fatherName}</td>
                    <td>{student.phoneNumber}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <form onSubmit={handleSubmit}>
            <div className="form-group">
              <label>Message:</label>
              <textarea
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder={`Enter message for ${selectedClass} class`}
                required
                rows={5}
              />
            </div>
            <button type="submit">
              {selectedStudents.length > 0 
                ? `Send to ${selectedStudents.length} Selected Students`
                : `Send to All Students in ${selectedClass}`}
            </button>
          </form>
        </>
      )}
      {status && <div className="status">{status}</div>}
    </div>
  );
}

export default ClassSMS;