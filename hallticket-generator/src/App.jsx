import { useState, useEffect } from 'react';
import {
  Container, Typography, Box, Select, MenuItem, Button, Grid, Paper
} from '@mui/material';
import Papa from 'papaparse';
import axios from 'axios';
import jsPDF from 'jspdf';
import html2canvas from 'html2canvas';
import logo from './assets/sri_akshara_logo.png';
import vsoftLogo from './assets/vsoft-logo.png';
import './App.css';
import '@fortawesome/fontawesome-free/css/all.min.css';

export default function App() {
  const [selectedClass, setSelectedClass] = useState('');
  const [students, setStudents] = useState([]);
  const [timetable, setTimetable] = useState([]);
  const [announcement, setAnnouncement] = useState('Loading announcements...');
  const [examName, setExamName] = useState('');

  const classOptions = [
    'NURSERY', 'LKG', 'UKG',
    ...Array.from({ length: 10 }, (_, i) => (i + 1).toString())
  ];

  useEffect(() => {
    axios.get('https://sriakshara-backend.onrender.com/api/marquee')
      .then(res => setAnnouncement(res.data.text || 'Admissions Open for 2024–25 | Contact: 8801919395'))
      .catch(() => setAnnouncement('Admissions Open for 2024–25 | Contact: 8801919395'));
  }, []);

  const fetchTimetable = async cls => {
    try {
      const res = await axios.get(`https://sriakshara-backend.onrender.com/api/exam-timetable/${cls}`);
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
            rollNo: row.RollNo?.trim(),
            admissionNo: row.AdmissionNo?.trim(),
          }))
          .filter(s => s.class === selectedClass);
        setStudents(parsed);
      }
    });
  };

  const generatePDF = async () => {
    const pdf = new jsPDF('p', 'mm', 'a4');
    const pageHeight = pdf.internal.pageSize.height;
    const promises = [];

    document.querySelectorAll('.hallticket-box').forEach((box, index) => {
      promises.push(html2canvas(box).then(canvas => {
        const imgData = canvas.toDataURL('image/png');
        if (index % 2 === 0 && index !== 0) pdf.addPage();
        const yOffset = (index % 2 === 0) ? 10 : pageHeight / 2 + 5;
        pdf.addImage(imgData, 'PNG', 10, yOffset, 190, 135);
      }));
    });

    await Promise.all(promises);
    pdf.save(`${selectedClass}_Halltickets.pdf`);
  };

  return (
    <div>
      <style>{`
        @media print {
          body * { visibility: hidden; }
          .hallticket-box, .hallticket-box * { visibility: visible; }
          .hallticket-box { page-break-after: always; }
        }
      `}</style>

      {/* HEADER */}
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

      {/* MAIN */}
      <Container maxWidth="lg" sx={{ py: 4, flex: 1 }}>
        <Typography variant="h4" gutterBottom>
          🏫 Hallticket Generator - Sri Akshara High School
        </Typography>

        <Box sx={{ display: 'flex', gap: 2, mb: 3, flexWrap: 'wrap' }}>
          <Select
            value={selectedClass}
            displayEmpty
            onChange={e => {
              setSelectedClass(e.target.value);
              fetchTimetable(e.target.value);
              setStudents([]);
            }}
          >
            <MenuItem value=""><em>Select Class</em></MenuItem>
            {classOptions.map(cls => (
              <MenuItem value={cls} key={cls}>{cls}</MenuItem>
            ))}
          </Select>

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

        {students.length === 0 && (
          <Typography variant="body2" color="text.secondary">
            Upload student CSV to preview halltickets.
          </Typography>
        )}

        <Grid container spacing={3}>
          {students.map((student, idx) => (
            <Grid item xs={12} md={6} key={idx}>
              <Paper
                className="hallticket-box"
                elevation={3}
                sx={{ p: 3, border: '1px solid #000', minHeight: 360 }}
              >
                {/* Header & Exam Name */}
                <Box display="flex" alignItems="center" justifyContent="space-between" mb={2}>
                  <img src={logo} alt="School Logo" style={{ width: 70 }} />
                  <Box textAlign="center" flex={1}>
                    <Typography variant="h6" sx={{ fontWeight: 'bold' }}>SRI AKSHARA HIGH SCHOOL</Typography>
                    <Typography variant="body2">Maheshwaram, satsdigi@gmail.com</Typography>
                    <Typography variant="body2">Contact: 8801919395, 9700837774</Typography>
                    <Typography variant="subtitle2" sx={{ mt: 1, fontWeight: 'bold' }}>
                      {examName} – HALL TICKET – {new Date().getFullYear()}–{(new Date().getFullYear() + 1).toString().slice(-2)}
                    </Typography>
                  </Box>
                </Box>

                {/* Student Info */}
                <Box sx={{ border: '1px solid black', mb: 2, p: 1 }}>
                  <Grid container spacing={1}>
                    <Grid item xs={6}><strong>Class/Grade:</strong> {student.class}</Grid>
                    <Grid item xs={6}><strong>Section:</strong> A</Grid>
                    <Grid item xs={6}><strong>Roll Number:</strong> {student.rollNo}</Grid>
                    <Grid item xs={6}><strong>Admission No:</strong> {student.admissionNo}</Grid>
                    <Grid item xs={6}><strong>Name:</strong> {student.name}</Grid>
                    <Grid item xs={6}><strong>Father's Name:</strong> {student.fatherName}</Grid>
                  </Grid>
                </Box>

                {/* Time Table Grid */}
                <table width="100%" border="1" cellPadding="5" style={{ borderCollapse: 'collapse', fontSize: 12, textAlign: 'center' }}>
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
                        <td key={i} style={{ height: 40 }}><em>Invigilator's Sign</em></td>
                      ))}
                    </tr>
                  </tbody>
                </table>

                {/* Signature Footer */}
                <Box mt={3} display="flex" justifyContent="space-between">
                  <Typography variant="body2" sx={{ fontWeight: 'bold', textAlign: 'center', flex: 1 }}>CLASS TEACHER</Typography>
                  <Typography variant="body2" sx={{ fontWeight: 'bold', textAlign: 'center', flex: 1 }}>CLERK</Typography>
                  <Typography variant="body2" sx={{ fontWeight: 'bold', textAlign: 'center', flex: 1 }}>PRINCIPAL/DEAN</Typography>
                </Box>
              </Paper>
            </Grid>
          ))}
        </Grid>
      </Container>

      {/* FOOTER */}
      <footer className="school-footer">
        <div className="footer-container">
          <div className="footer-section quick-links">
            <h3>Quick Links</h3>
            <ul>
              <li><a href="index.html#home">Home</a></li>
              <li><a href="about.html">About Us</a></li>
              <li><a href="index.html#facilities">Facilities</a></li>
              <li><a href="index.html#gallery">Gallery</a></li>
              <li><a href="index.html#contact">Contact</a></li>
            </ul>
          </div>
          <div className="footer-section address">
            <h3>Address</h3>
            <p>Mansanpally Road, Maheshwaram, R.R. Dist. 501359</p>
            <p><i className="fas fa-phone"></i> 8801919395, 9700837774</p>
          </div>
          <div className="footer-section social-media">
            <h3>Connect With Us</h3>
            <div className="social-icons">
              <a href="#"><i className="fab fa-facebook"></i></a>
              <a href="#"><i className="fab fa-twitter"></i></a>
              <a href="https://www.instagram.com/sriaksharahighschool/" target="_blank" rel="noreferrer"><i className="fab fa-instagram"></i></a>
              <a href="https://youtube.com/@krishikasagar9329" target="_blank" rel="noreferrer"><i className="fab fa-youtube"></i></a>
            </div>
          </div>
        </div>
        <div className="footer-bottom">
          <p>&copy; 2025 Sri Akshara High School. All Rights Reserved.</p>
          <div className="developer-branding">
            <img src={vsoftLogo} alt="V Soft Logo" className="developer-logo" />
            <small>
              Designed & Developed by <strong>V Soft</strong><br />
              <a href="tel:9014243908">📞 9014243908</a>
            </small>
          </div>
        </div>
      </footer>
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
