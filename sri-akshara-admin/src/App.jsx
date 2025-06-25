import { useState, useEffect } from 'react';
import axios from 'axios';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Container,
  Typography,
  TextField,
  Button,
  Grid,
  Card,
  CardContent,
  CardMedia, // Added this import
  IconButton,
  Box,
  CircularProgress,
  Snackbar,
  Alert,
  Paper,
  Tabs,
  Tab
} from '@mui/material';
import {
  Delete as DeleteIcon,
  Save as SaveIcon,
  Announcement as AnnouncementIcon,
  Image as ImageIcon,
  CloudUpload as UploadIcon
} from '@mui/icons-material';
import './App.css';

function App() {
  const [activeTab, setActiveTab] = useState(0);
  const [marqueeText, setMarqueeText] = useState('');
  const [images, setImages] = useState([]);
  const [imageFile, setImageFile] = useState(null);
  const [imagePreview, setImagePreview] = useState('');
  const [loading, setLoading] = useState({
    marquee: false,
    images: false
  });
  const [snackbar, setSnackbar] = useState({
    open: false,
    message: '',
    severity: 'success'
  });

  useEffect(() => {
    fetchMarqueeText();
    fetchImages();
  }, []);

  const fetchMarqueeText = async () => {
    try {
      setLoading(prev => ({ ...prev, marquee: true }));
      const response = await axios.get('https://sriakshara-backend.onrender.com/api/marquee');
      setMarqueeText(response.data.text);
      setLoading(prev => ({ ...prev, marquee: false }));
    } catch (error) {
      console.error('Error fetching marquee text:', error);
      setSnackbar({
        open: true,
        message: 'Failed to fetch marquee text',
        severity: 'error'
      });
      setLoading(prev => ({ ...prev, marquee: false }));
    }
  };

  const fetchImages = async () => {
    try {
      setLoading(prev => ({ ...prev, images: true }));
      const response = await axios.get('https://sriakshara-backend.onrender.com/api/images');
      setImages(response.data);
      setLoading(prev => ({ ...prev, images: false }));
    } catch (error) {
      console.error('Error fetching images:', error);
      setSnackbar({
        open: true,
        message: 'Failed to fetch images',
        severity: 'error'
      });
      setLoading(prev => ({ ...prev, images: false }));
    }
  };

  const handleMarqueeSubmit = async (e) => {
    e.preventDefault();
    try {
      setLoading(prev => ({ ...prev, marquee: true }));
      await axios.post('https://sriakshara-backend.onrender.com/api/marquee', { text: marqueeText });
      setSnackbar({
        open: true,
        message: 'Marquee text updated successfully!',
        severity: 'success'
      });
      setLoading(prev => ({ ...prev, marquee: false }));
    } catch (error) {
      console.error('Error updating marquee text:', error);
      setSnackbar({
        open: true,
        message: 'Failed to update marquee text',
        severity: 'error'
      });
      setLoading(prev => ({ ...prev, marquee: false }));
    }
  };

  const handleImageUpload = (e) => {
    const file = e.target.files[0];
    if (file) {
      setImageFile(file);
      const reader = new FileReader();
      reader.onloadend = () => {
        setImagePreview(reader.result);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleImageSubmit = async (e) => {
    e.preventDefault();
    if (!imageFile) return;

    try {
      setLoading(prev => ({ ...prev, images: true }));
      const formData = new FormData();
      formData.append('image', imageFile);

      await axios.post('https://sriakshara-backend.onrender.com/api/images', formData, {
        headers: {
          'Content-Type': 'multipart/form-data'
        }
      });

      setImageFile(null);
      setImagePreview('');
      fetchImages();
      setSnackbar({
        open: true,
        message: 'Image uploaded successfully!',
        severity: 'success'
      });
      setLoading(prev => ({ ...prev, images: false }));
    } catch (error) {
      console.error('Error uploading image:', error);
      setSnackbar({
        open: true,
        message: 'Failed to upload image',
        severity: 'error'
      });
      setLoading(prev => ({ ...prev, images: false }));
    }
  };

   const handleDeleteImage = async (id) => {
  try {
    setLoading(prev => ({ ...prev, images: true }));
    
    const response = await axios.delete(`https://sriakshara-backend.onrender.com/api/images/${id}`);
    
    if (response.status === 200) {
      setImages(prev => prev.filter(img => img._id !== id));
      setSnackbar({
        open: true,
        message: 'Image deleted successfully',
        severity: 'success'
      });
    }
  } catch (error) {
    console.error('Error deleting image:', error);
    setSnackbar({
      open: true,
      message: error.response?.data?.message || 'Failed to delete image',
      severity: 'error'
    });
  } finally {
    setLoading(prev => ({ ...prev, images: false }));
  }
};

  const handleCloseSnackbar = () => {
    setSnackbar(prev => ({ ...prev, open: false }));
  };

  const handleTabChange = (event, newValue) => {
    setActiveTab(newValue);
  };

  return (
    <div className="admin-app">
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.5 }}
        className="admin-header"
      >
        <Typography variant="h3" component="h1" className="admin-title">
          Sri Akshara High School Admin Panel
        </Typography>
        <Typography variant="subtitle1" className="admin-subtitle">
          Manage Marquee and Gallery Content
        </Typography>
      </motion.div>

      <Container maxWidth="lg" className="admin-container">
        <Paper elevation={3} className="tabs-paper">
          <Tabs
            value={activeTab}
            onChange={handleTabChange}
            variant="fullWidth"
            indicatorColor="primary"
            textColor="primary"
          >
            <Tab label="Marquee Text" icon={<AnnouncementIcon />} />
            <Tab label="Gallery Images" icon={<ImageIcon />} />
          </Tabs>
        </Paper>

        {activeTab === 0 && (
          <motion.div
            initial={{ y: 20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ duration: 0.5 }}
          >
            <Paper elevation={3} className="form-paper">
              <Typography variant="h5" component="h2" className="form-title">
                <AnnouncementIcon fontSize="large" /> Update Marquee Text
              </Typography>
              
              <Box component="form" onSubmit={handleMarqueeSubmit} className="admin-form">
                <TextField
                  fullWidth
                  label="Marquee Text"
                  value={marqueeText}
                  onChange={(e) => setMarqueeText(e.target.value)}
                  required
                  multiline
                  rows={4}
                  variant="outlined"
                  margin="normal"
                />
                <Button
                  type="submit"
                  variant="contained"
                  color="primary"
                  size="large"
                  className="submit-button"
                  startIcon={<SaveIcon />}
                  disabled={loading.marquee}
                >
                  {loading.marquee ? <CircularProgress size={24} /> : 'Update Marquee'}
                </Button>
              </Box>
            </Paper>
          </motion.div>
        )}

        {activeTab === 1 && (
          <motion.div
            initial={{ y: 20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ duration: 0.5 }}
          >
            <Paper elevation={3} className="form-paper">
              <Typography variant="h5" component="h2" className="form-title">
                <ImageIcon fontSize="large" /> Upload New Image
              </Typography>
              
              <Box component="form" onSubmit={handleImageSubmit} className="admin-form">
                <input
                  accept="image/*"
                  style={{ display: 'none' }}
                  id="image-upload"
                  type="file"
                  onChange={handleImageUpload}
                />
                <label htmlFor="image-upload">
                  <Button
                    variant="outlined"
                    component="span"
                    fullWidth
                    startIcon={<UploadIcon />}
                    sx={{ mb: 2 }}
                  >
                    Select Image
                  </Button>
                </label>
                {imagePreview && (
                  <Box sx={{ width: '100%', mb: 2, textAlign: 'center' }}>
                    <img 
                      src={imagePreview} 
                      alt="Preview" 
                      style={{ 
                        maxHeight: '200px',
                        maxWidth: '100%',
                        borderRadius: '8px',
                        border: '1px solid #ddd'
                      }}
                    />
                  </Box>
                )}
                <Button
                  type="submit"
                  variant="contained"
                  color="primary"
                  size="large"
                  className="submit-button"
                  startIcon={<UploadIcon />}
                  disabled={!imageFile || loading.images}
                >
                  {loading.images ? <CircularProgress size={24} /> : 'Upload Image'}
                </Button>
              </Box>
            </Paper>

            <Typography variant="h5" component="h2" className="list-title" sx={{ mt: 4 }}>
              Gallery Images
            </Typography>
            
            {loading.images ? (
              <Box className="loading-container">
                <CircularProgress size={60} thickness={4} />
                <Typography variant="h6" mt={2}>
                  Loading images...
                </Typography>
              </Box>
            ) : (
              <Grid container spacing={3} className="image-grid">
                <AnimatePresence>
                  {images.map((image) => (
                    <Grid
                      item
                      xs={12}
                      sm={6}
                      md={4}
                      key={image._id}
                      component={motion.div}
                      layout
                      initial={{ opacity: 0, scale: 0.9 }}
                      animate={{ opacity: 1, scale: 1 }}
                      exit={{ opacity: 0, scale: 0.9 }}
                      transition={{ duration: 0.3 }}
                    >
                      <Card className="image-card">
                        <CardMedia
                          component="img"
                          height="200"
                          image={`https://sriakshara-backend.onrender.com/uploads/${image.filename}`}
                          alt="Gallery image"
                          className="card-media"
                          sx={{ objectFit: 'cover' }}
                        />
                        <CardContent>
                          <Typography variant="body2" color="text.secondary">
                            Uploaded: {new Date(image.createdAt).toLocaleDateString()}
                          </Typography>
                        </CardContent>
                        <Box className="card-actions">
                          <IconButton
                            aria-label="delete"
                            onClick={() => handleDeleteImage(image._id)}
                            color="error"
                            className="delete-button"
                          >
                            <DeleteIcon />
                          </IconButton>
                        </Box>
                      </Card>
                    </Grid>
                  ))}
                </AnimatePresence>
              </Grid>
            )}
          </motion.div>
        )}
      </Container>

      <Snackbar
        open={snackbar.open}
        autoHideDuration={6000}
        onClose={handleCloseSnackbar}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
      >
        <Alert
          onClose={handleCloseSnackbar}
          severity={snackbar.severity}
          sx={{ width: '100%' }}
        >
          {snackbar.message}
        </Alert>
      </Snackbar>
    </div>
  );
}

export default App;
