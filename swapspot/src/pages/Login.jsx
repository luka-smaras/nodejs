import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useTranslate } from '../lib/i18n.jsx'
import { apiRequest, setAuthToken } from '../lib/api.js'
import '../styles/Login.css'
import LanguageSwitcher from '../components/ui/LanguageSwitcher.jsx'

function Login() {
  const t = useTranslate()
  const navigate = useNavigate()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!email.trim() || !password.trim()) {
      setError(t('login.errorRequired'))
      return
    }

    try {
      const data = await apiRequest('/api/auth/login', {
        method: 'POST',
        body: { email, password }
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
    <main className='login-page'>
      <div className='login-container'>
        <div className='login-card'>
          <div className='auth-top'>
            <div>
              <h1>{t('login.title')}</h1>
              <p>{t('login.subtitle')}</p>
            </div>
            <LanguageSwitcher />
          </div>

          <form onSubmit={handleSubmit} className='login-form'>
            <div className='form-group'>
              <label htmlFor='email'>{t('login.email')}</label>
              <input
                id='email'
                type='email'
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder={t('login.emailPlaceholder')}
              />
            </div>

            <div className='form-group'>
              <label htmlFor='password'>{t('login.password')}</label>
              <input
                id='password'
                type='password'
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder={t('login.passwordPlaceholder')}
              />
            </div>

            {error && <p className='error-message'>{error}</p>}

            <button type='submit' className='login-btn'>
              {t('login.signInButton')}
            </button>
          </form>

          <p className='signup-link'>
            {t('login.noAccount')} <Link to='/create-account'>{t('login.createAccountLink')}</Link>
          </p>
        </div>
      </div>
    </main>
  )
}

export default Login
