import { useTranslate } from '../lib/i18n.jsx'
import '../styles/AboutUs.css'

function AboutUs() {
  const t = useTranslate()

  return (
    <main className='about-us-page'>
      <div className='about-container'>
        <section className='hero-section'>
          <h1>{t('about.title')}</h1>
          <p>{t('about.missionText')}</p>
        </section>

        <section className='mission-section'>
          <div className='mission-card'>
            <h2>{t('about.missionTitle')}</h2>
            <p>{t('about.missionText')}</p>
          </div>
        </section>

        <section className='features-section'>
          <h2>{t('about.whyChooseTitle')}</h2>
          <div className='features-grid'>
            <div className='feature-card'>
              <div className='feature-icon'>🔄</div>
              <h3>{t('about.fairTradingTitle')}</h3>
              <p>{t('about.fairTradingText')}</p>
            </div>

            <div className='feature-card'>
              <div className='feature-icon'>🌱</div>
              <h3>{t('about.sustainableTitle')}</h3>
              <p>{t('about.sustainableText')}</p>
            </div>

            <div className='feature-card'>
              <div className='feature-icon'>👥</div>
              <h3>{t('about.communityTitle')}</h3>
              <p>{t('about.communityText')}</p>
            </div>

            <div className='feature-card'>
              <div className='feature-icon'>🔒</div>
              <h3>{t('about.secureTitle')}</h3>
              <p>{t('about.secureText')}</p>
            </div>
          </div>
        </section>

        <section className='how-it-works-section'>
          <h2>{t('about.howItWorksTitle')}</h2>
          <div className='steps-container'>
            <div className='step'>
              <div className='step-number'>1</div>
              <h3>{t('about.step1Title')}</h3>
              <p>{t('about.step1Text')}</p>
            </div>

            <div className='step'>
              <div className='step-number'>2</div>
              <h3>{t('about.step2Title')}</h3>
              <p>{t('about.step2Text')}</p>
            </div>

            <div className='step'>
              <div className='step-number'>3</div>
              <h3>{t('about.step3Title')}</h3>
              <p>{t('about.step3Text')}</p>
            </div>

            <div className='step'>
              <div className='step-number'>4</div>
              <h3>{t('about.step4Title')}</h3>
              <p>{t('about.step4Text')}</p>
            </div>
          </div>
        </section>

        <section className='safety-section'>
          <h2>{t('about.safetyTitle')}</h2>
          <ul className='safety-tips'>
            <li>{t('about.tip1')}</li>
            <li>{t('about.tip2')}</li>
            <li>{t('about.tip3')}</li>
            <li>{t('about.tip4')}</li>
            <li>{t('about.tip5')}</li>
            <li>{t('about.tip6')}</li>
          </ul>
        </section>

        <section className='contact-section'>
          <h2>{t('about.contactTitle')}</h2>
          <p>{t('about.contactText')}</p>
          <a href='mailto:support@swapspot.com' className='contact-btn'>{t('about.contactButton')}</a>
        </section>
      </div>
    </main>
  )
}

export default AboutUs
