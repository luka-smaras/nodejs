import { useEffect, useMemo, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { useTranslate } from '../lib/i18n.jsx'
import { apiRequest } from '../lib/api.js'
import OfferCard from '../components/ui/OfferCard.jsx'

function Browse() {
  const t = useTranslate()
  const [searchParams] = useSearchParams()
  const category = searchParams.get('category') || ''
  const search = searchParams.get('search') || ''
  const [offers, setOffers] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    const params = new URLSearchParams()
    if (category) params.set('category', category)
    if (search) params.set('search', search)

    apiRequest(`/api/offers?${params.toString()}`)
      .then((data) => setOffers(data.offers || []))
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false))
  }, [category, search])

  const filteredOffers = useMemo(() => offers, [offers])

  const categoryInfo = category && search
    ? `${t('browse.resultsFor')} "${search}" ${t('browse.inCategory')} ${category}`
    : category
    ? `${t('browse.showingCategory')} ${category}`
    : search
    ? `${t('browse.resultsFor')} "${search}"`
    : t('browse.showingAll')

  return (
    <main className='main-content'>
      <section className='offers-section'>
        <div className='section-header'>
          <h2>{t('browse.title')}</h2>
          {loading && <p className='section-note'>{t('home.loading')}</p>}
          {error && <p className='error-message'>{error}</p>}
        </div>

        <p className='category-info'>{categoryInfo}</p>

        {filteredOffers.length > 0 ? (
          <div className='offers-grid'>
            {filteredOffers.map((offer) => (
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
        ) : !loading ? (
          <div className='no-results'>
            <p>{t('browse.noResults')}</p>
          </div>
        ) : null}
      </section>
    </main>
  )
}

export default Browse
