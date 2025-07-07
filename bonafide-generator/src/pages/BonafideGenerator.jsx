import React, { useState } from 'react';
import html2pdf from 'html2pdf.js';
import './Bonafide.css';

function BonafideGenerator() {
  const [admissions, setAdmissions] = useState(['']);
  const [students, setStudents] = useState([]);
  const [details, setDetails] = useState([]);

  const handleInputChange = (index, value) => {
    const updated = [...admissions];
    updated[index] = value;
    setAdmissions(updated);
  };

  const addInput = () => setAdmissions([...admissions, '']);

  const fetchStudents = async () => {
    const fetched = [];
    const detailDefaults = [];

    for (let admission of admissions) {
      const res = await fetch(`https://sriakshara-backend.onrender.com/api/bonafides/${admission.trim()}`);
      const data = await res.json();
      if (!data.error) {
        fetched.push(data);
        detailDefaults.push({
          className: '',
          fromYear: '',
          toClass: '',
          toYear: '',
          purpose: ''
        });
      }
    }

    setStudents(fetched);
    setDetails(detailDefaults);
  };

  const updateDetail = (index, field, value) => {
    const updated = [...details];
    updated[index][field] = value;
    setDetails(updated);
  };

  const downloadPDF = () => {
    const element = document.getElementById('bonafide-preview');
    const opt = {
      margin: 0,
      filename: 'bonafide_certificates.pdf',
      image: { type: 'jpeg', quality: 0.98 },
      html2canvas: { scale: 2 },
      jsPDF: { unit: 'mm', format: 'a4', orientation: 'portrait' }
    };
    html2pdf().from(element).set(opt).save();
  };

  const todayStr = new Date().toLocaleDateString('en-GB');

  const formatDOB = (dob) => {
    const d = new Date(dob);
    return isNaN(d) ? dob : d.toLocaleDateString('en-GB');
  };

  return (
    <div style={{ padding: 20 }}>
      <h2>Bonafide Certificate Generator</h2>

      {admissions.map((val, idx) => (
        <input
          key={idx}
          placeholder="Admission Number"
          value={val}
          onChange={(e) => handleInputChange(idx, e.target.value)}
          style={{ marginBottom: 10, marginRight: 10 }}
        />
      ))}
      <button onClick={addInput}>➕ Add</button><br /><br />
      <button onClick={fetchStudents}>🔍 Generate</button>
      <button onClick={downloadPDF} style={{ marginLeft: 10 }}>⬇️ Download PDF</button>

      <div id="bonafide-preview">
        {students.map((stu, idx) => {
          const d = details[idx];
          const serial = 2300 + idx + 1;

          return (
            <div className="bonafide-card" key={idx}>
              <div className="bonafide-header">
                <img src="/sri_akshara_logo.png" alt="logo" className="logo" />
                <div className="school-info">
                  <h2>SRI AKSHARA HIGH SCHOOL</h2>
                  <p className="school-recognition">(Recognised by Govt. of T.S.)</p>
                  <p className="school-address">Mansanpally Road, Maheshwaram, R.R. Dist. - 501395</p>
                  <p className="school-contact">Ph : 8801919395, 9700837774, Email : satsdigi@gmail.com</p>
                </div>
              </div>

              <h3 className="title">Bonafide and Conduct Certificate</h3>

              <p><b>No.:</b> {serial} <span style={{ float: 'right' }}><b>Date:</b> {todayStr}</span></p>
              <p><b>Admission No.:</b> {stu.admissionNumber}</p>

              <p>This is to certify that Master/Kumari <span className="dotted-field">{stu.name}</span></p>
              <p>S/o.D/o. of Sri <span className="dotted-field">{stu.fatherName}</span></p>

              <p>
                Was / is a bonafide student of this school studied / studying in Class
                <input
                  type="text"
                  className="dotted-editable"
                  value={d.className}
                  onChange={(e) => updateDetail(idx, 'className', e.target.value)}
                /> from
                <input
                  type="text"
                  className="dotted-editable"
                  value={d.fromYear}
                  onChange={(e) => updateDetail(idx, 'fromYear', e.target.value)}
                /> Year to Class
                <input
                  type="text"
                  className="dotted-editable"
                  value={d.toClass}
                  onChange={(e) => updateDetail(idx, 'toClass', e.target.value)}
                /> Year
                <input
                  type="text"
                  className="dotted-editable"
                  value={d.toYear}
                  onChange={(e) => updateDetail(idx, 'toYear', e.target.value)}
                />. His/her.
              </p>

              <p>Date of Birth is as per the Records is <b>{formatDOB(stu.dob)}</b></p>
              <p>His/Her character is/was found <b>Good</b>.</p>

              <p>
                Purpose:
                <input
                  type="text"
                  className="dotted-editable wide"
                  value={d.purpose}
                  onChange={(e) => updateDetail(idx, 'purpose', e.target.value)}
                />
              </p>

              <p className="headmaster-sign">Head Master</p>
            </div>
          );
        })}
      </div>
    </div>
  );
}

export default BonafideGenerator;
