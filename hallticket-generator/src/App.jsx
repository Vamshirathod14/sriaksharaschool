import { useState, useEffect } from 'react';
import {
  Container, Typography, Box, Select, MenuItem, Button, Grid
} from '@mui/material';
import Papa from 'papaparse';
import axios from 'axios';
import jsPDF from 'jspdf';
import html2canvas from 'html2canvas';
import logo from './assets/sri_akshara_logo.png';
import './App.css';
import '@fortawesome/fontawesome-free/css/all.min.css';

export default function App() {
  const [selectedClass, setSelectedClass] = useState('');
  const [selectedSection, setSelectedSection] = useState('A');
  const [students, setStudents] = useState([]);
  const [timetable, setTimetable] = useState([]);
  const [announcement, setAnnouncement] = useState('Loading announcements...');
  const [examName, setExamName] = useState('');

  const classOptions = ['NURSERY', 'LKG', 'UKG', ...Array.from({ length: 10 }, (_, i) => (i + 1).toString())];
  const showSectionSelector = ['NURSERY', 'LKG', 'UKG', '1', '2'].includes(selectedClass);

  useEffect(() => {
    axios.get('https://sriakshara-backend-edkl.onrender.com/api/marquee')
      .then(res => setAnnouncement(res.data.text || 'Admissions Open for 2024–25 | Contact: 8801919395'))
      .catch(() => setAnnouncement('Admissions Open for 2024–25 | Contact: 8801919395'));
  }, []);

  const fetchTimetable = async cls => {
    try {
      const res = await axios.get(`https://sriakshara-backend-edkl.onrender.com/api/exam-timetable/${cls}`);
      const sorted = [...(res.data.subjects || [])].sort((a, b) =>
        new Date(a.date) - new Date(b.date)
      );
      setTimetable(sorted);
      setExamName(res.data.examType || 'Summative Assessment');
    } catch {
      setTimetable([]);
      setExamName('Summative Assessment');
    }
  };

  const handleCSV = e => {
    const file = e.target.files[0];
    if (!file) return;
    Papa.parse(file, {
      header: true,
      skipEmptyLines: true,
      complete: results => {
        const parsed = results.data
          .map(row => ({
            name: row.Name?.trim(),
            fatherName: row.FatherName?.trim(),
            class: row.Class?.trim(),
            section: row.Section?.trim().toUpperCase() || 'A',
            rollNo: row.RollNo?.trim(),
            admissionNo: row.AdmissionNo?.trim(),
          }))
          .filter(s => 
            s.class === selectedClass && 
            (showSectionSelector ? s.section === selectedSection : true)
          );
        setStudents(parsed);
      }
    });
  };

  const generatePDF = async () => {
    const pdf = new jsPDF('p', 'mm', 'a4');
    const margin = 10;
    const pageHeight = 297;
    const pageWidth = 210;
    const cardWidth = pageWidth - 2 * margin;
    const cardHeight = 90;

    const elements = document.querySelectorAll('.hallticket-box');

    for (let i = 0; i < elements.length; i += 3) {
      if (i > 0) pdf.addPage();

      if (i < elements.length) {
        const canvas1 = await html2canvas(elements[i], { scale: 2, useCORS: true });
        pdf.addImage(canvas1.toDataURL('image/png'), 'PNG', margin, margin, cardWidth, cardHeight);
      }

      if (i + 1 < elements.length) {
        const canvas2 = await html2canvas(elements[i + 1], { scale: 2, useCORS: true });
        pdf.addImage(canvas2.toDataURL('image/png'), 'PNG', margin, margin + cardHeight + 4, cardWidth, cardHeight);
      }

      if (i + 2 < elements.length) {
        const canvas3 = await html2canvas(elements[i + 2], { scale: 2, useCORS: true });
        pdf.addImage(canvas3.toDataURL('image/png'), 'PNG', margin, margin + 2 * (cardHeight + 4), cardWidth, cardHeight);
      }
    }

    pdf.save(`${selectedClass}_${selectedSection}_Halltickets.pdf`);
  };

  return (
    <div>
      <style>{`
        .hallticket-container {
          width: 190mm;
          height: 90mm;
          margin: 0 auto 12px;
          position: relative;
        }
        .hallticket-box {
          width: 100%;
          height: 100%;
          padding: 12px;
          box-sizing: border-box;
          display: flex;
          flex-direction: column;
          border: 1px solid #000;
        }
        .hallticket-header {
          display: flex;
          align-items: center;
          justify-content: space-between;
          margin-bottom: 8px;
        }
        .school-logo {
          width: 70px;
          height: 70px;
        }
        .school-info {
          text-align: center;
          flex: 1;
          font-size: 0.8rem;
        }
        .school-name {
          font-weight: bold;
          font-size: 1rem;
        }
        .exam-title {
          font-weight: bold;
          font-size: 0.85rem;
          margin-top: 4px;
        }
        .student-info-container {
          border: 1px solid black;
          margin: 8px 0;
          padding: 6px;
          font-size: 0.8rem;
        }
        .student-info-row {
          display: flex;
          margin-bottom: 4px;
        }
        .student-info-item {
          flex: 1;
          overflow: hidden;
          text-overflow: ellipsis;
          white-space: nowrap;
          padding: 0 6px;
        }
        .timetable-container {
          flex: 1;
          margin-bottom: 2px;
        }
        .timetable-table {
          width: 100%;
          border-collapse: collapse;
          font-size: 0.7rem;
          text-align: center;
          table-layout: fixed;
          margin-bottom: 2px;
        }
        .timetable-table th, .timetable-table td {
          border: 1px solid black;
          padding: 6px 4px;
          word-wrap: break-word;
        }
        .timetable-table tr:last-child td {
          height: 30px;
        }
        .signature-footer {
          display: flex;
          justify-content: space-between;
          font-size: 0.75rem;
          font-weight: bold;
          padding-top: 4px;
          border-top: 1px solid #000;
          margin-top: 2px;
        }
        .signature-item {
          flex: 1;
          text-align: center;
        }
      `}</style>

      <header className="school-header">
        <div className="logo-container">
          <img src={logo} alt="Logo" className="logo-img" />
          <div className="school-name">
            <h1>SRI AKSHARA HIGH SCHOOL</h1>
            <p>Recognised by the Govt. of Telangana (Reg.No.RR-MHWM-016-0006)</p>
          </div>
        </div>
        <marquee className="announcement-marquee">{announcement}</marquee>
      </header>

      <Container maxWidth="lg" sx={{ py: 4 }}>
        <Typography variant="h4" gutterBottom>
          🏫 Hallticket Generator - Sri Akshara High School
        </Typography>

        <Box sx={{ display: 'flex', gap: 2, mb: 3, flexWrap: 'wrap', alignItems: 'center' }}>
          <Select
            value={selectedClass}
            displayEmpty
            onChange={e => {
              setSelectedClass(e.target.value);
              fetchTimetable(e.target.value);
              setStudents([]);
            }}
            sx={{ minWidth: 120 }}
          >
            <MenuItem value=""><em>Select Class</em></MenuItem>
            {classOptions.map(cls => (
              <MenuItem value={cls} key={cls}>{cls}</MenuItem>
            ))}
          </Select>

          {showSectionSelector && (
            <Select
              value={selectedSection}
              onChange={e => setSelectedSection(e.target.value)}
              sx={{ width: 80 }}
            >
              <MenuItem value="A">A</MenuItem>
              <MenuItem value="B">B</MenuItem>
            </Select>
          )}

          <Button variant="contained" component="label">
            Upload Student CSV
            <input hidden type="file" accept=".csv" onChange={handleCSV} />
          </Button>

          {students.length > 0 && (
            <Button variant="outlined" onClick={generatePDF}>
              🖨️ Download All Halltickets
            </Button>
          )}
        </Box>

        <Grid container spacing={3}>
          {students.map((student, idx) => (
            <Grid item xs={12} md={6} key={idx}>
              <div className="hallticket-container">
                <div className="hallticket-box">
                  <div className="hallticket-header">
                    <img src={logo} alt="Logo" className="school-logo" />
                    <div className="school-info">
                      <div className="school-name">SRI AKSHARA HIGH SCHOOL</div>
                      <div>Maheshwaram, satsdigi@gmail.com</div>
                      <div>Contact: 8801919395, 9700837774</div>
                      <div className="exam-title">
                        {examName} – HALL TICKET – {new Date().getFullYear()}–{(new Date().getFullYear() + 1).toString().slice(-2)}
                      </div>
                    </div>
                  </div>

                  <div className="student-info-container">
                    <div className="student-info-row">
                      <div className="student-info-item"><strong>Class:</strong> {student.class}</div>
                      <div className="student-info-item"><strong>Section:</strong> {student.section}</div>
                      <div className="student-info-item"><strong>Name:</strong> {student.name}</div>
                    </div>
                    <div className="student-info-row">
                      <div className="student-info-item"><strong>Roll No:</strong> {student.rollNo}</div>
                      <div className="student-info-item"><strong>Adm No:</strong> {student.admissionNo}</div>
                      <div className="student-info-item"><strong>Father:</strong> {student.fatherName}</div>
                    </div>
                  </div>

                  <div className="timetable-container">
                    <table className="timetable-table">
                      <thead>
                        <tr>
                          {timetable.map((subj, i) => (
                            <th key={i}>{subj.subject}</th>
                          ))}
                        </tr>
                      </thead>
                      <tbody>
                        <tr>
                          {timetable.map((subj, i) => (
                            <td key={i}>
                              {formatDate(subj.date)}<br />
                              {formatTime(subj.startTime)} to {formatTime(subj.endTime)}<br />
                              Max: {subj.maxMarks} / Min: {subj.minMarks}
                            </td>
                          ))}
                        </tr>
                        <tr>
                          {timetable.map((_, i) => (
                            <td key={i}><em>Invigilator's Sign</em></td>
                          ))}
                        </tr>
                      </tbody>
                    </table>
                  </div>

                  <div className="signature-footer">
                    <div className="signature-item">CLASS TEACHER</div>
                    <div className="signature-item">CLERK</div>
                    <div className="signature-item">PRINCIPAL/DEAN</div>
                  </div>
                </div>
              </div>
            </Grid>
          ))}
        </Grid>
      </Container>
    </div>
  );
}

function formatDate(dateStr) {
  if (!dateStr) return '-';
  const [y, m, d] = dateStr.split('-');
  return `${d}/${m}/${y.slice(-2)}`;
}

function formatTime(timeStr) {
  if (!timeStr) return '-';
  const [hour, minute] = timeStr.split(':');
  const h = parseInt(hour);
  const ampm = h >= 12 ? 'PM' : 'AM';
  const hour12 = h % 12 || 12;
  return `${hour12.toString().padStart(2, '0')}:${minute} ${ampm}`;
}
