import { useLocale } from '../../lib/i18n.jsx'
import '../../styles/components/LanguageSwitcher.css'

function LanguageSwitcher() {
  const { locale, setLocale } = useLocale()

  return (
    <div className='language-switcher'>
      <select value={locale} onChange={(e) => setLocale(e.target.value)}>
        <option value='en'>EN</option>
        <option value='sr'>SR</option>
      </select>
    </div>
  )
}

export default LanguageSwitcher
