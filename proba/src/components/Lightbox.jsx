import { useState } from 'react'
import '../styles/Lightbox.css'

function Lightbox({ images, currentIndex, onClose }) {
  const [index, setIndex] = useState(currentIndex)

  const goToPrevious = () => {
    setIndex(index === 0 ? images.length - 1 : index - 1)
  }

  const goToNext = () => {
    setIndex(index === images.length - 1 ? 0 : index + 1)
  }

  const handleBackdropClick = (e) => {
    if (e.target === e.currentTarget) {
      onClose()
    }
  }

  return (
    <div className='lightbox-backdrop' onClick={handleBackdropClick}>
      <div className='lightbox-container'>
        <button className='close-btn' onClick={onClose}>✕</button>
        
        <div className='lightbox-image-wrapper'>
          <img src={images[index]} alt={`Gallery view ${index + 1}`} />
        </div>

        <button className='nav-btn prev-btn' onClick={goToPrevious}>‹</button>
        <button className='nav-btn next-btn' onClick={goToNext}>›</button>

        <div className='lightbox-counter'>
          {index + 1} / {images.length}
        </div>

        <div className='lightbox-thumbnails'>
          {images.map((image, i) => (
            <img
              key={i}
              src={image}
              alt={`Thumbnail ${i + 1}`}
              className={`thumbnail ${i === index ? 'active' : ''}`}
              onClick={() => setIndex(i)}
            />
          ))}
        </div>
      </div>
    </div>
  )
}

export default Lightbox
