import axios from 'axios'

const API_BASE_URL = 'https://sriakshara-backend.onrender.com/api' // Change to your backend URL

export const getAnnouncements = async () => {
  const response = await axios.get(`${API_BASE_URL}/announcements`)
  return response.data
}

export const addAnnouncement = async (text) => {
  const response = await axios.post(`${API_BASE_URL}/announcements`, { text })
  return response.data
}

export const getGalleryImages = async () => {
  const response = await axios.get(`${API_BASE_URL}/gallery`)
  return response.data
}

export const uploadImage = async (formData) => {
  const response = await axios.post(`${API_BASE_URL}/gallery`, formData, {
    headers: {
      'Content-Type': 'multipart/form-data'
    }
  })
  return response.data
}
