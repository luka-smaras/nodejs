import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import OfferCard from '../components/ui/OfferCard.jsx'
import { useTranslate } from '../lib/i18n.jsx'
import { apiRequest } from '../lib/api.js'

function MyOffers() {
  const t = useTranslate()
  const [myOffers, setMyOffers] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    apiRequest('/api/offers/mine')
      .then((data) => {
        setMyOffers(data.offers || [])
      })
      .catch((err) => {
        setError(err.message)
      })
      .finally(() => {
        setLoading(false)
      })
  }, [])

  return (
    <main className='main-content'>
      <section className='offers-section'>
        <div className='my-offers-header'>
          <h2>{t('myOffers.title')}</h2>
          <Link to='/create-offer' className='create-offer-btn'>{t('myOffers.createNewOffer')}</Link>
        </div>

        {loading && <p className='section-note'>{t('home.loading')}</p>}
        {error && <p className='error-message'>{error}</p>}

        {!loading && myOffers.length === 0 ? (
          <div className='empty-offers-state'>
            <div className='empty-offers-content'>
              <h3>{t('myOffers.empty')}</h3>
              <p>Start trading by creating your first offer. Share something you'd like to exchange!</p>
              <Link to='/create-offer' className='create-offer-btn-large'>{t('myOffers.createNewOffer')}</Link>
            </div>
          </div>
        ) : (
          <div className='offers-grid'>
            {myOffers.map((offer) => (
              <OfferCard
                key={offer.id}
                id={offer.id}
                image={offer.images?.[0] || offer.image}
                title={offer.title}
                offered={offer.offered}
                wanted={offer.wanted}
                location={offer.location}
                rating={offer.rating}
              />
            ))}
          </div>
        )}
      </section>
    </main>
  )
}

export default MyOffers
