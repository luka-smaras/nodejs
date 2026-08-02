import { useState, useEffect } from 'react'
import { useParams, Link } from 'react-router-dom'
import { useTranslate } from '../lib/i18n.jsx'
import ImageCarousel from '../components/ImageCarousel.jsx'
import Lightbox from '../components/Lightbox.jsx'
import OfferForm from '../components/OfferForm.jsx'
import { apiRequest } from '../lib/api.js'
import '../styles/TradeOffer.css'

function TradeOffer() {
  const t = useTranslate()
  const { id } = useParams()
  const [offer, setOffer] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [lightboxOpen, setLightboxOpen] = useState(false)
  const [lightboxIndex, setLightboxIndex] = useState(0)

  useEffect(() => {
    apiRequest(`/api/offers/${id}`)
      .then((data) => {
        setOffer(data.offer)
      })
      .catch((err) => {
        setError(err.message)
      })
      .finally(() => {
        setLoading(false)
      })
  }, [id])

  if (loading) {
    return (
      <main className='trade-offer-page'>
        <p>{t('home.loading')}</p>
      </main>
    )
  }

  if (!offer || error) {
    return (
      <main className='trade-offer-page'>
        <p className='error-message'>{error || t('tradeOffer.notFound')}</p>
        <Link to='/' className='back-link'>{t('tradeOffer.back')}</Link>
      </main>
    )
  }

  const images = offer.images?.length ? offer.images : [offer.image || 'https://via.placeholder.com/600x500?text=No+image']

  return (
    <main className='trade-offer-page'>
      <Link to='/' className='back-link'>{t('tradeOffer.back')}</Link>

      <div className='trade-offer-container'>
        <div className='offer-details'>
          <ImageCarousel
            images={images}
            title={offer.title || offer.offered}
            onImageClick={(index) => {
              setLightboxIndex(index)
              setLightboxOpen(true)
            }}
          />

          <div className='product-info'>
            <div className='info-header'>
              <div>
                <h1>{offer.title || offer.offered}</h1>
                <p className='rating'>⭐ {offer.rating || '—'} • {offer.location || 'Unknown'}</p>
              </div>
              <span className='condition-badge'>{offer.condition || t('tradeOffer.unknownCondition')}</span>
            </div>

            <div className='seller-info'>
              <div className='seller-card'>
                <div className='seller-avatar'>
                  {offer.seller?.profile_picture ? (
                    <img src={offer.seller.profile_picture} alt={offer.seller.name} />
                  ) : (
                    '👤'
                  )}
                </div>
                <div>
                  <p className='seller-name'>
                    {offer.seller?.id ? (
                      <Link to={`/profile/${offer.seller.id}`}>{offer.seller.name}</Link>
                    ) : (
                      offer.sellerName || t('tradeOffer.anonymousSeller')
                    )}
                  </p>
                  <p className='member-since'>{offer.memberSince ? `${t('tradeOffer.memberSince')} ${offer.memberSince}` : ''}</p>
                </div>
              </div>
            </div>

            <div className='trade-info'>
              <div className='trade-item'>
                <h3>{t('tradeOffer.offering')}</h3>
                <p>{offer.offered}</p>
              </div>
              <div className='swap-arrow'>🔄</div>
              <div className='trade-item'>
                <h3>{t('tradeOffer.lookingFor')}</h3>
                <p>{offer.wanted || t('tradeOffer.openToOffers')}</p>
              </div>
            </div>

            <div className='description-section'>
              <h3>{t('tradeOffer.aboutItem')}</h3>
              <p>{offer.description || t('tradeOffer.noDescription')}</p>
            </div>

            <div className='details-list'>
              <h3>{t('tradeOffer.details')}</h3>
              <ul>
                {(offer.moreDetails || []).map((detail, index) => (
                  <li key={index}>{detail}</li>
                ))}
              </ul>
            </div>
          </div>
        </div>

        <div className='offer-form-section'>
          <OfferForm offerId={offer.id} productName={offer.offered || offer.title} />
        </div>
      </div>

      {lightboxOpen && (
        <Lightbox
          images={images}
          currentIndex={lightboxIndex}
          onClose={() => setLightboxOpen(false)}
        />
      )}
    </main>
  )
}

export default TradeOffer
