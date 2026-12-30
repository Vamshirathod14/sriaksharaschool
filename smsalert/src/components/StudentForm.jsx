import { useState } from 'react';
import axios from 'axios';

function StudentForm() {
  const [student, setStudent] = useState({
    name: '',
    fatherName: '',
    rollNumber: '',
    className: '',
    phoneNumber: ''
  });
  const [bulkData, setBulkData] = useState('');
  const [message, setMessage] = useState('');

  const handleChange = (e) => {
    setStudent({ ...student, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await axios.post('https://sriakshara-backend.onrender.com/api/students', student);
      setMessage('Student added successfully!');
      setStudent({
        name: '',
        fatherName: '',
        rollNumber: '',
        className: '',
        phoneNumber: ''
      });
    } catch (error) {
      setMessage(error.response?.data?.error || 'Error adding student');
    }
  };

  const handleBulkSubmit = async (e) => {
    e.preventDefault();
    try {
      const studentsArray = bulkData.split('\n')
        .filter(line => line.trim())
        .map(line => {
          const [name, fatherName, rollNumber, className, phoneNumber] = line.split(',');
          return { name, fatherName, rollNumber, className, phoneNumber };
        });
      
      await axios.post('https://sriakshara-backend.onrender.com/api/students/bulk', studentsArray);
      setMessage('Bulk students added successfully!');
      setBulkData('');
    } catch (error) {
      setMessage(error.response?.data?.error || 'Error adding bulk students');
    }
  };

  return (
    <div className="form-container">
      <h2>Add Student</h2>
      <form onSubmit={handleSubmit}>
        <div className="form-group">
          <label>Name:</label>
          <input
            type="text"
            name="name"
            value={student.name}
            onChange={handleChange}
            required
          />
        </div>
        <div className="form-group">
          <label>Father's Name:</label>
          <input
            type="text"
            name="fatherName"
            value={student.fatherName}
            onChange={handleChange}
            required
          />
        </div>
        <div className="form-group">
          <label>Roll Number:</label>
          <input
            type="text"
            name="rollNumber"
            value={student.rollNumber}
            onChange={handleChange}
            required
          />
        </div>
        <div className="form-group">
          <label>Class:</label>
          <input
            type="text"
            name="className"
            value={student.className}
            onChange={handleChange}
            required
          />
        </div>
        <div className="form-group">
          <label>Phone Number:</label>
          <input
            type="text"
            name="phoneNumber"
            value={student.phoneNumber}
            onChange={handleChange}
            required
          />
        </div>
        <button type="submit">Add Student</button>
      </form>

      <h2>Bulk Upload</h2>
      <p>Format: Name,Father's Name,Roll Number,Class,Phone Number (one student per line)</p>
      <form onSubmit={handleBulkSubmit}>
        <textarea
          value={bulkData}
          onChange={(e) => setBulkData(e.target.value)}
          rows={10}
          cols={50}
          placeholder="Vamshi,Badya,101,10th,9014243908"
        />
        <button type="submit">Upload Bulk Data</button>
      </form>

      {message && <div className="message">{message}</div>}
    </div>
  );
}

export default StudentForm;