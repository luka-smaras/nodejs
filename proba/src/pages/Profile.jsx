import { useState, useEffect } from 'react'
import { Link, useParams } from 'react-router-dom'
import { useTranslate } from '../i18n.jsx'
import { apiRequest } from '../api.js'
import OfferCard from '../OfferCard.jsx'
import '../styles/Profile.css'

function Profile() {
  const t = useTranslate()
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(true)
  const [offers, setOffers] = useState([])
  const [offersLoading, setOffersLoading] = useState(true)
  const params = useParams()
  const isOwnProfile = !params.id

  useEffect(() => {
    const token = localStorage.getItem('token')
    const viewId = params.id

    if (!viewId) {
      // own profile
      if (!token) {
        const storedUser = localStorage.getItem('user')
        if (storedUser) setUser(JSON.parse(storedUser))
        setLoading(false)
        return
      }

      apiRequest('/api/profile')
        .then((data) => {
          setUser(data.user)
          localStorage.setItem('user', JSON.stringify(data.user))
        })
        .catch(() => {
          const storedUser = localStorage.getItem('user')
          if (storedUser) setUser(JSON.parse(storedUser))
        })
        .finally(() => setLoading(false))
    } else {
      // viewing another user's profile
      apiRequest(`/api/profile/${viewId}`)
        .then((data) => setUser(data.user))
        .catch(() => setUser(null))
        .finally(() => setLoading(false))
    }
  }, [])

  useEffect(() => {
    const viewId = params.id
    setOffersLoading(true)
    const url = viewId ? `/api/offers/user/${viewId}` : '/api/offers/mine'
    apiRequest(url)
      .then((data) => setOffers(data.offers || []))
      .catch(() => setOffers([]))
      .finally(() => setOffersLoading(false))
  }, [params.id])

  if (!user) {
    return (
      <main className='profile-page'>
        <p>{t('profile.loginPrompt')}</p>
      </main>
    )
  }

  return (
    <main className='profile-page'>
      <div className='profile-container'>
        <section className='profile-header'>
          <div className='profile-avatar'>
            {user.profile_picture ? (
              <img src={user.profile_picture} alt={user.name} />
            ) : (
              '👤'
            )}
          </div>
          <h1>{user.name}</h1>
          <p className='member-since'>{t('profile.memberSince')}</p>
        </section>

        <section className='profile-stats'>
          <div className='stat-card'>
            <h3>{offersLoading ? '—' : offers.length}</h3>
            <p>{t('profile.totalOffers')}</p>
          </div>
          <div className='stat-card'>
            <h3>—</h3>
            <p>{t('profile.completedTrades')}</p>
          </div>
          <div className='stat-card'>
            <h3>—</h3>
            <p>{t('profile.positiveFeedback')}</p>
          </div>
        </section>

        <section className='profile-bio'>
          <h2>{t('profile.aboutTitle')}</h2>
          <p>{t('profile.aboutText')}</p>
        </section>

        <section className='profile-info'>
          <h2>{t('profile.contactInfoTitle')}</h2>
          <div className='info-item'>
            <span>{t('profile.emailLabel')}</span>
            <p>{user.email || `${user.name}@email.com`}</p>
          </div>
          <div className='info-item'>
            <span>{t('profile.locationLabel')}</span>
            <p>Not specified</p>
          </div>
          <div className='info-item'>
            <span>{t('profile.memberSinceLabel')}</span>
            <p>2026</p>
          </div>
        </section>

        <section className='profile-offers'>
          <div className='offers-section-header'>
            <h2>{isOwnProfile ? t('myOffers.title') : t('profile.offersBy', { name: user.name })}</h2>
            {isOwnProfile && (
              <Link to='/create-offer' className='create-offer-btn'>{t('myOffers.createNewOffer')}</Link>
            )}
          </div>

          {offersLoading ? (
            <p>{t('home.loading')}</p>
          ) : offers.length ? (
            <div className='offers-grid'>
              {offers.map((o) => (
                <OfferCard
                  key={o.id}
                  id={o.id}
                  image={o.images?.[0]}
                  images={o.images}
                  title={o.title}
                  offered={o.offered}
                  wanted={o.wanted}
                  location={o.location}
                  rating={o.rating}
                />
              ))}
            </div>
          ) : isOwnProfile ? (
            <div className='empty-offers-state'>
              <div className='empty-offers-content'>
                <h3>{t('myOffers.empty')}</h3>
                <p>Start trading by creating your first offer. Share something you'd like to exchange!</p>
                <Link to='/create-offer' className='create-offer-btn-large'>{t('myOffers.createNewOffer')}</Link>
              </div>
            </div>
          ) : (
            <p>{t('profile.noOffers')}</p>
          )}
        </section>

        <section className='profile-info'>
          <h2>{t('profile.contactInfoTitle')}</h2>
          <div className='info-item'>
            <span>{t('profile.emailLabel')}</span>
            <p>{user.email || `${user.name}@email.com`}</p>
          </div>
          <div className='info-item'>
            <span>{t('profile.locationLabel')}</span>
            <p>Not specified</p>
          </div>
          <div className='info-item'>
            <span>{t('profile.memberSinceLabel')}</span>
            <p>2026</p>
          </div>
        </section>
      </div>
    </main>
  )
}

export default Profile
