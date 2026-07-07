import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { useTranslate } from '../../lib/i18n.jsx'
import { apiRequest } from '../../lib/api.js'
import '../../styles/components/OfferCard.css'
import FlagUnchecked from '../../assets/icons/Flag_alt.svg'
import FlagChecked from '../../assets/icons/Flag_alt_fill.svg'
import PinIcon from '../../assets/icons/Pin_alt.svg'
import Swap from '../../assets/icons/Vertical_swap.svg'

function OfferCard({ id, image, images, title, offered, wanted, location, rating, saved = false }) {
  const t = useTranslate()
  const [isSaved, setIsSaved] = useState(saved)
  const [imgError, setImgError] = useState(false)
  const [mainIndex, setMainIndex] = useState(0)
  const [showUrls, setShowUrls] = useState(false)

  useEffect(() => {
    if (saved) {
      setIsSaved(true)
      return
    }

    const localSaved = localStorage.getItem('favorites')
    if (localSaved) {
      const favorites = JSON.parse(localSaved)
      setIsSaved(favorites.includes(id))
    }
  }, [id, saved])

  const handleSave = async (e) => {
    e.preventDefault()
    e.stopPropagation()

    const token = localStorage.getItem('token')
    if (token) {
      try {
        const data = await apiRequest(`/api/favorites/${id}`, { method: 'POST' })
        setIsSaved(data.favorite)

        const savedFavorites = localStorage.getItem('favorites')
        const favorites = savedFavorites ? JSON.parse(savedFavorites) : []
        const nextFavorites = data.favorite
          ? [...new Set([...favorites, id])]
          : favorites.filter((favId) => favId !== id)

        localStorage.setItem('favorites', JSON.stringify(nextFavorites))
        return
      } catch (err) {
        console.error('Favorite API error', err)
      }
    }

    let favorites = []
    const savedFavorites = localStorage.getItem('favorites')
    if (savedFavorites) {
      favorites = JSON.parse(savedFavorites)
    }

    if (isSaved) {
      favorites = favorites.filter((favId) => favId !== id)
    } else {
      favorites.push(id)
    }

    localStorage.setItem('favorites', JSON.stringify(favorites))
    setIsSaved(!isSaved)
  }

  return (
    <Link to={`/trade-offer/${id}`} className='offer-card-link'>
      <div className='offer-card'>
      <div className='card-image'>
        <img
          src={(!imgError && (images?.[mainIndex] || image)) || 'https://via.placeholder.com/400x300?text=No+image'}
          alt={title}
          onError={() => setImgError(true)}
        />
        {/* rating removed from card UI */}
        <button
          className={`save-btn ${isSaved ? 'saved' : ''}`}
          onClick={handleSave}
          title={isSaved ? 'Remove from favorites' : 'Add to favorites'}
        >
          {isSaved ? <img src={FlagChecked} alt="Remove favorite" style={{ width: 24, height: 24 }} /> : <img src={FlagUnchecked} alt="Add favorite" style={{ width: 24, height: 24 }} />}
        </button>
      </div>
      {images && images.length > 1 && (
        <div className='thumbnail-row'>
          {images.map((src, idx) => (
            <button
              key={idx}
              className={`thumb-btn ${idx === mainIndex ? 'active' : ''}`}
              onClick={(e) => { e.preventDefault(); setMainIndex(idx); setImgError(false) }}
              title={`View image ${idx + 1}`}
            >
              <img src={src} alt={`thumb-${idx}`} />
            </button>
          ))}
        </div>
      )}

      {/* debug URLs removed from production UI */}
      <div className='card-content'>
        <h3>{title}</h3>
        <div className='offer-details'>
          <div className='offer-item'>
            <p className='value'>{offered}</p>
          </div>
          <div className='swap-icon'>
            <img src={Swap} style={{ width: 32, height: 24 }} />
          </div>
          <div className='offer-item'>
            <p className='value'>{wanted}</p>
          </div>
        </div>
        <div className='card-footer'>
          <p className='location'> <img src={PinIcon} style={{ width: 16, height: 16,  }} /> {location || 'Unknown'}</p>
          <div className='contact-btn'>{t('offerCard.makeOffer')}</div>
        </div>
      </div>
      </div>
    </Link>
  )
}

export default OfferCard
