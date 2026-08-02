import { useState, useEffect } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useTranslate } from '../../lib/i18n.jsx'
import logo from '../../assets/svg/logo-1.svg'
import '../../styles/layout/Header.css'
import ProfileIconPath from '../../assets/icons/User.svg'
import SettingsIconPath from '../../assets/icons/Setting_line.svg'
import LogoutIconPath from '../../assets/icons/Sign_out_squre.svg'
import LoginIconPath from '../../assets/icons/Sign_in_squre.svg'
import Flag from '../../assets/icons/Flag_alt.svg'
import Offers from '../../assets/icons/Arhive.svg'
//import Search from './assets/icons/Search.svg'

function Header(){
    const t = useTranslate()
    const [showCategories, setShowCategories] = useState(false)
    const [searchQuery, setSearchQuery] = useState('')
    const [user, setUser] = useState(null)
    const [showProfileMenu, setShowProfileMenu] = useState(false)
    const navigate = useNavigate()
    

    useEffect(() => {
        const storedUser = localStorage.getItem('user')
        if (storedUser) {
            setUser(JSON.parse(storedUser))
        }
    }, [])
    // listen for auth changes (login/signup) to update header immediately
    useEffect(() => {
        const onAuth = () => {
            const s = localStorage.getItem('user')
            setUser(s ? JSON.parse(s) : null)
        }
        window.addEventListener('authChange', onAuth)
        return () => window.removeEventListener('authChange', onAuth)
    }, [])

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

    const handleSearch = (e) => {
        e.preventDefault()
        if (searchQuery.trim()) {
            navigate(`/browse?search=${encodeURIComponent(searchQuery)}`)
            setSearchQuery('')
        }
    }

    const handleCategoryClick = (category) => {
        navigate(`/browse?category=${encodeURIComponent(category)}`)
        setShowCategories(false)
    }

    const handleLogout = () => {
        localStorage.removeItem('user')
        localStorage.removeItem('token')
        setUser(null)
        setShowProfileMenu(false)
        navigate('/home')
    }

    return(
        <>
            <header className='header'>
                <div className='nav-container'>
                    <div className='brand'>
                        <Link to='/'>
                            <img src={logo} alt='SwapSpot Logo' className='logo' />
                        </Link>
                    </div>
                    <nav className='nav-links'>
                        <Link to='/'>{t('nav.home')}</Link>
                        <button 
                            className='browse-btn'
                            onClick={() => setShowCategories(!showCategories)}
                        >
                            {t('nav.browse')} {showCategories ? '▲' : '▼'}
                        </button>
                        <Link to='/favorites'>{t('nav.favorites')}</Link>
                        <Link to='/messages'>{t('nav.messages')}</Link>
                    </nav>
                    <div className='search-bar'>
                        <input 
                            type='text' 
                            placeholder= {t('nav.searchPlaceholder')} 
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                            onKeyPress={(e) => e.key === 'Enter' && handleSearch(e)}
                        />
                        <button onClick={handleSearch}>{t('nav.search')}</button>
                    </div>

                    <div className='profile-container'>
                        <div className='profile-widget'>
                            <button 
                                className='profile-btn' 
                                onClick={() => setShowProfileMenu(!showProfileMenu)}
                                title={user ? user.name : t('nav.guest')}
                            >
                                <div className='profile-pic'>
                                    {user && user.profile_picture ? (
                                        <img src={user.profile_picture} alt={user.name} />
                                    ) : (
                                        '👤'
                                    )}
                                </div>
                                <span className='profile-name'>{user ? user.name : t('nav.guest')}</span>
                            </button>

                            {showProfileMenu && (
                                <div className='profile-menu'>
                                    {user ? (
                                        <>
                                            <Link to='/profile' onClick={() => setShowProfileMenu(false)}> <img src={ProfileIconPath} alt="profile" style={{ width: 18, height: 18 }} /> {t('nav.profile')}</Link>
                                            <Link to='/favorites' onClick={() => setShowProfileMenu(false)}> <img src={Flag} alt="favorites" style={{ width: 18, height: 18 }} /> {t('nav.favorites')}</Link>
                                            <Link to='/my-offers' onClick={() => setShowProfileMenu(false)}> <img src={Offers} alt="Offers" style={{ width: 18, height: 18 }} /> {t('nav.myOffers')}</Link>
                                            <Link to='/settings' onClick={() => setShowProfileMenu(false)}> <img src={SettingsIconPath} alt="settings" style={{ width: 18, height: 18 }} /> {t('nav.manageAccount')}</Link>
                                            <button className='logout-btn' onClick={handleLogout}><img src={LogoutIconPath} alt="logout" style={{ width: 18, height: 18 }} /> {t('nav.logout')}</button>
                                        </>
                                    ) : (
                                        <>
                                            <Link to='/login' onClick={() => setShowProfileMenu(false)}> <img src={LoginIconPath} alt="login" style={{ width: 18, height: 18 }} /> {t('nav.signIn')}</Link>
                                            <Link to='/create-account' onClick={() => setShowProfileMenu(false)}>📝 {t('nav.createAccount')}</Link>
                                        </>
                                    )}
                                </div>
                            )}
                        </div>
                    </div>
                    {showCategories && (
                        <div className='categories-dropdown'>
                            <div className='categories-container'>
                                {categories.map((category, index) => (
                                    <button 
                                        key={index} 
                                        className='category-item'
                                        onClick={() => handleCategoryClick(category)}
                                    >
                                        {category}
                                    </button>
                                ))}
                            </div>
                        </div>
                    )}
                </div>
            </header>
        </>
    )
}
export default Header