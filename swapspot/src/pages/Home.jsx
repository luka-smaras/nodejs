import { useEffect, useState } from 'react'
import OfferCard from '../components/ui/OfferCard.jsx'
import { useTranslate } from '../lib/i18n.jsx'
import { apiRequest } from '../lib/api.js'

function Home() {
  const t = useTranslate()
  const [offers, setOffers] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    apiRequest('/api/offers')
      .then((data) => setOffers(data.offers || []))
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false))
  }, [])

  return (
    <main className='main-content'>
      <section className='hero'>
        <h2>{t('home.welcomeTitle')}</h2>
        <p>{t('home.welcomeSubtitle')}</p>
      </section>
      
      <section className='offers-section'>
        <div className='section-header'>
          <h2>{t('home.latestOffers')}</h2>
          {loading && <p className='section-note'>{t('home.loading')}</p>}
          {error && <p className='error-message'>{error}</p>}
        </div>

        <div className='offers-grid'>
          {offers.slice(0, 6).map((offer) => (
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

        {!loading && offers.length === 0 && (
          <p className='no-results'>{t('browse.noResults')}</p>
        )}
      </section>
    </main>
  )
}

export default Home
