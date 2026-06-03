import { useState } from 'react'
import '../styles/ImageCarousel.css'

function ImageCarousel({ images, title, onImageClick }) {
    const [currentIndex, setCurrentIndex] = useState(0)

    const goToPrevious = () => {
        setCurrentIndex((prevIndex) => 
            prevIndex === 0 ? images.length - 1 : prevIndex - 1
        )
    }

    const goToNext = () => {
        setCurrentIndex((prevIndex) => 
            prevIndex === images.length - 1 ? 0 : prevIndex + 1
        )
    }

    const goToSlide = (index) => {
        setCurrentIndex(index)
    }

    const handleImageClick = () => {
        if (onImageClick) {
            onImageClick(currentIndex)
        }
    }

    return (
        <div className='carousel-container'>
            <div className='carousel-main'>
                <img 
                    src={images[currentIndex]} 
                    alt={`${title} - Image ${currentIndex + 1}`}
                    className='carousel-image'
                    onClick={handleImageClick}
                    style={{ cursor: onImageClick ? 'pointer' : 'default' }}
                />
                {images.length > 1 && (
                    <>
                        <button className='carousel-btn prev' onClick={goToPrevious}>
                            ◀
                        </button>
                        <button className='carousel-btn next' onClick={goToNext}>
                            ▶
                        </button>
                    </>
                )}
            </div>

            {images.length > 1 && (
                <div className='carousel-indicators'>
                    {images.map((_, index) => (
                        <button
                            key={index}
                            className={`indicator ${index === currentIndex ? 'active' : ''}`}
                            onClick={() => goToSlide(index)}
                            aria-label={`Go to image ${index + 1}`}
                        />
                    ))}
                </div>
            )}
        </div>
    )
}

export default ImageCarousel
