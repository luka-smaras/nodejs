import { useState, useEffect } from 'react'
import '../styles/ManageAccount.css'

function ManageAccount() {
  const [user, setUser] = useState(null)
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    location: '',
    bio: ''
  })
  const [saved, setSaved] = useState(false)

  useEffect(() => {
    const storedUser = localStorage.getItem('user')
    if (storedUser) {
      const userData = JSON.parse(storedUser)
      setUser(userData)
      setFormData(prev => ({ ...prev, name: userData.name, email: userData.email }))
    }
  }, [])

  const handleChange = (e) => {
    const { name, value } = e.target
    setFormData(prev => ({ ...prev, [name]: value }))
  }

  const handleSubmit = (e) => {
    e.preventDefault()
    localStorage.setItem('user', JSON.stringify({ ...user, name: formData.name }))
    setSaved(true)
    setTimeout(() => setSaved(false), 2000)
  }

  if (!user) return <main className='manage-account-page'><p>Please log in.</p></main>

  return (
    <main className='manage-account-page'>
      <div className='manage-container'>
        <h1>Manage Account</h1>

        <form onSubmit={handleSubmit} className='account-form'>
          <section className='form-section'>
            <h2>Personal Information</h2>

            <div className='form-group'>
              <label htmlFor='name'>Full Name</label>
              <input
                id='name'
                name='name'
                value={formData.name}
                onChange={handleChange}
                placeholder='Your name'
              />
            </div>

            <div className='form-group'>
              <label htmlFor='email'>Email Address</label>
              <input
                id='email'
                name='email'
                type='email'
                value={formData.email}
                onChange={handleChange}
                placeholder='your@email.com'
              />
            </div>

            <div className='form-group'>
              <label htmlFor='location'>Location</label>
              <input
                id='location'
                name='location'
                value={formData.location}
                onChange={handleChange}
                placeholder='City, State'
              />
            </div>
          </section>

          <section className='form-section'>
            <h2>About You</h2>

            <div className='form-group'>
              <label htmlFor='bio'>Bio</label>
              <textarea
                id='bio'
                name='bio'
                value={formData.bio}
                onChange={handleChange}
                placeholder='Tell us about yourself and your trading interests'
                rows='4'
              />
            </div>
          </section>

          <div className='form-actions'>
            <button type='submit' className='save-btn'>Save Changes</button>
          </div>

          {saved && <p className='success-message'>✓ Changes saved successfully!</p>}
        </form>

        <section className='danger-zone'>
          <h2>Danger Zone</h2>
          <button className='delete-btn'>Delete Account</button>
        </section>
      </div>
    </main>
  )
}

export default ManageAccount
