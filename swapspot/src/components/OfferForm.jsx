import { useState } from 'react'
import { useTranslate } from '../lib/i18n.jsx'
import { apiRequest } from '../lib/api.js'
import '../styles/OfferForm.css'

function OfferForm({ offerId, productName }) {
  const t = useTranslate()
  const [formData, setFormData] = useState({
    itemName: '',
    itemDescription: '',
    condition: 'good',
    location: '',
    contact: '',
    message: ''
  })
  const [status, setStatus] = useState('')
  const [error, setError] = useState('')

  const handleChange = (e) => {
    const { name, value } = e.target
    setFormData((prev) => ({
      ...prev,
      [name]: value
    }))
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setStatus('')
    setError('')

    if (!offerId) {
      setError(t('offerForm.noOfferSelected'))
      return
    }

    const token = localStorage.getItem('token')
    if (!token) {
      setError(t('offerForm.loginRequired'))
      return
    }

    const text = `Offer for ${productName}:

Item: ${formData.itemName}
Condition: ${formData.condition}
Location: ${formData.location}
Contact: ${formData.contact}

Details:
${formData.itemDescription}

Message:
${formData.message}`

    try {
      await apiRequest('/api/messages', {
        method: 'POST',
        body: {
          offerId,
          text
        }
      })

      setStatus(t('offerForm.successMessage'))
      setFormData({
        itemName: '',
        itemDescription: '',
        condition: 'good',
        location: '',
        contact: '',
        message: ''
      })
    } catch (err) {
      setError(err.message)
    }
  }

  return (
    <div className='offer-form-card'>
      <h3>{t('offerForm.title')}</h3>
      <p className='offer-subtitle'>{t('offerForm.subtitle')}</p>

      <form onSubmit={handleSubmit}>
        <div className='form-group'>
          <label htmlFor='itemName'>{t('offerForm.itemName')}</label>
          <input
            type='text'
            id='itemName'
            name='itemName'
            placeholder={t('offerForm.itemNamePlaceholder')}
            value={formData.itemName}
            onChange={handleChange}
            required
          />
        </div>

        <div className='form-group'>
          <label htmlFor='itemDescription'>{t('offerForm.itemDescription')}</label>
          <textarea
            id='itemDescription'
            name='itemDescription'
            placeholder={t('offerForm.itemDescriptionPlaceholder')}
            value={formData.itemDescription}
            onChange={handleChange}
            rows='4'
            required
          />
        </div>

        <div className='form-group'>
          <label htmlFor='condition'>{t('offerForm.condition')}</label>
          <select
            id='condition'
            name='condition'
            value={formData.condition}
            onChange={handleChange}
          >
            <option value='excellent'>{t('offerForm.excellent')}</option>
            <option value='good'>{t('offerForm.good')}</option>
            <option value='fair'>{t('offerForm.fair')}</option>
            <option value='needs-repair'>{t('offerForm.needsRepair')}</option>
          </select>
        </div>

        <div className='form-group'>
          <label htmlFor='location'>{t('offerForm.location')}</label>
          <input
            type='text'
            id='location'
            name='location'
            placeholder={t('offerForm.locationPlaceholder')}
            value={formData.location}
            onChange={handleChange}
            required
          />
        </div>

        <div className='form-group'>
          <label htmlFor='contact'>{t('offerForm.contact')}</label>
          <input
            type='text'
            id='contact'
            name='contact'
            placeholder={t('offerForm.contactPlaceholder')}
            value={formData.contact}
            onChange={handleChange}
            required
          />
        </div>

        <div className='form-group'>
          <label htmlFor='message'>{t('offerForm.message')}</label>
          <textarea
            id='message'
            name='message'
            placeholder={t('offerForm.messagePlaceholder')}
            value={formData.message}
            onChange={handleChange}
            rows='3'
          />
        </div>

        {status && <p className='success-message'>{status}</p>}
        {error && <p className='error-message'>{error}</p>}

        <button type='submit' className='submit-btn'>{t('offerForm.submit')}</button>
      </form>
    </div>
  )
}

export default OfferForm
