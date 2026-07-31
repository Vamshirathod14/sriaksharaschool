import React, { useState, useEffect, createContext, useContext } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate, Outlet, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Container, Typography, TextField, Button, Grid, Card, CardContent,
  CardMedia, IconButton, Box, CircularProgress, Snackbar, Alert, Paper,
  Tabs, Tab, Select, MenuItem, Dialog, DialogActions, DialogContent,
  DialogContentText, DialogTitle, List, ListItem
} from '@mui/material';
import {
  Announcement as AnnouncementIcon,
  Image as ImageIcon,
  EventNote as ExamIcon,
  Event as EventIcon,
  CloudUpload as UploadIcon,
  Delete as DeleteIcon,
  Save as SaveIcon,
  Logout as LogoutIcon
} from '@mui/icons-material';
import QuestionAnswerIcon from '@mui/icons-material/QuestionAnswer';
import './App.css';

// Create Auth Context
const AuthContext = createContext();

// Auth Provider Component
const AuthProvider = ({ children }) => {
  const [authState, setAuthState] = useState({
    isAuthenticated: false,
    isLoading: true
  });

  useEffect(() => {
    const verifyToken = async () => {
      const token = localStorage.getItem('token');
      if (!token) {
        setAuthState({ isAuthenticated: false, isLoading: false });
        return;
      }

      try {
        await axios.get('https://sriakshara-backend-edkl.onrender.com/api/auth/verify', {
          headers: { Authorization: `Bearer ${token}` }
        });
        setAuthState({ isAuthenticated: true, isLoading: false });
      } catch (error) {
        localStorage.removeItem('token');
        setAuthState({ isAuthenticated: false, isLoading: false });
      }
    };

    verifyToken();
  }, []);

  const setAuth = (isAuthenticated) => {
    setAuthState({ ...authState, isAuthenticated });
  };

  return (
    <AuthContext.Provider value={{ ...authState, setAuth }}>
      {children}
    </AuthContext.Provider>
  );
};

// Protected Route Component
const ProtectedRoute = ({ children }) => {
  const { isAuthenticated, isLoading } = useContext(AuthContext);
  const navigate = useNavigate();

  useEffect(() => {
    if (!isLoading && !isAuthenticated) {
      navigate('/login');
    }
  }, [isAuthenticated, isLoading, navigate]);

  if (isLoading) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100vh' }}>
        <CircularProgress />
      </Box>
    );
  }

  return isAuthenticated ? (children ? children : <Outlet />) : <Navigate to="/login" replace />;
};

