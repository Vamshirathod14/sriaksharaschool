import { useState } from 'react'
import { uploadImage } from '../utils/api'

export default function ImageUploader({ onUploadSuccess }) {
  const [file, setFile] = useState(null)
  const [caption, setCaption] = useState('')
  const [isUploading, setIsUploading] = useState(false)

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!file) return

    setIsUploading(true)
    try {
      const formData = new FormData()
      formData.append('image', file)
      formData.append('caption', caption)
      
      await uploadImage(formData)
      setFile(null)
      setCaption('')
      onUploadSuccess()
    } catch (error) {
      console.error('Error uploading image:', error)
    } finally {
      setIsUploading(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="image-uploader">
      <div className="form-group">
        <label>Select Image:</label>
        <input 
          type="file" 
          onChange={(e) => setFile(e.target.files[0])} 
          accept="image/*"
          required
        />
      </div>
      <div className="form-group">
        <label>Caption (optional):</label>
        <input
          type="text"
          value={caption}
          onChange={(e) => setCaption(e.target.value)}
          placeholder="Enter image caption..."
        />
      </div>
      <button type="submit" disabled={isUploading}>
        {isUploading ? 'Uploading...' : 'Upload Image'}
      </button>
    </form>
  )
}