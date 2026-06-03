import { useTranslate } from './i18n.jsx'
import './Footer.css'

function Footer(){
    const t = useTranslate()
    return(
        <footer className='footer'>
            <div className='footer-container'>
                <div className='footer-section'>
                    <h3>{t('footer.about')}</h3>
                    <ul>
                        <li><a href='#'>{t('footer.about')}</a></li>
                        <li><a href='#'>{t('footer.howItWorks')}</a></li>
                        <li><a href='#'>{t('footer.blog')}</a></li>
                    </ul>
                </div>
                <div className='footer-section'>
                    <h3>{t('footer.safety')}</h3>
                    <ul>
                        <li><a href='#'>{t('footer.guidelines')}</a></li>
                        <li><a href='#'>{t('footer.report')}</a></li>
                    </ul>
                </div>
                <div className='footer-section'>
                    <h3>{t('footer.community')}</h3>
                    <ul>
                        <li><a href='#'>{t('footer.contact')}</a></li>
                        <li><a href='#'>{t('footer.support')}</a></li>
                        <li><a href='#'>{t('footer.feedback')}</a></li>
                    </ul>
                </div>
                <div className='footer-section'>
                    <h3>{t('footer.legal')}</h3>
                    <ul>
                        <li><a href='#'>{t('footer.privacy')}</a></li>
                        <li><a href='#'>{t('footer.terms')}</a></li>
                        <li><a href='#'>{t('footer.cookies')}</a></li>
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