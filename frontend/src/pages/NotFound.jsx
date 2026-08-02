import { Link } from 'react-router-dom'
import { useTranslate } from '../lib/i18n.jsx'
import '../styles/NotFound.css'

function NotFound() {
    const t = useTranslate()

    return (
        <main className='not-found-container'>
            <div className='not-found-content'>
                <h1 className='error-code'>404</h1>
                <h2 className='error-title'>{t('notFound.title')}</h2>
                <p className='error-message'>{t('notFound.message')}</p>
                <Link to='/' className='back-home-btn'>{t('notFound.backHome')}</Link>
            </div>
        </main>
    )
}

export default NotFound
