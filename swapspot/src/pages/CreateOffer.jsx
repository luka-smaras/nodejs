import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { useTranslate } from '../lib/i18n.jsx'
import { apiRequest } from '../lib/api.js'
import '../styles/CreateOffer.css'

const initialFormData = {
  itemName: '',
  category: '',
  description: '',
  preferenceType: 'open',
  preferenceDetail: '',
  condition: 'good',
  location: '',
  contact: '',
  images: []
}

const categories = [
  'Electronics',
  'Sports & Outdoors',
  'Fashion & Accessories',
  'Home & Garden',
  'Collectibles',
  'Books & Media',
  'Vehicles & Parts',
  'Musical Instruments'
]

function CreateOffer() {
  const t = useTranslate()
  const navigate = useNavigate()
  const [step, setStep] = useState(1)
  const [formData, setFormData] = useState(initialFormData)
  const [errors, setErrors] = useState({})
  const [statusMessage, setStatusMessage] = useState('')
  const [errorMessage, setErrorMessage] = useState('')
  const [dragActive, setDragActive] = useState(false)

  useEffect(() => {
    return () => {
      formData.images.forEach(image => URL.revokeObjectURL(image.preview))
    }
  }, [formData.images])

  const handleChange = (e) => {
    const { name, value } = e.target
    setFormData(prev => ({ ...prev, [name]: value }))
  }

  const addFiles = (files) => {
    const imageFiles = Array.from(files).filter(file => file.type.startsWith('image/'))
    if (!imageFiles.length) return

    const allowedCount = 10 - formData.images.length
    if (allowedCount <= 0) return

    const selected = imageFiles.slice(0, allowedCount).map(file => ({
      file,
      preview: URL.createObjectURL(file)
    }))

    setFormData(prev => ({
      ...prev,
      images: [...prev.images, ...selected]
    }))
  }

  const handleFilesSelected = (e) => {
    addFiles(e.target.files)
  }

  const handleDrop = (e) => {
    e.preventDefault()
    setDragActive(false)
    addFiles(e.dataTransfer.files)
  }

  const handleDragOver = (e) => {
    e.preventDefault()
    setDragActive(true)
  }

  const handleDragLeave = () => {
    setDragActive(false)
  }

  const removeImage = (index) => {
    URL.revokeObjectURL(formData.images[index].preview)
    setFormData(prev => ({
      ...prev,
      images: prev.images.filter((_, i) => i !== index)
    }))
  }

  const validateStep = () => {
    const stepErrors = {}

    if (step === 1) {
      if (!formData.itemName.trim()) {
        stepErrors.itemName = t('createOffer.validation.itemName')
      }
      if (!formData.category) {
        stepErrors.category = t('createOffer.validation.category')
      }
    }

    if (step === 2 && !formData.description.trim()) {
      stepErrors.description = t('createOffer.validation.description')
    }

    if (step === 3) {
      if (!formData.preferenceType) {
        stepErrors.preferenceType = t('createOffer.validation.preferenceType')
      }
      if (formData.preferenceType === 'specific' && !formData.preferenceDetail.trim()) {
        stepErrors.preferenceDetail = t('createOffer.validation.preferenceDetail')
      }
      if (!formData.condition) {
        stepErrors.condition = t('createOffer.validation.condition')
      }
    }

    if (step === 4) {
      if (!formData.location.trim()) {
        stepErrors.location = t('createOffer.validation.location')
      }
      if (!formData.contact.trim()) {
        stepErrors.contact = t('createOffer.validation.contact')
      }
    }

    if (step === 5) {
      if (formData.images.length < 1) {
        stepErrors.images = t('createOffer.validation.images')
      }
      if (formData.images.length > 10) {
        stepErrors.images = t('createOffer.validation.images')
      }
    }

    setErrors(stepErrors)
    return Object.keys(stepErrors).length === 0
  }

  const handleNext = () => {
    if (validateStep()) {
      setErrors({})
      setStep(prev => Math.min(prev + 1, 5))
    }
  }

  const handleBack = () => {
    setErrors({})
    setStep(prev => Math.max(prev - 1, 1))
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setStatusMessage('')
    setErrorMessage('')

    if (!validateStep()) {
      return
    }

    const token = localStorage.getItem('token')
    if (!token) {
      setErrorMessage(t('createOffer.loginRequired'))
      return
    }

    try {
      // build FormData and append files for multipart upload
      const fd = new FormData()
      fd.append('title', formData.itemName)
      fd.append('offered', formData.itemName)
      fd.append('wanted', formData.preferenceType === 'specific' ? formData.preferenceDetail : 'Open to offers')
      fd.append('description', formData.description)
      fd.append('category', formData.category)
      fd.append('condition', formData.condition)
      fd.append('location', formData.location)
      fd.append('contactInfo', formData.contact)

      formData.images.forEach((img) => {
        fd.append('images', img.file)
      })

      const result = await apiRequest('/api/offers', {
        method: 'POST',
        body: fd
      })

      setStatusMessage(t('createOffer.offerCreated'))
      setFormData(initialFormData)
      setStep(1)

      navigate('/my-offers')
    } catch (err) {
      setErrorMessage(err.message)
      console.error('Failed to create offer', err)
    }
  }

  return (
    <main className='create-offer-page'>
      <div className='create-offer-card'>
        <div className='create-offer-header'>
          <h1>{t('createOffer.title')}</h1>
          <p>{t('createOffer.subtitle')}</p>
        </div>

        <div className='progress-bar'>
          {[1,2,3,4,5].map(number => (
            <div key={number} className={`progress-step ${step >= number ? 'active' : ''}`}>
              <span>{number}</span>
            </div>
          ))}
        </div>

        <form className='create-offer-form' onSubmit={handleSubmit}>
          {step === 1 && (
            <div className='form-step'>
              <h2>{t('createOffer.step1Title')}</h2>
              <label htmlFor='itemName'>{t('createOffer.itemName')}</label>
              <input
                id='itemName'
                name='itemName'
                value={formData.itemName}
                onChange={handleChange}
                placeholder={t('createOffer.itemName')}
              />
              {errors.itemName && <p className='field-error'>{errors.itemName}</p>}

              <label htmlFor='category'>{t('createOffer.category')}</label>
              <select id='category' name='category' value={formData.category} onChange={handleChange}>
                <option value=''>{t('createOffer.selectCategory')}</option>
                {categories.map(category => (
                  <option key={category} value={category}>{category}</option>
                ))}
              </select>
              {errors.category && <p className='field-error'>{errors.category}</p>}
            </div>
          )}

          {step === 2 && (
            <div className='form-step'>
              <h2>{t('createOffer.step2Title')}</h2>
              <label htmlFor='description'>{t('createOffer.description')}</label>
              <textarea
                id='description'
                name='description'
                value={formData.description}
                onChange={handleChange}
                placeholder={t('createOffer.description')}
                rows='6'
              />
              {errors.description && <p className='field-error'>{errors.description}</p>}
            </div>
          )}

          {step === 3 && (
            <div className='form-step'>
              <h2>{t('createOffer.step3Title')}</h2>
              <div className='radio-group'>
                <label className='radio-card'>
                  <input
                    type='radio'
                    name='preferenceType'
                    value='specific'
                    checked={formData.preferenceType === 'specific'}
                    onChange={handleChange}
                  />
                  <div>
                    <strong>{t('createOffer.specificItem')}</strong>
                    <p>{t('createOffer.specificItemDesc')}</p>
                  </div>
                </label>
                <label className='radio-card'>
                  <input
                    type='radio'
                    name='preferenceType'
                    value='open'
                    checked={formData.preferenceType === 'open'}
                    onChange={handleChange}
                  />
                  <div>
                    <strong>{t('createOffer.openToOffers')}</strong>
                    <p>{t('createOffer.openToOffersDesc')}</p>
                  </div>
                </label>
              </div>
              {errors.preferenceType && <p className='field-error'>{errors.preferenceType}</p>}

              {formData.preferenceType === 'specific' && (
                <>
                  <label htmlFor='preferenceDetail'>{t('createOffer.preferenceDetail')}</label>
                  <textarea
                    id='preferenceDetail'
                    name='preferenceDetail'
                    value={formData.preferenceDetail}
                    onChange={handleChange}
                    placeholder={t('createOffer.preferenceDetail')}
                    rows='4'
                  />
                  {errors.preferenceDetail && <p className='field-error'>{errors.preferenceDetail}</p>}
                </>
              )}

              <label htmlFor='condition'>{t('createOffer.condition')}</label>
              <select id='condition' name='condition' value={formData.condition} onChange={handleChange}>
                <option value='excellent'>{t('createOffer.excellent')}</option>
                <option value='good'>{t('createOffer.good')}</option>
                <option value='fair'>{t('createOffer.fair')}</option>
                <option value='needs-repair'>{t('createOffer.needsRepair')}</option>
              </select>
              {errors.condition && <p className='field-error'>{errors.condition}</p>}
            </div>
          )}

          {step === 4 && (
            <div className='form-step'>
              <h2>{t('createOffer.step4Title')}</h2>
              <label htmlFor='location'>{t('createOffer.location')}</label>
              <input
                id='location'
                name='location'
                value={formData.location}
                onChange={handleChange}
                placeholder={t('createOffer.location')}
              />
              {errors.location && <p className='field-error'>{errors.location}</p>}

              <label htmlFor='contact'>{t('createOffer.contactInfo')}</label>
              <input
                id='contact'
                name='contact'
                value={formData.contact}
                onChange={handleChange}
                placeholder={t('createOffer.contactInfo')}
              />
              {errors.contact && <p className='field-error'>{errors.contact}</p>}
            </div>
          )}

          {step === 5 && (
            <div className='form-step'>
              <h2>{t('createOffer.step5Title')}</h2>
              <p>{t('createOffer.photoInstruction')}</p>

              <label className={`file-dropzone ${dragActive ? 'active' : ''}`} onDragOver={handleDragOver} onDragLeave={handleDragLeave} onDrop={handleDrop}>
                <input
                  type='file'
                  accept='image/*'
                  multiple
                  capture='environment'
                  onChange={handleFilesSelected}
                  className='file-input'
                />
                <div>
                  <strong>{t('createOffer.dragDrop')}</strong>
                  <p>{t('createOffer.tapToChoose')}</p>
                </div>
              </label>
              {errors.images && <p className='field-error'>{errors.images}</p>}
              <p className='image-counter'>{t('createOffer.imagesSelected', { count: formData.images.length })}</p>

              {formData.images.length > 0 && (
                <div className='image-preview-grid'>
                  {formData.images.map((image, index) => (
                    <div key={index} className='preview-card'>
                      <img src={image.preview} alt={`Upload preview ${index + 1}`} />
                      <button type='button' className='remove-image' onClick={() => removeImage(index)}>
                        {t('createOffer.removeImage')}
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          <div className='form-actions'>
            <button type='button' className='secondary-btn' onClick={handleBack} disabled={step === 1}>
              {t('createOffer.back')}
            </button>
            {step < 5 ? (
              <button type='button' className='primary-btn' onClick={handleNext}>
                {t('createOffer.next')}
              </button>
            ) : (
              <button type='submit' className='primary-btn'>
                {t('createOffer.createOffer')}
              </button>
            )}
          </div>

          {statusMessage && <p className='success-message'>{statusMessage}</p>}
          {errorMessage && <p className='error-message'>{errorMessage}</p>}
        </form>
      </div>
    </main>
  )
}

export default CreateOffer
