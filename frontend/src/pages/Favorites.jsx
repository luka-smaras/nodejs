import { useState, useEffect } from 'react'
import { useTranslate } from '../lib/i18n.jsx'
import { apiRequest } from '../lib/api.js'
import OfferCard from '../components/ui/OfferCard.jsx'
import '../styles/Favorites.css'

function Favorites() {
  const t = useTranslate()
  const [favorites, setFavorites] = useState([])
  const [favoriteOffers, setFavoriteOffers] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    const token = localStorage.getItem('token')
    if (!token) {
      const saved = localStorage.getItem('favorites')
      if (saved) {
        setFavorites(JSON.parse(saved))
      }
      setLoading(false)
      return
    }

    apiRequest('/api/favorites')
      .then((data) => {
        setFavoriteOffers(data.favorites || [])
      })
      .catch((err) => {
        setError(err.message)
        const saved = localStorage.getItem('favorites')
        if (saved) {
          setFavorites(JSON.parse(saved))
        }
      })
      .finally(() => {
        setLoading(false)
      })
  }, [])

  const displayedOffers = favoriteOffers

  return (
    <main className='favorites-page'>
      <div className='favorites-container'>
        <div className='section-header'>
          <h1>{t('favorites.title')}</h1>
          {loading && <p className='section-note'>{t('home.loading')}</p>}
          {error && <p className='error-message'>{error}</p>}
        </div>

        {displayedOffers.length > 0 ? (
          <div className='favorites-grid'>
            {displayedOffers.map((offer) => (
              <OfferCard
                key={offer.id}
                id={offer.id}
                image={offer.images?.[0] || offer.image}
                title={offer.title}
                offered={offer.offered}
                wanted={offer.wanted}
                location={offer.location}
                rating={offer.rating}
                saved={true}
              />
            ))}
          </div>
        ) : (
          !loading && (
            <div className='no-favorites'>
              <p>{t('favorites.emptyMessage')}</p>
              <p>{t('favorites.emptyHelp')}</p>
            </div>
          )
        )}
      </div>
    </main>
  )
}

export default Favorites
