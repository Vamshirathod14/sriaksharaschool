import { useState, useEffect } from 'react'
import { getGalleryImages, uploadImage } from '../utils/api'
import ImageUploader from './ImageUploader'

export default function GalleryManager() {
  const [images, setImages] = useState([])
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    fetchImages()
  }, [])

  const fetchImages = async () => {
    setIsLoading(true)
    try {
      const data = await getGalleryImages()
      setImages(data)
    } catch (error) {
      console.error('Error fetching images:', error)
    } finally {
      setIsLoading(false)
    }
  }

  const handleUploadSuccess = () => {
    fetchImages()
  }

  return (
    <div className="gallery-manager">
      <h3>Manage Gallery Images</h3>
      <ImageUploader onUploadSuccess={handleUploadSuccess} />

      <div className="gallery-grid">
        <h4>Current Gallery Images</h4>
        {isLoading ? (
          <p>Loading...</p>
        ) : images.length === 0 ? (
          <p>No images in gallery</p>
        ) : (
          <div className="images-container">
            {images.map((image) => (
              <div key={image._id} className="gallery-item">
                <img src={image.url} alt={image.caption || 'Gallery image'} />
                <p>{image.caption || 'No caption'}</p>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}