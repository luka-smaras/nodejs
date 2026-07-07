import { useState, useEffect } from 'react'
import { Link, useParams } from 'react-router-dom'
import { useTranslate } from '../lib/i18n.jsx'
import { apiRequest } from '../lib/api.js'
import OfferCard from '../components/ui/OfferCard.jsx'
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
        <div className='profile-container profile-container--empty'>
          <p>{t('profile.loginPrompt')}</p>
        </div>
      </main>
    )
  }

  return (
    <main className='profile-page'>
      <div className='profile-container'>

        <section className='profile-hero'>
          <div className='profile-hero-top'>
            <div className='profile-avatar'>
              {user.profile_picture ? (
                <img src={user.profile_picture} alt={user.name} />
              ) : (
                <span className='profile-avatar-fallback'>👤</span>
              )}
            </div>
            <div className='profile-identity'>
              <h1>{user.name}</h1>
              <p className='member-since'>{t('profile.memberSince')}</p>
              {isOwnProfile && (
                <Link to='/settings' className='profile-edit-link'>{t('settings.title')}</Link>
              )}
            </div>
          </div>

          <div className='profile-stats'>
            <div className='stat-card'>
              <span className='stat-value'>{offersLoading ? '—' : offers.length}</span>
              <span className='stat-label'>{t('profile.totalOffers')}</span>
            </div>
            <div className='stat-card'>
              <span className='stat-value'>—</span>
              <span className='stat-label'>{t('profile.completedTrades')}</span>
            </div>
            <div className='stat-card'>
              <span className='stat-value'>—</span>
              <span className='stat-label'>{t('profile.positiveFeedback')}</span>
            </div>
          </div>
        </section>

        <div className='profile-content'>
          <section className='profile-card profile-bio'>
            <h2 className='profile-section-title'>{t('profile.aboutTitle')}</h2>
            <p>{user.bio || t('profile.aboutText')}</p>
          </section>

          <section className='profile-card profile-info'>
            <h2 className='profile-section-title'>{t('profile.contactInfoTitle')}</h2>
            <dl className='info-list'>
              <div className='info-item'>
                <dt>{t('profile.emailLabel')}</dt>
                <dd>{user.email || `${user.name}@email.com`}</dd>
              </div>
              <div className='info-item'>
                <dt>{t('profile.locationLabel')}</dt>
                <dd>{user.location || 'Not specified'}</dd>
              </div>
              <div className='info-item'>
                <dt>{t('profile.memberSinceLabel')}</dt>
                <dd>2026</dd>
              </div>
            </dl>
          </section>
        </div>

        <section className='profile-card profile-offers'>
          <div className='offers-section-header'>
            <div>
              <h2 className='profile-section-title'>
                {isOwnProfile ? t('myOffers.title') : t('profile.offersBy', { name: user.name })}
              </h2>
              <p className='offers-section-subtitle'>
                {isOwnProfile ? 'Manage and track all your active trade listings.' : `Browse ${user.name}'s available trades.`}
              </p>
            </div>
            {isOwnProfile && (
              <Link to='/create-offer' className='create-offer-btn'>{t('myOffers.createNewOffer')}</Link>
            )}
          </div>

          {offersLoading ? (
            <p className='profile-status'>{t('home.loading')}</p>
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
            <p className='profile-status'>{t('profile.noOffers')}</p>
          )}
        </section>

      </div>
    </main>
  )
}

export default Profile
