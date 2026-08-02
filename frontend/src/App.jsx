import { BrowserRouter, Routes, Route, useLocation } from 'react-router-dom'
import Header from './components/layout/Header.jsx'
import Footer from './components/layout/Footer.jsx'
import Home from './pages/Home.jsx'
import Messages from './pages/Messages.jsx'
import Browse from './pages/Browse.jsx'
import TradeOffer from './pages/TradeOffer.jsx'
import CreateOffer from './pages/CreateOffer.jsx'
import Login from './pages/Login.jsx'
import Signup from './pages/Signup.jsx'
import AboutUs from './pages/AboutUs.jsx'
import Profile from './pages/Profile.jsx'
import Settings from './pages/Settings.jsx'
import Favorites from './pages/Favorites.jsx'
import NotFound from './pages/NotFound.jsx'
import { LocaleProvider } from './lib/i18n.jsx'
import './styles/App.css'

function AppContent() {
  const location = useLocation()
  const authPages = ['/login', '/create-account']
  const showLayout = !authPages.includes(location.pathname)

  return (
    <LocaleProvider>
      <div className='app-wrapper'>
        {showLayout && <Header />}
        <Routes>
          <Route path='/' element={<Home />} />
          <Route path='/browse' element={<Browse />} />
          <Route path='/my-offers' element={<Profile />} />
          <Route path='/messages' element={<Messages />} />
          <Route path='/trade-offer/:id' element={<TradeOffer />} />
          <Route path='/create-offer' element={<CreateOffer />} />
          <Route path='/login' element={<Login />} />
          <Route path='/create-account' element={<Signup />} />
          <Route path='/about' element={<AboutUs />} />
          <Route path='/profile' element={<Profile />} />
          <Route path='/profile/:id' element={<Profile />} />
          <Route path='/settings' element={<Settings />} />
          <Route path='/manage-account' element={<Settings />} />
          <Route path='/favorites' element={<Favorites />} />
          <Route path='/404' element={<NotFound />} />
        </Routes>
        {showLayout && <Footer />}
      </div>
    </LocaleProvider>
  )
}

function App() {
  return (
    <BrowserRouter>
      <AppContent />
    </BrowserRouter>
  )
}

export default App
