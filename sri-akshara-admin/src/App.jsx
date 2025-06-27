// App.jsx  – Marquee ✔ | Gallery ✔ | Exam Timetable ✔
import { useState, useEffect } from 'react';
import axios from 'axios';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Container, Typography, TextField, Button, Grid, Card, CardContent,
  CardMedia, IconButton, Box, CircularProgress, Snackbar, Alert, Paper,
  Tabs, Tab, Select, MenuItem
} from '@mui/material';
import {
  Announcement as AnnouncementIcon,
  Image as ImageIcon,
  EventNote as ExamIcon,
  CloudUpload as UploadIcon,
  Delete as DeleteIcon,
  Save as SaveIcon
} from '@mui/icons-material';
import './App.css';

export default function App() {
  /* ---------- marquee & gallery ---------- */
  const [activeTab, setActiveTab] = useState(0);
  const [marqueeText, setMarqueeText] = useState('');
  const [images, setImages] = useState([]);
  const [imageFile, setImageFile] = useState(null);
  const [imagePreview, setImagePreview] = useState('');
  /* ---------- exam timetable ---------- */
  const [selectedClass, setSelectedClass] = useState('NURSERY');
  const examTypes = [
    'Formative 1', 'Formative 2', 'Formative 3', 'Formative 4',
    'Summative 1', 'Summative 2'
  ];
  const [examType, setExamType] = useState('');
  const [examSubjects, setExamSubjects] = useState([
    { date: '', subject: '', startTime: '', endTime: '' }
  ]);

  /* ---------- misc ---------- */
  const [loading, setLoading] = useState({
    marquee: false, images: false, examTimetable: false
  });
  const [snackbar, setSnackbar] = useState({
    open: false, message: '', severity: 'success'
  });

  /* ---------- initial fetch ---------- */
  useEffect(() => { fetchMarquee(); fetchImages(); }, []);

  /* ---------- marquee ---------- */
  const fetchMarquee = async () => {
    try {
      setLoading(p => ({ ...p, marquee: true }));
      const { data } = await axios.get('https://sriakshara-backend.onrender.com/api/marquee');
      setMarqueeText(data.text);
    } catch { showSnack('Failed to load marquee', 'error'); }
    finally { setLoading(p => ({ ...p, marquee: false })); }
  };
  const saveMarquee = async e => {
    e.preventDefault();
    try {
      setLoading(p => ({ ...p, marquee: true }));
      await axios.post('https://sriakshara-backend.onrender.com/api/marquee', { text: marqueeText });
      showSnack('Marquee updated!');
    } catch { showSnack('Error saving marquee', 'error'); }
    finally { setLoading(p => ({ ...p, marquee: false })); }
  };

  /* ---------- gallery ---------- */
  const fetchImages = async () => {
    try {
      setLoading(p => ({ ...p, images: true }));
      const { data } = await axios.get('https://sriakshara-backend.onrender.com/api/images');
      setImages(data);
    } catch { showSnack('Failed to load images', 'error'); }
    finally { setLoading(p => ({ ...p, images: false })); }
  };
  const onFilePick = e => {
    const file = e.target.files[0];
    if (!file) return;
    setImageFile(file);
    const r = new FileReader();
    r.onloadend = () => setImagePreview(r.result);
    r.readAsDataURL(file);
  };
  const uploadImage = async e => {
    e.preventDefault(); if (!imageFile) return;
    try {
      setLoading(p => ({ ...p, images: true }));
      const fd = new FormData(); fd.append('image', imageFile);
      await axios.post('https://sriakshara-backend.onrender.com/api/images', fd,
        { headers: { 'Content-Type': 'multipart/form-data' } });
      setImageFile(null); setImagePreview(''); fetchImages();
      showSnack('Image uploaded!');
    } catch { showSnack('Upload failed', 'error'); }
    finally { setLoading(p => ({ ...p, images: false })); }
  };
  const deleteImage = async id => {
    try {
      setLoading(p => ({ ...p, images: true }));
      await axios.delete(`https://sriakshara-backend.onrender.com/api/images/${id}`);
      setImages(imgs => imgs.filter(i => i._id !== id));
      showSnack('Image deleted');
    } catch { showSnack('Delete failed', 'error'); }
    finally { setLoading(p => ({ ...p, images: false })); }
  };

  /* ---------- exam timetable ---------- */
  const addRow = () =>
    setExamSubjects(s => [...s, { date: '', subject: '', startTime: '', endTime: '' }]);

  const saveTimetable = async e => {
    e.preventDefault();
    try {
      setLoading(p => ({ ...p, examTimetable: true }));
      await axios.post('https://sriakshara-backend.onrender.com/api/exam-timetable', {
        class: selectedClass, examType, subjects: examSubjects
      });
      showSnack('Timetable saved!');
    } catch { showSnack('Timetable save failed', 'error'); }
    finally { setLoading(p => ({ ...p, examTimetable: false })); }
  };

  const loadTimetable = async cls => {
    if (!cls) return;
    try {
      setLoading(p => ({ ...p, examTimetable: true }));
      const { data } = await axios.get(`https://sriakshara-backend.onrender.com/api/exam-timetable/${cls}`);
      if (data) {
        setExamType(data.examType || '');
        setExamSubjects(data.subjects || [{ date: '', subject: '', startTime: '', endTime: '' }]);
      } else {
        setExamType(''); setExamSubjects([{ date: '', subject: '', startTime: '', endTime: '' }]);
      }
    } catch { showSnack('Failed to load timetable', 'error'); }
    finally { setLoading(p => ({ ...p, examTimetable: false })); }
  };

  /* ---------- helpers ---------- */
  const showSnack = (msg, sev = 'success') =>
    setSnackbar({ open: true, message: msg, severity: sev });
  const closeSnack = () => setSnackbar(s => ({ ...s, open: false }));

  /* ---------- UI ---------- */
  return (
    <div className="admin-app">
      {/* Header */}
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="admin-header">
        <Typography variant="h3">Sri Akshara High School Admin Panel</Typography>
        <Typography>Manage Marquee · Gallery · Exam Timetable</Typography>
      </motion.div>

      <Container maxWidth="lg">
        {/* Tabs */}
        <Paper sx={{ mb: 3 }}>
          <Tabs value={activeTab} onChange={(_, v) => setActiveTab(v)} variant="fullWidth">
            <Tab icon={<AnnouncementIcon />} label="Marquee" />
            <Tab icon={<ImageIcon />} label="Gallery" />
            <Tab icon={<ExamIcon />} label="Exam Timetable" />
          </Tabs>
        </Paper>

        {/* ──────────── Marquee ──────────── */}
        {activeTab === 0 && (
          <Paper elevation={3} sx={{ p: 3 }}>
            <Typography variant="h5" sx={{ mb: 2 }}><AnnouncementIcon/> Marquee Text</Typography>
            <Box component="form" onSubmit={saveMarquee}>
              <TextField
                fullWidth multiline rows={4} label="Marquee Text"
                value={marqueeText} onChange={e => setMarqueeText(e.target.value)} sx={{ mb: 2 }}
              />
              <Button variant="contained" type="submit" startIcon={<SaveIcon />}
                disabled={loading.marquee}>
                {loading.marquee ? <CircularProgress size={24}/> : 'Update'}
              </Button>
            </Box>
          </Paper>
        )}

        {/* ──────────── Gallery ──────────── */}
        {activeTab === 1 && (
          <Paper elevation={3} sx={{ p: 3 }}>
            <Typography variant="h5" sx={{ mb: 2 }}><ImageIcon/> Upload Image</Typography>
            <Box component="form" onSubmit={uploadImage}>
              <input hidden id="file" type="file" accept="image/*" onChange={onFilePick}/>
              <label htmlFor="file">
                <Button startIcon={<UploadIcon/>} component="span" variant="outlined">
                  Select Image
                </Button>
              </label>
              {imagePreview && (
                <Box sx={{ mt: 2, textAlign: 'center' }}>
                  <img src={imagePreview} alt="preview"
                       style={{ maxWidth:'100%', maxHeight:200, borderRadius:8 }}/>
                </Box>
              )}
              <Button variant="contained" type="submit" sx={{ mt: 2 }}
                      disabled={!imageFile || loading.images}>
                {loading.images ? <CircularProgress size={24}/> : 'Upload'}
              </Button>
            </Box>

            <Typography variant="h6" sx={{ mt: 4 }}>Gallery</Typography>
            <Grid container spacing={2} sx={{ mt: 1 }}>
              <AnimatePresence>
                {images.map(img => (
                  <Grid item xs={12} sm={6} md={4} key={img._id}>
                    <Card>
                      <CardMedia
                        component="img" height="180"
                        image={`https://sriakshara-backend.onrender.com/uploads/${img.filename}`} />
                      <CardContent>
                        <Typography variant="body2">
                          {new Date(img.createdAt).toLocaleDateString()}
                        </Typography>
                      </CardContent>
                      <Box textAlign="right">
                        <IconButton onClick={() => deleteImage(img._id)} color="error">
                          <DeleteIcon/>
                        </IconButton>
                      </Box>
                    </Card>
                  </Grid>
                ))}
              </AnimatePresence>
            </Grid>
          </Paper>
        )}

        {/* ──────────── Exam Timetable ──────────── */}
        {activeTab === 2 && (
          <Paper elevation={3} sx={{ p: 3 }}>
            <Typography variant="h5" sx={{ mb: 2 }}><ExamIcon/> Exam Timetable</Typography>

            {/* class + exam type selectors */}
            <Box sx={{ display:'flex', gap: 2, mb: 3 }}>
              <Select fullWidth value={selectedClass}
                      onChange={e => {
                        setSelectedClass(e.target.value);
                        loadTimetable(e.target.value);
                      }}>
                {['NURSERY','LKG','UKG',
                  ...Array.from({length:10},(_,i)=>(i+1).toString())
                ].map(cls => <MenuItem value={cls} key={cls}>{cls}</MenuItem>)}
              </Select>

              <Select fullWidth value={examType}
                      onChange={e => setExamType(e.target.value)} displayEmpty>
                <MenuItem value=""><em>Select Exam Type</em></MenuItem>
                {examTypes.map(t => <MenuItem key={t} value={t}>{t}</MenuItem>)}
              </Select>
            </Box>

            {/* subject rows */}
            <form onSubmit={saveTimetable}>
              {examSubjects.map((row, i) => (
                <Box key={i} sx={{ border: '1px solid #eee', borderRadius: 1, p: 2, mb: 2 }}>
                  <Box sx={{ display:'flex', gap:2, mb:2, flexWrap:'wrap' }}>
                    <TextField
                      type="date" label="Date" InputLabelProps={{ shrink:true }}
                      value={row.date}
                      onChange={e=>{
                        const arr=[...examSubjects]; arr[i].date=e.target.value; setExamSubjects(arr);
                      }} sx={{ flex:1 }} />
                    <TextField
                      label="Subject" value={row.subject}
                      onChange={e=>{
                        const arr=[...examSubjects]; arr[i].subject=e.target.value; setExamSubjects(arr);
                      }} sx={{ flex:2 }} />
                  </Box>
                  <Box sx={{ display:'flex', gap:2 }}>
                    <TextField
                      type="time" label="Start Time" InputLabelProps={{ shrink:true }}
                      value={row.startTime}
                      onChange={e=>{
                        const arr=[...examSubjects]; arr[i].startTime=e.target.value; setExamSubjects(arr);
                      }} fullWidth />
                    <TextField
                      type="time" label="End Time" InputLabelProps={{ shrink:true }}
                      value={row.endTime}
                      onChange={e=>{
                        const arr=[...examSubjects]; arr[i].endTime=e.target.value; setExamSubjects(arr);
                      }} fullWidth />
                  </Box>
                </Box>
              ))}

              <Button onClick={addRow} variant="outlined" sx={{ mr:2 }}>Add Subject</Button>
              <Button type="submit" variant="contained" startIcon={<SaveIcon/>}
                      disabled={loading.examTimetable}>
                {loading.examTimetable ? <CircularProgress size={24}/> : 'Save Timetable'}
              </Button>
            </form>
          </Paper>
        )}
      </Container>

      {/* Snackbar */}
      <Snackbar open={snackbar.open} autoHideDuration={6000} onClose={closeSnack}
                anchorOrigin={{ vertical:'bottom', horizontal:'right' }}>
        <Alert severity={snackbar.severity} onClose={closeSnack}>{snackbar.message}</Alert>
      </Snackbar>
    </div>
  );
}