// Login Component
const Login = () => {
  const [credentials, setCredentials] = useState({
    email: '',
    password: ''
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const { setAuth } = useContext(AuthContext);
  const navigate = useNavigate();

  const handleChange = (e) => {
    setCredentials({
      ...credentials,
      [e.target.name]: e.target.value
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      const response = await axios.post(
        'https://sriakshara-backend-edkl.onrender.com/api/auth/login', 
        credentials
      );
      
      localStorage.setItem('token', response.data.token);
      setAuth(true);
      navigate('/admin');
    } catch (err) {
      setError(err.response?.data?.message || 'Login failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Container maxWidth="xs" sx={{ mt: 8 }}>
      <Paper elevation={3} sx={{ p: 4 }}>
        <Typography variant="h4" align="center" gutterBottom>
          Admin Login
        </Typography>
        
        {error && (
          <Alert severity="error" sx={{ mb: 2 }}>
            {error}
          </Alert>
        )}

        <form onSubmit={handleSubmit}>
          <TextField
            fullWidth
            label="Email"
            name="email"
            type="email"
            value={credentials.email}
            onChange={handleChange}
            margin="normal"
            required
          />
          
          <TextField
            fullWidth
            label="Password"
            name="password"
            type="password"
            value={credentials.password}
            onChange={handleChange}
            margin="normal"
            required
          />
          
          <Button
            type="submit"
            fullWidth
            variant="contained"
            color="primary"
            disabled={loading}
            sx={{ mt: 3, mb: 2 }}
          >
            {loading ? <CircularProgress size={20} /> : 'Login'}
          </Button>
        </form>
      </Paper>
    </Container>
  );
};

// Main App Component
function App() {
  /* ---------- states ---------- */
  const [activeTab, setActiveTab] = useState(0);
  const { isAuthenticated, setAuth } = useContext(AuthContext);
  
  // Marquee
  const [marqueeText, setMarqueeText] = useState('');
  
  // Gallery
  const [images, setImages] = useState([]);
  const [imageFile, setImageFile] = useState(null);
  const [imagePreview, setImagePreview] = useState('');

  //Gk Question
  const [gkQuestion, setGKQuestion] = useState('');
  const [gkAnswer, setGKAnswer] = useState('');
  
  // Exam Timetable
  const [selectedClass, setSelectedClass] = useState('');
   const examTypes = [
  'Formative Assessment - 1',
  'Formative Assessment - 2',
  'Formative Assessment - 3',
  'Formative Assessment - 4',
  'Pre Summative Assessment - 1',
  'Summative Assessment - 1',
  'Pre Summative Assessment - 2',
  'Summative Assessment - 2'
];
  const [examType, setExamType] = useState('');
  const [examSubjects, setExamSubjects] = useState([
    { date: '', subject: '', startTime: '', endTime: '' }
  ]);
  const [currentTimetableId, setCurrentTimetableId] = useState(null);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  
  // Events
  const [events, setEvents] = useState([
    { title: '', date: '', description: '' },
    { title: '', date: '', description: '' }
  ]);

  /* ---------- loading & notifications ---------- */
  const [loading, setLoading] = useState({
    marquee: false, images: false, examTimetable: false, 
    deleteTimetable: false, events: false,gkQuestion: false
  });
  const [snackbar, setSnackbar] = useState({
    open: false, message: '', severity: 'success'
  });

  const navigate = useNavigate();

  /* ---------- initial fetch ---------- */
  useEffect(() => { 
    if (!isAuthenticated) return;
    
    fetchMarquee(); 
    fetchImages(); 
    fetchEvents();
    fetchCurrentGKQuestion(); 
  }, [isAuthenticated, navigate]);

  /* ---------- authentication functions ---------- */
  const handleLogout = () => {
    localStorage.removeItem('token');
    setAuth(false);
    navigate('/login');
  };

  /* ---------- marquee functions ---------- */
  const fetchMarquee = async () => {
    try {
      setLoading(p => ({ ...p, marquee: true }));
      const { data } = await axios.get('https://sriakshara-backend-edkl.onrender.com/api/marquee');
      setMarqueeText(data.text);
    } catch { showSnack('Failed to load marquee', 'error'); }
    finally { setLoading(p => ({ ...p, marquee: false })); }
  };

  const saveMarquee = async e => {
    e.preventDefault();
    try {
      setLoading(p => ({ ...p, marquee: true }));
      await axios.post('https://sriakshara-backend-edkl.onrender.com/api/marquee', { text: marqueeText });
      showSnack('Marquee updated!');
    } catch { showSnack('Error saving marquee', 'error'); }
    finally { setLoading(p => ({ ...p, marquee: false })); }
  };

  /* ---------- gallery functions ---------- */
  const onFilePick = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    
    if (!file.type.match('image.*')) {
      showSnack('Please select an image file', 'error');
      return;
    }

    setImageFile(file);
    const reader = new FileReader();
    reader.onloadend = () => {
      setImagePreview(reader.result);
    };
    reader.readAsDataURL(file);
  };

  const fetchImages = async () => {
    try {
      setLoading(p => ({ ...p, images: true }));
      const { data } = await axios.get('https://sriakshara-backend-edkl.onrender.com/api/images');
      setImages(data);
    } catch { showSnack('Failed to load images', 'error'); }
    finally { setLoading(p => ({ ...p, images: false })); }
  };

  const uploadImage = async e => {
    e.preventDefault(); 
    if (!imageFile) {
      showSnack('Please select an image first', 'error');
      return;
    }

    try {
      setLoading(p => ({ ...p, images: true }));
      const fd = new FormData(); 
      fd.append('image', imageFile);
      
      await axios.post('https://sriakshara-backend-edkl.onrender.com/api/images', fd, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      
      setImageFile(null); 
      setImagePreview(''); 
      await fetchImages();
      showSnack('Image uploaded successfully!');
    } catch (err) { 
      console.error('Upload error:', err);
      showSnack('Upload failed. Please try again.', 'error'); 
    } finally { 
      setLoading(p => ({ ...p, images: false })); 
    }
  };

  const deleteImage = async id => {
    try {
      setLoading(p => ({ ...p, images: true }));
      await axios.delete(`https://sriakshara-backend-edkl.onrender.com/api/images/${id}`);
      setImages(images.filter(i => i._id !== id));
      showSnack('Image deleted');
    } catch (err) { 
      console.error('Delete error:', err);
      showSnack('Delete failed', 'error'); 
    } finally { 
      setLoading(p => ({ ...p, images: false })); 
    }
  };
/* ----gk question */
const fetchCurrentGKQuestion = async () => {
  try {
    setLoading(prev => ({ ...prev, gkQuestion: true }));
    const { data } = await axios.get('https://sriakshara-backend-edkl.onrender.com/api/gk-question');
    if (data) {
      setGKQuestion(data.question || '');
      setGKAnswer(data.answer || '');
    }
  } catch (err) {
    showSnack('Failed to load current GK question', 'error');
  } finally {
    setLoading(prev => ({ ...prev, gkQuestion: false }));
  }
};
  /* ---------- exam timetable functions ---------- */
  const addRow = () =>
    setExamSubjects(s => [...s, { date: '', subject: '', startTime: '', endTime: '' }]);

  const saveTimetable = async e => {
    e.preventDefault();
    try {
      setLoading(p => ({ ...p, examTimetable: true }));
      const response = await axios.post('https://sriakshara-backend-edkl.onrender.com/api/exam-timetable', {
        class: selectedClass, 
        examType, 
        subjects: examSubjects
      });
      setCurrentTimetableId(response.data._id);
      showSnack('Timetable saved!');
      loadTimetable(selectedClass);
    } catch { 
      showSnack('Timetable save failed', 'error'); 
    } finally { 
      setLoading(p => ({ ...p, examTimetable: false })); 
    }
  };

  const loadTimetable = async (cls) => {
    if (!cls) return;
    try {
      setLoading(p => ({ ...p, examTimetable: true }));
      const { data } = await axios.get(`https://sriakshara-backend-edkl.onrender.com/api/exam-timetable/${cls}`);
      if (data) {
        setCurrentTimetableId(data._id);
        setExamType(data.examType || '');
        setExamSubjects(data.subjects || [{ date: '', subject: '', startTime: '', endTime: '' }]);
      } else {
        setCurrentTimetableId(null);
        setExamType('');
        setExamSubjects([{ date: '', subject: '', startTime: '', endTime: '' }]);
      }
    } catch { 
      showSnack('Failed to load timetable', 'error'); 
    } finally { 
      setLoading(p => ({ ...p, examTimetable: false })); 
    }
  };

  const deleteTimetable = async () => {
    if (!currentTimetableId) return;
    try {
      setLoading(p => ({ ...p, deleteTimetable: true }));
      await axios.delete(`https://sriakshara-backend-edkl.onrender.com/api/exam-timetable/${currentTimetableId}`);
      showSnack('Timetable deleted successfully');
      setCurrentTimetableId(null);
      setExamType('');
      setExamSubjects([{ date: '', subject: '', startTime: '', endTime: '' }]);
    } catch { 
      showSnack('Failed to delete timetable', 'error'); 
    } finally { 
      setLoading(p => ({ ...p, deleteTimetable: false })); 
      setDeleteDialogOpen(false);
    }
  };

  /* ---------- events functions ---------- */
  const fetchEvents = async () => {
    try {
      setLoading(p => ({ ...p, events: true }));
      const { data } = await axios.get('https://sriakshara-backend-edkl.onrender.com/api/events');
      if (data && data.length > 0) {
        const filledEvents = [...data];
        while (filledEvents.length < 2) {
          filledEvents.push({ title: '', date: '', description: '' });
        }
        setEvents(filledEvents.slice(0, 2));
      }
    } catch { showSnack('Failed to load events', 'error'); }
    finally { setLoading(p => ({ ...p, events: false })); }
  };

  const saveEvents = async e => {
    e.preventDefault();
    try {
      setLoading(p => ({ ...p, events: true }));
      await axios.post('https://sriakshara-backend-edkl.onrender.com/api/events', { events });
      showSnack('Events updated!');
    } catch { showSnack('Error saving events', 'error'); }
    finally { setLoading(p => ({ ...p, events: false })); }
  };

  const handleEventChange = (index, field, value) => {
    const updatedEvents = [...events];
    updatedEvents[index][field] = value;
    setEvents(updatedEvents);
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
        <Typography>Manage Marquee · Gallery · Exam Timetable · Events</Typography>
        {isAuthenticated && (
          <Button 
            variant="outlined" 
            color="error" 
            startIcon={<LogoutIcon />}
            onClick={handleLogout}
            sx={{ mt: 2 }}
          >
            Logout
          </Button>
        )}
      </motion.div>

      <Container maxWidth="lg">
        {/* Tabs */}
        <Paper sx={{ mb: 3 }}>
          <Tabs value={activeTab} onChange={(_, v) => setActiveTab(v)} variant="fullWidth">
            <Tab icon={<AnnouncementIcon />} label="Marquee" />
            <Tab icon={<ImageIcon />} label="Gallery" />
            <Tab icon={<ExamIcon />} label="Exam Timetable" />
            <Tab icon={<EventIcon />} label="Events" />
            <Tab icon={<QuestionAnswerIcon />} label="GK Question" />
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
              <input 
                hidden 
                id="file-upload" 
                type="file" 
                accept="image/*" 
                onChange={onFilePick}
              />
              <label htmlFor="file-upload">
                <Button 
                  startIcon={<UploadIcon/>} 
                  component="span" 
                  variant="outlined"
                  sx={{ mr: 2 }}
                >
                  Select Image
                </Button>
              </label>
              
              {imagePreview && (
                <Box sx={{ mt: 2, mb: 2, textAlign: 'center' }}>
                  <img 
                    src={imagePreview} 
                    alt="preview"
                    style={{ 
                      maxWidth: '100%', 
                      maxHeight: 200, 
                      borderRadius: 8,
                      border: '1px solid #ddd'
                    }}
                  />
                </Box>
              )}
              
              <Button 
                variant="contained" 
                type="submit" 
                sx={{ mt: 2 }}
                disabled={!imageFile || loading.images}
              >
                {loading.images ? <CircularProgress size={24}/> : 'Upload Image'}
              </Button>
            </Box>

            <Typography variant="h6" sx={{ mt: 4, mb: 2 }}>Gallery</Typography>
            {images.length === 0 ? (
              <Typography variant="body1" sx={{ textAlign: 'center', color: 'text.secondary' }}>
                No images uploaded yet
              </Typography>
            ) : (
              <Grid container spacing={2}>
                <AnimatePresence>
                  {images.map(img => (
                    <Grid item xs={12} sm={6} md={4} key={img._id}>
                      <Card sx={{ height: '100%' }}>
                        <CardMedia
                          component="img"
                          height="180"
                          image={`https://sriakshara-backend.onrender.com/uploads/${img.filename}`}
                          alt={img.originalName}
                          sx={{ objectFit: 'cover' }}
                        />
                        <CardContent>
                          <Typography variant="body2" color="text.secondary">
                            {new Date(img.createdAt).toLocaleDateString()}
                          </Typography>
                        </CardContent>
                        <Box sx={{ display: 'flex', justifyContent: 'flex-end', p: 1 }}>
                          <IconButton 
                            onClick={() => deleteImage(img._id)} 
                            color="error"
                            disabled={loading.images}
                          >
                            {loading.images ? (
                              <CircularProgress size={24} />
                            ) : (
                              <DeleteIcon />
                            )}
                          </IconButton>
                        </Box>
                      </Card>
                    </Grid>
                  ))}
                </AnimatePresence>
              </Grid>
            )}
          </Paper>
        )}

        {/* ──────────── Exam Timetable ──────────── */}
        {activeTab === 2 && (
          <Paper elevation={3} sx={{ p: 3 }}>
            <Typography variant="h5" sx={{ mb: 2 }}><ExamIcon /> Exam Timetable</Typography>
            <Box sx={{ display: 'flex', gap: 2, mb: 3 }}>
              <Select fullWidth displayEmpty value={selectedClass}
                onChange={e => {
                  setSelectedClass(e.target.value);
                  loadTimetable(e.target.value);
                }}>
                <MenuItem value=""><em>Select Class</em></MenuItem>
                {['NURSERY', 'LKG', 'UKG',
                  ...Array.from({ length: 10 }, (_, i) => (i + 1).toString())
                ].map(cls => <MenuItem value={cls} key={cls}>{cls}</MenuItem>)}
              </Select>

              <Select fullWidth value={examType}
                onChange={e => setExamType(e.target.value)} displayEmpty>
                <MenuItem value=""><em>Select Exam Type</em></MenuItem>
                {examTypes.map(t => <MenuItem key={t} value={t}>{t}</MenuItem>)}
              </Select>
            </Box>

            <form onSubmit={saveTimetable}>
              {examSubjects.map((row, i) => (
                <Box key={i} sx={{ border: '1px solid #eee', borderRadius: 1, p: 2, mb: 2, position: 'relative' }}>
                  <IconButton
                    onClick={() => {
                      const updated = examSubjects.filter((_, index) => index !== i);
                      setExamSubjects(updated);
                    }}
                    sx={{ position: 'absolute', top: 8, right: 8 }}
                    color="error"
                  >
                    <DeleteIcon />
                  </IconButton>

                  <Box sx={{ display: 'flex', gap: 2, mb: 2, flexWrap: 'wrap' }}>
                    <TextField
                      type="date" label="Date" InputLabelProps={{ shrink: true }}
                      value={row.date}
                      onChange={e => {
                        const arr = [...examSubjects]; arr[i].date = e.target.value; setExamSubjects(arr);
                      }} sx={{ flex: 1 }} />
                    <TextField
                      label="Subject" value={row.subject}
                      onChange={e => {
                        const arr = [...examSubjects]; arr[i].subject = e.target.value; setExamSubjects(arr);
                      }} sx={{ flex: 2 }} />
                  </Box>

                  <Box sx={{ display: 'flex', gap: 2, mb: 2, flexWrap: 'wrap' }}>
                    <TextField
                      type="time" label="Start Time" InputLabelProps={{ shrink: true }}
                      value={row.startTime}
                      onChange={e => {
                        const arr = [...examSubjects]; arr[i].startTime = e.target.value; setExamSubjects(arr);
                      }} sx={{ flex: 1, minWidth: 150 }} />

                    <TextField
                      type="time" label="End Time" InputLabelProps={{ shrink: true }}
                      value={row.endTime}
                      onChange={e => {
                        const arr = [...examSubjects]; arr[i].endTime = e.target.value; setExamSubjects(arr);
                      }} sx={{ flex: 1, minWidth: 150 }} />

                    <TextField
                      type="number" label="Max Marks"
                      value={row.maxMarks || ''}
                      onChange={e => {
                        const arr = [...examSubjects]; arr[i].maxMarks = e.target.value; setExamSubjects(arr);
                      }} sx={{ flex: 1, minWidth: 120 }} />

                    <TextField
                      type="number" label="Min Marks"
                      value={row.minMarks || ''}
                      onChange={e => {
                        const arr = [...examSubjects]; arr[i].minMarks = e.target.value; setExamSubjects(arr);
                      }} sx={{ flex: 1, minWidth: 120 }} />
                  </Box>
                </Box>
              ))}

              <Button onClick={addRow} variant="outlined" sx={{ mr: 2 }}>Add Subject</Button>
              <Button type="submit" variant="contained" startIcon={<SaveIcon />}
                disabled={loading.examTimetable}>
                {loading.examTimetable ? <CircularProgress size={24} /> : 'Save Timetable'}
              </Button>
              {currentTimetableId && (
                <Button 
                  onClick={() => setDeleteDialogOpen(true)} 
                  color="error" 
                  variant="outlined" 
                  sx={{ ml: 2 }}
                  disabled={loading.deleteTimetable}
                >
                  Delete Timetable
                </Button>
              )}
            </form>
          </Paper>
        )}

        {/* ──────────── Events ──────────── */}
        {activeTab === 3 && (
          <Paper elevation={3} sx={{ p: 3 }}>
            <Typography variant="h5" sx={{ mb: 2 }}><EventIcon /> Upcoming Events</Typography>
            <Box component="form" onSubmit={saveEvents}>
              <List>
                {events.map((event, index) => (
                  <ListItem key={index} sx={{ mb: 3, border: '1px solid #eee', borderRadius: 1, p: 3 }}>
                    <Box sx={{ width: '100%' }}>
                      <Box sx={{ display: 'flex', gap: 2, mb: 2 }}>
                        <TextField
                          fullWidth
                          label="Event Title"
                          value={event.title}
                          onChange={(e) => handleEventChange(index, 'title', e.target.value)}
                        />
                        <TextField
                          fullWidth
                          type="date"
                          label="Event Date"
                          InputLabelProps={{ shrink: true }}
                          value={event.date}
                          onChange={(e) => handleEventChange(index, 'date', e.target.value)}
                        />
                      </Box>
                      <TextField
                        fullWidth
                        multiline
                        rows={3}
                        label="Event Description"
                        value={event.description}
                        onChange={(e) => handleEventChange(index, 'description', e.target.value)}
                      />
                    </Box>
                  </ListItem>
                ))}
              </List>
              <Button 
                type="submit" 
                variant="contained" 
                startIcon={<SaveIcon />}
                disabled={loading.events}
              >
                {loading.events ? <CircularProgress size={24} /> : 'Save Events'}
              </Button>
            </Box>
          </Paper>
        
        )}
        {/*Add the GK Question tab content*/}
 {activeTab === 4 && (
  <Paper elevation={3} sx={{ p: 3 }}>
    <Typography variant="h5" sx={{ mb: 2 }}><QuestionAnswerIcon /> Daily GK Question</Typography>
    <Box component="form" onSubmit={async (e) => {
      e.preventDefault();
      try {
        setLoading(prev => ({ ...prev, gkQuestion: true }));
        await axios.post('https://sriakshara-backend.onrender.com/api/gk-question', {
          question: gkQuestion,
          answer: gkAnswer
        });
        showSnack('GK Question updated!');
      } catch (err) {
        showSnack('Error saving question', 'error');
      } finally {
        setLoading(prev => ({ ...prev, gkQuestion: false }));
      }
    }}>
      <TextField
        fullWidth
        label="Question"
        value={gkQuestion}
        onChange={(e) => setGKQuestion(e.target.value)}
        sx={{ mb: 2 }}
        multiline
        rows={2}
      />
      <TextField
        fullWidth
        label="Answer"
        value={gkAnswer}
        onChange={(e) => setGKAnswer(e.target.value)}
        sx={{ mb: 2 }}
        multiline
        rows={3}
      />
      <Button 
        type="submit" 
        variant="contained" 
        startIcon={loading.gkQuestion ? <CircularProgress size={20} /> : <SaveIcon />}
        disabled={loading.gkQuestion}
      >
        {loading.gkQuestion ? 'Saving...' : 'Save Question'}
      </Button>
    </Box>
  </Paper>
)}
      </Container>

      {/* Delete Confirmation Dialog */}
      <Dialog
        open={deleteDialogOpen}
        onClose={() => setDeleteDialogOpen(false)}
        aria-labelledby="alert-dialog-title"
        aria-describedby="alert-dialog-description"
      >
        <DialogTitle id="alert-dialog-title">Delete Timetable</DialogTitle>
        <DialogContent>
          <DialogContentText id="alert-dialog-description">
            Are you sure you want to delete this timetable? This action cannot be undone.
          </DialogContentText>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setDeleteDialogOpen(false)}>Cancel</Button>
          <Button onClick={deleteTimetable} color="error" autoFocus>
            Delete
          </Button>
        </DialogActions>
      </Dialog>

      {/* Snackbar */}
      <Snackbar open={snackbar.open} autoHideDuration={6000} onClose={closeSnack}
                anchorOrigin={{ vertical:'bottom', horizontal:'right' }}>
        <Alert severity={snackbar.severity} onClose={closeSnack}>{snackbar.message}</Alert>
      </Snackbar>
    </div>
  );
}

// App Wrapper with Routes
function AppWrapper() {
  return (
    <AuthProvider>
      <Router basename="/">
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route element={<ProtectedRoute />}>
            <Route path="/" element={<Navigate to="/admin" replace />} />
            <Route path="/admin" element={<App />} />
          </Route>
          <Route path="*" element={<Navigate to="/login" replace />} />
        </Routes>
      </Router>
    </AuthProvider>
  );
}

export default AppWrapper;
