import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useTranslate } from '../lib/i18n.jsx'
import { apiRequest, setAuthToken } from '../lib/api.js'
import '../styles/Signup.css'
import LanguageSwitcher from '../components/ui/LanguageSwitcher.jsx'

function Signup() {
  const t = useTranslate()
  const navigate = useNavigate()
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    confirmPassword: ''
  })
  const [avatarFile, setAvatarFile] = useState(null)
  const [error, setError] = useState('')

  const handleChange = (e) => {
    const { name, value } = e.target
    setFormData(prev => ({ ...prev, [name]: value }))
  }

  const handleFileChange = (e) => {
    setAvatarFile(e.target.files?.[0] || null)
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    const { name, email, password, confirmPassword } = formData
    if (!name.trim() || !email.trim() || !password.trim() || !confirmPassword.trim()) {
      setError(t('signup.errorRequired'))
      return
    }
    if (password !== confirmPassword) {
      setError(t('signup.errorPasswordMatch'))
      return
    }

    try {
      const body = new FormData()
      body.append('name', name)
      body.append('email', email)
      body.append('password', password)
      if (avatarFile) body.append('profilePicture', avatarFile)

      const data = await apiRequest('/api/auth/signup', {
        method: 'POST',
        body
      })

      setAuthToken(data.token)
      localStorage.setItem('user', JSON.stringify(data.user))
      // notify other components (Header) about auth change
      try { window.dispatchEvent(new Event('authChange')) } catch (e) {}
      setError('')
      navigate('/')
    } catch (err) {
      setError(err.message)
    }
  }

  return (
    <main className='signup-page'>
      <div className='signup-container'>
        <div className='signup-card'>
          <div className='auth-top'>
            <div>
              <h1>{t('signup.title')}</h1>
              <p>{t('signup.subtitle')}</p>
            </div>
            <LanguageSwitcher />
          </div>

          <form onSubmit={handleSubmit} className='signup-form'>
            <div className='form-group'>
              <label htmlFor='name'>{t('signup.name')}</label>
              <input
                id='name'
                name='name'
                value={formData.name}
                onChange={handleChange}
                placeholder={t('signup.namePlaceholder')}
              />
            </div>

            <div className='form-group'>
              <label htmlFor='email'>{t('signup.email')}</label>
              <input
                id='email'
                name='email'
                type='email'
                value={formData.email}
                onChange={handleChange}
                placeholder={t('signup.emailPlaceholder')}
              />
            </div>

            <div className='form-group'>
              <label htmlFor='profilePicture'>{t('signup.profilePicture') || 'Profile picture (optional)'}</label>
              <input
                id='profilePicture'
                name='profilePicture'
                type='file'
                accept='image/*'
                onChange={handleFileChange}
              />
            </div>

            <div className='form-group'>
              <label htmlFor='password'>{t('signup.password')}</label>
              <input
                id='password'
                name='password'
                type='password'
                value={formData.password}
                onChange={handleChange}
                placeholder={t('signup.passwordPlaceholder')}
              />
            </div>

            <div className='form-group'>
              <label htmlFor='confirmPassword'>{t('signup.confirmPassword')}</label>
              <input
                id='confirmPassword'
                name='confirmPassword'
                type='password'
                value={formData.confirmPassword}
                onChange={handleChange}
                placeholder={t('signup.confirmPasswordPlaceholder')}
              />
            </div>

            {error && <p className='error-message'>{error}</p>}

            <button type='submit' className='signup-btn'>
              {t('signup.createAccountButton')}
            </button>
          </form>

          <p className='signup-link'>
            {t('signup.haveAccount')} <Link to='/login'>{t('signup.signInLink')}</Link>
          </p>
        </div>
      </div>
    </main>
  )
}

export default Signup
