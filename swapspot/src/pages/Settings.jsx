import { useState, useEffect } from 'react'
import { useTranslate, useLocale } from '../lib/i18n.jsx'
import { apiRequest } from '../lib/api.js'
import '../styles/Settings.css'

function Settings() {
  const t = useTranslate()
  const { locale, setLocale } = useLocale()
  const [settings, setSettings] = useState({
    emailNotifications: true,
    tradeAlerts: true,
    marketingEmails: false,
    privateProfile: false,
    showLocation: true
  })
  const [user, setUser] = useState(null)
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    location: '',
    bio: ''
  })
  const [saved, setSaved] = useState(false)
  const [avatarFile, setAvatarFile] = useState(null)

  useEffect(() => {
    const token = localStorage.getItem('token')
    if (!token) {
      const storedUser = localStorage.getItem('user')
      if (storedUser) {
        const userData = JSON.parse(storedUser)
        setUser(userData)
        setFormData(prev => ({
          ...prev,
          name: userData.name || '',
          email: userData.email || ''
        }))
      }
      return
    }

    apiRequest('/api/profile')
      .then((data) => {
        setUser(data.user)
        setFormData(prev => ({
          ...prev,
          name: data.user.name || '',
          email: data.user.email || '',
          location: data.user.location || '',
          bio: data.user.bio || ''
        }))
        setSettings({
          emailNotifications: Boolean(data.user.email_notifications),
          tradeAlerts: Boolean(data.user.trade_alerts),
          marketingEmails: Boolean(data.user.marketing_emails),
          privateProfile: Boolean(data.user.private_profile),
          showLocation: Boolean(data.user.show_location)
        })
      })
      .catch(() => {
        const storedUser = localStorage.getItem('user')
        if (storedUser) {
          const userData = JSON.parse(storedUser)
          setUser(userData)
          setFormData(prev => ({
            ...prev,
            name: userData.name || '',
            email: userData.email || ''
          }))
        }
      })
  }, [])

  const handleToggle = (key) => {
    setSettings(prev => ({ ...prev, [key]: !prev[key] }))
  }

  const handleChange = (e) => {
    const { name, value } = e.target
    setFormData(prev => ({ ...prev, [name]: value }))
  }

  const handleFileChange = (e) => {
    setAvatarFile(e.target.files?.[0] || null)
  }

  const handleSubmit = async (e) => {
    e.preventDefault()

    const payload = {
      name: formData.name,
      email: formData.email,
      location: formData.location,
      bio: formData.bio,
      emailNotifications: settings.emailNotifications,
      tradeAlerts: settings.tradeAlerts,
      marketingEmails: settings.marketingEmails,
      privateProfile: settings.privateProfile,
      showLocation: settings.showLocation
    }

    try {
      const data = await apiRequest('/api/profile', {
        method: 'PUT',
        body: payload
      })

      localStorage.setItem('user', JSON.stringify(data.user))
      setUser(data.user)
      setSaved(true)
      setTimeout(() => setSaved(false), 2000)
    } catch (err) {
      console.error(err)
    }
  }

  const handleAvatarUpload = async (e) => {
    e.preventDefault()
    if (!avatarFile) return
    try {
      const fd = new FormData()
      fd.append('profilePicture', avatarFile)
      const data = await apiRequest('/api/profile/picture', {
        method: 'PUT',
        body: fd
      })
      localStorage.setItem('user', JSON.stringify(data.user))
      // notify header
      try { window.dispatchEvent(new Event('authChange')) } catch (e) {}
      setUser(data.user)
      setAvatarFile(null)
      setSaved(true)
      setTimeout(() => setSaved(false), 2000)
    } catch (err) {
      console.error(err)
    }
  }

  return (
    <main className='settings-page'>
      <div className='settings-container'>
        <h1>{t('settings.title')}</h1>

        <form onSubmit={handleSubmit} className='account-form'>
          <section className='settings-section'>
            <h2>{t('settings.accountTitle')}</h2>
            <div className='form-group'>
              <label htmlFor='profilePicture'>{t('settings.profilePicture') || 'Profile picture'}</label>
              <input id='profilePicture' name='profilePicture' type='file' accept='image/*' onChange={handleFileChange} />
              <button className='upload-btn' onClick={handleAvatarUpload} disabled={!avatarFile}>{t('settings.upload')}</button>
            </div>
            <div className='form-group'>
              <label htmlFor='name'>{t('settings.nameLabel')}</label>
              <input
                id='name'
                name='name'
                value={formData.name}
                onChange={handleChange}
                placeholder={t('settings.nameLabel')}
              />
            </div>
            <div className='form-group'>
              <label htmlFor='email'>{t('settings.emailLabel')}</label>
              <input
                id='email'
                name='email'
                type='email'
                value={formData.email}
                onChange={handleChange}
                placeholder={t('settings.emailLabel')}
              />
            </div>
            <div className='form-group'>
              <label htmlFor='location'>{t('settings.locationLabel')}</label>
              <input
                id='location'
                name='location'
                value={formData.location}
                onChange={handleChange}
                placeholder={t('settings.locationLabel')}
              />
            </div>
          </section>

          <section className='settings-section'>
            <h2>{t('settings.aboutYouTitle')}</h2>
            <div className='form-group'>
              <label htmlFor='bio'>{t('settings.bioLabel')}</label>
              <textarea
                id='bio'
                name='bio'
                value={formData.bio}
                onChange={handleChange}
                placeholder={t('settings.aboutText')}
                rows='4'
              />
            </div>
          </section>

          <section className='settings-section'>
            <h2>{t('settings.notificationsTitle')}</h2>
            <div className='settings-group'>
              <div className='setting-item'>
                <div>
                  <p className='setting-title'>{t('settings.emailNotifications')}</p>
                  <p className='setting-desc'>{t('settings.emailNotifications')}</p>
                </div>
                <label className='toggle'>
                  <input
                    type='checkbox'
                    checked={settings.emailNotifications}
                    onChange={() => handleToggle('emailNotifications')}
                  />
                  <span className='toggle-slider'></span>
                </label>
              </div>

              <div className='setting-item'>
                <div>
                  <p className='setting-title'>{t('settings.tradeAlerts')}</p>
                  <p className='setting-desc'>{t('settings.tradeAlerts')}</p>
                </div>
                <label className='toggle'>
                  <input
                    type='checkbox'
                    checked={settings.tradeAlerts}
                    onChange={() => handleToggle('tradeAlerts')}
                  />
                  <span className='toggle-slider'></span>
                </label>
              </div>

              <div className='setting-item'>
                <div>
                  <p className='setting-title'>{t('settings.marketingEmails')}</p>
                  <p className='setting-desc'>{t('settings.marketingEmails')}</p>
                </div>
                <label className='toggle'>
                  <input
                    type='checkbox'
                    checked={settings.marketingEmails}
                    onChange={() => handleToggle('marketingEmails')}
                  />
                  <span className='toggle-slider'></span>
                </label>
              </div>
            </div>
          </section>

          <section className='settings-section'>
            <h2>{t('settings.privacyTitle')}</h2>
            <div className='settings-group'>
              <div className='setting-item'>
                <div>
                  <p className='setting-title'>{t('settings.privateProfile')}</p>
                  <p className='setting-desc'>{t('settings.privateProfile')}</p>
                </div>
                <label className='toggle'>
                  <input
                    type='checkbox'
                    checked={settings.privateProfile}
                    onChange={() => handleToggle('privateProfile')}
                  />
                  <span className='toggle-slider'></span>
                </label>
              </div>

              <div className='setting-item'>
                <div>
                  <p className='setting-title'>{t('settings.showLocation')}</p>
                  <p className='setting-desc'>{t('settings.showLocation')}</p>
                </div>
                <label className='toggle'>
                  <input
                    type='checkbox'
                    checked={settings.showLocation}
                    onChange={() => handleToggle('showLocation')}
                  />
                  <span className='toggle-slider'></span>
                </label>
              </div>
            </div>
          </section>

          <section className='settings-section'>
            <h2>Preferences</h2>
            <div className='settings-group'>
              <div className='setting-item'>
                <div>
                  <p className='setting-title'>Language</p>
                  <p className='setting-desc'>Choose your preferred language</p>
                </div>
                <select value={locale} onChange={(e) => setLocale(e.target.value)} className='language-select'>
                  <option value='en'>English</option>
                  <option value='sr'>Srpski</option>
                </select>
              </div>
            </div>
          </section>

          <div className='form-actions'>
            <button type='submit' className='save-btn'>{t('settings.saveChanges')}</button>
          </div>

          {saved && <p className='success-message'>{t('settings.savedSuccess')}</p>}
        </form>

        <section className='settings-section'>
          <h2>{t('settings.dangerZoneTitle')}</h2>
          <button className='danger-btn'>{t('settings.deleteAccountButton')}</button>
        </section>
      </div>
    </main>
  )
}

export default Settings
