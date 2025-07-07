import React, { useState } from 'react';
import './UploadStudent.css';


function UploadStudent() {
  const [csvFile, setCsvFile] = useState(null);
  const [singleStudent, setSingleStudent] = useState({
    name: '',
    fatherName: '',
    dob: '',
    admissionNumber: ''
  });

  // ✅ CSV Upload Handler
   const handleCSVUpload = async () => {
  if (!csvFile) return alert('Please select a CSV file');

  const formData = new FormData();
  formData.append('file', csvFile);

  try {
    const res = await fetch('https://sriakshara-backend.onrender.com/api/bonafides/upload-csv', {
      method: 'POST',
      body: formData,
    });

    const result = await res.json(); // ✅ Read JSON response
    alert(result.message || 'Upload completed');
  } catch (error) {
    alert('Upload failed');
    console.error(error);
  }
};


  // ✅ Manual Add Handler
  const handleSingleSubmit = async () => {
    try {
      const res = await fetch('https://sriakshara-backend.onrender.com/api/bonafides/add', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(singleStudent)
      });

      const result = await res.json();
      alert(result.message || 'Student added');

      // Reset form
      setSingleStudent({
        name: '',
        fatherName: '',
        dob: '',
        admissionNumber: ''
      });
    } catch (error) {
      console.error('Manual Add Error:', error);
      alert('Failed to add student');
    }
  };

  return (
     <div className="upload-container">
      <h2>Upload Bonafide Students</h2>

      {/* CSV Upload */}
      <input
        type="file"
        accept=".csv"
        onChange={(e) => setCsvFile(e.target.files[0])}
      />
      <button onClick={handleCSVUpload} style={{ marginLeft: 10 }}>📤 Upload CSV</button>

      <hr />

      {/* Manual Student Entry */}
      <h3>Add Single Student</h3>
      <input
        placeholder="Name"
        value={singleStudent.name}
        onChange={(e) => setSingleStudent({ ...singleStudent, name: e.target.value })}
      /><br /><br />
      <input
        placeholder="Father Name"
        value={singleStudent.fatherName}
        onChange={(e) => setSingleStudent({ ...singleStudent, fatherName: e.target.value })}
      /><br /><br />
      <input
        type="date"
        value={singleStudent.dob}
        onChange={(e) => setSingleStudent({ ...singleStudent, dob: e.target.value })}
      /><br /><br />
      <input
  placeholder="Class"
  value={singleStudent.className}
  onChange={(e) =>
    setSingleStudent({ ...singleStudent, className: e.target.value })
  }
/>

      <input
        placeholder="Admission Number"
        value={singleStudent.admissionNumber}
        onChange={(e) => setSingleStudent({ ...singleStudent, admissionNumber: e.target.value })}
      /><br /><br />
      <button onClick={handleSingleSubmit}>➕ Add Student</button>
    </div>
  );
}

export default UploadStudent;
