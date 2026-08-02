import { Link } from 'react-router-dom'
import { useTranslate } from '../../lib/i18n.jsx'
import '../../styles/layout/Footer.css'

function Footer(){
    const t = useTranslate()
    return(
        <footer className='footer'>
            <div className='footer-container'>
                <div className='footer-section'>
                    <h3>{t('footer.about')}</h3>
                    <ul>
                        <li><Link to='/404'>{t('footer.about')}</Link></li>
                        <li><Link to='/404'>{t('footer.howItWorks')}</Link></li>
                        <li><Link to='/404'>{t('footer.blog')}</Link></li>
                    </ul>
                </div>
                <div className='footer-section'>
                    <h3>{t('footer.safety')}</h3>
                    <ul>
                        <li><Link to='/404'>{t('footer.guidelines')}</Link></li>
                        <li><Link to='/404'>{t('footer.report')}</Link></li>
                    </ul>
                </div>
                <div className='footer-section'>
                    <h3>{t('footer.community')}</h3>
                    <ul>
                        <li><Link to='/404'>{t('footer.contact')}</Link></li>
                        <li><Link to='/404'>{t('footer.support')}</Link></li>
                        <li><Link to='/404'>{t('footer.feedback')}</Link></li>
                    </ul>
                </div>
                <div className='footer-section'>
                    <h3>{t('footer.legal')}</h3>
                    <ul>
                        <li><Link to='/404'>{t('footer.privacy')}</Link></li>
                        <li><Link to='/404'>{t('footer.terms')}</Link></li>
                        <li><Link to='/404'>{t('footer.cookies')}</Link></li>
                    </ul>
                </div>
            </div>
            <div className='footer-bottom'>
                <p>{t('footer.copyright')}</p>
            </div>
        </footer>
    )
}
export default Footer