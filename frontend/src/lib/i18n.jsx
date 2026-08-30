import { createContext, useContext, useMemo, useState } from 'react'

const translations = {
  en: {
    nav: {
      home: 'Home',
      browse: 'Browse',
      favorites: 'Favorites',
      myOffers: 'My Offers',
      messages: 'Messages',
      about: 'About',
      profile: 'Profile',
      manageAccount: 'Account Settings',
      settings: 'Settings',
      signIn: 'Sign In',
      createAccount: 'Create Account',
      logout: 'Log Out',
      searchPlaceholder: 'Search items...',
      search: 'Search',
      guest: 'Guest'
    },
    home: {
      welcomeTitle: 'Welcome to SwapSpot',
      welcomeSubtitle: 'Trade anything with anyone. No money needed!',
      latestOffers: 'Latest Offers',
      loading: 'Loading...'
    },
    login: {
      title: 'Welcome to SwapSpot',
      subtitle: 'Sign in to your account',
      email: 'Email Address',
      emailPlaceholder: 'your@email.com',
      password: 'Password',
      passwordPlaceholder: '••••••••',
      signInButton: 'Sign In',
      noAccount: "Don't have an account?",
      createAccountLink: 'Create one',
      errorRequired: 'Please fill in all fields.'
    },
    signup: {
      title: 'Create a SwapSpot Account',
      subtitle: 'Join the community and start trading items.',
      name: 'Full Name',
      namePlaceholder: 'Your name',
      email: 'Email Address',
      emailPlaceholder: 'your@email.com',
      password: 'Password',
      passwordPlaceholder: '••••••••',
      profilePicture: 'Profile Picture',
      confirmPassword: 'Confirm Password',
      confirmPasswordPlaceholder: 'Repeat your password',
      createAccountButton: 'Create Account',
      haveAccount: 'Already have an account?',
      signInLink: 'Sign in',
      errorRequired: 'Please fill in all fields.',
      errorPasswordMatch: 'Passwords must match.',
      successMessage: 'Account created successfully!'
    },
    footer: {
      about: 'About SwapSpot',
      howItWorks: 'How It Works',
      blog: 'Blog',
      safety: 'Safety',
      guidelines: 'Guidelines',
      report: 'Report',
      community: 'Community',
      contact: 'Contact',
      support: 'Support',
      feedback: 'Feedback',
      legal: 'Legal',
      privacy: 'Privacy Policy',
      terms: 'Terms of Service',
      cookies: 'Cookies',
      copyright: '© 2026 SwapSpot. All rights reserved.'
    },
    about: {
      title: 'About SwapSpot',
      missionTitle: 'Our Mission',
      missionText: 'SwapSpot aims to revolutionize how people exchange items by creating a peer-to-peer marketplace that eliminates the need for money. We believe in sustainable consumption, community building, and giving items a second life.',
      whyChooseTitle: 'Why Choose SwapSpot?',
      fairTradingTitle: 'Fair Trading',
      fairTradingText: 'Trade directly with others. No hidden fees, no middleman. Just fair exchanges between community members.',
      sustainableTitle: 'Sustainable',
      sustainableText: 'Reduce waste and promote circular economy. Give your items a second life and find treasures from others.',
      communityTitle: 'Community Driven',
      communityText: 'Join a growing community of conscious consumers. Connect with like-minded people in your area.',
      secureTitle: 'Safe & Secure',
      secureText: 'Trusted user profiles, ratings, and reviews. Trade with confidence knowing you are protected.',
      howItWorksTitle: 'How It Works',
      step1Title: 'Create Your Profile',
      step1Text: 'Sign up and tell the community about yourself and what you are interested in trading.',
      step2Title: 'List Your Items',
      step2Text: 'Post photos and descriptions of items you want to trade. Be detailed to attract great offers.',
      step3Title: 'Browse & Make Offers',
      step3Text: 'Explore what others are offering. When you find something great, make an offer or message the seller.',
      step4Title: 'Complete Your Trade',
      step4Text: 'Arrange meetup details, complete the exchange, and leave feedback for future trades.',
      safetyTitle: 'Trading Safety Tips',
      tip1: 'Always meet in public places during daylight hours.',
      tip2: 'Verify item condition and authenticity before trading.',
      tip3: 'Check user profiles and ratings before committing to a trade.',
      tip4: 'Use in-app messaging to communicate initially.',
      tip5: 'Report suspicious activity to our support team.',
      tip6: 'Take photos of items before and after trade for protection.',
      contactTitle: 'Get In Touch',
      contactText: 'Have questions? Our support team is here to help.',
      contactButton: 'Contact Us'
    },
    favorites: {
      title: 'My Favorites',
      emptyMessage: 'You have not saved any favorites yet.',
      emptyHelp: 'Browse offers and click the flag icon to save them for later!'
    },
    profile: {
      loginPrompt: 'Please log in to view your profile.',
      memberSince: 'Member since 2026',
      totalOffers: 'Total Offers',
      averageRating: 'Average Rating',
      completedTrades: 'Completed Trades',
      positiveFeedback: 'Positive Feedback',
      aboutTitle: 'About',
      aboutText: 'Add your bio here to help others know more about you and your trading interests.',
      contactInfoTitle: 'Contact Information',
      emailLabel: 'Email:',
      locationLabel: 'Location:',
      memberSinceLabel: 'Member Since:'
    },
    settings: {
      title: 'Account Settings',
      notificationsTitle: 'Notifications',
      privacyTitle: 'Privacy',
      accountTitle: 'Account Information',
      emailNotifications: 'Email Notifications',
      tradeAlerts: 'Trade Alerts',
      marketingEmails: 'Marketing Emails',
      privateProfile: 'Private Profile',
      showLocation: 'Show Location',
      changePassword: 'Change Password',
      deleteAccount: 'Delete Account',
      personalInfoTitle: 'Personal Information',
      aboutYouTitle: 'About You',
      nameLabel: 'Full Name',
      emailLabel: 'Email Address',
      locationLabel: 'Location',
      bioLabel: 'Bio',
      aboutText: 'Add your bio here to help others know more about you and your trading interests.',
      contactTitle: 'Contact Details',
      saveChanges: 'Save Changes',
      savedSuccess: '✓ Changes saved successfully!',
      dangerZoneTitle: 'Danger Zone',
      deleteAccountButton: 'Delete Account',
      profilePicture: 'Profile Picture'
    },
    browse: {
      title: 'Browse Offers',
      showingAll: 'Showing all categories',
      showingCategory: 'Showing category',
      resultsFor: 'Results for',
      inCategory: 'in',
      noResults: 'No offers found matching your search.'
    },
    tradeOffer: {
      back: '← Back to Offers',
      offering: 'Offering',
      lookingFor: 'Looking for',
      aboutItem: 'About This Item',
      details: 'Details',
      notFound: 'Offer not found.',
      unknownCondition: 'Condition unknown',
      anonymousSeller: 'Seller',
      openToOffers: 'Open to offers',
      noDescription: 'No description available.'
    },
    createOffer: {
      title: 'Create a New Offer',
      subtitle: 'Complete each step to create your trade listing.',
      step1Title: 'What do you want to offer?',
      itemName: 'Item Name',
      category: 'Category',
      selectCategory: 'Select a category',
      step2Title: 'Tell buyers about your product',
      description: 'Description',
      step3Title: 'What do you want in return?',
      specificItem: 'Specific item',
      specificItemDesc: 'I want something specific in return.',
      openToOffers: 'Open to offers',
      openToOffersDesc: 'I am happy to review any good offers.',
      preferenceDetail: 'What would you like?',
      condition: 'Condition',
      excellent: 'Excellent',
      good: 'Good',
      fair: 'Fair',
      needsRepair: 'Needs Repair',
      step4Title: 'Where is it located?',
      location: 'Location',
      contactInfo: 'Contact Info',
      step5Title: 'Attach photos of your item',
      photoInstruction: 'Select or drop up to 10 images. Minimum 1 required.',
      dragDrop: 'Drag & drop photos here',
      tapToChoose: 'or tap to choose from your device or camera roll',
      imagesSelected: '{count} / 10 images selected',
      removeImage: 'Remove',
      back: 'Back',
      next: 'Next',
      createOffer: 'Create Offer',
      validation: {
        itemName: 'Please enter the item name.',
        category: 'Please choose a category.',
        description: 'Please describe your item.',
        preferenceType: 'Please choose whether you want something specific.',
        preferenceDetail: 'Please describe what you want in return.',
        condition: 'Please select condition.',
        location: 'Please enter your location.',
        contact: 'Please enter your contact details.',
        images: 'Please add at least one photo.'
      },
      loginRequired: 'Please sign in to create an offer.',
      offerCreated: 'Your offer has been created successfully!'
    },
    messages: {
      title: 'Messages',
      placeholder: 'Type a message...',
      send: 'Send',
      noConversations: 'No conversations yet.',
      unknownUser: 'Unknown User'
    },
    myOffers: {
      title: 'My Offers',
      createNewOffer: '+ Create New Offer',
      empty: "You haven't created any offers yet.",
      loading: 'Loading your offers...'
    },
    offerCard: {
      makeOffer: 'Make Offer',
      addFav: 'Add to favorites',
      removeFav: 'Remove from favorites'
    },
    offerForm: {
      title: 'Make Your Offer',
      subtitle: 'Interested in this item? Offer yours!',
      itemName: 'What are you offering? *',
      itemNamePlaceholder: 'E.g., Laptop, Watch, etc.',
      itemDescription: 'Describe your item *',
      itemDescriptionPlaceholder: 'Tell them about your item, condition, brand, model...',
      condition: 'Item Condition *',
      excellent: 'Excellent',
      good: 'Good',
      fair: 'Fair',
      needsRepair: 'Needs Repair',
      location: 'Your Location *',
      locationPlaceholder: 'Location',
      contact: 'Contact Info *',
      contactPlaceholder: 'Email or phone',
      message: 'Message (Optional)',
      messagePlaceholder: 'Add a personal message...',
      submit: 'Send Offer',
      successMessage: 'Your offer request was sent.',
      loginRequired: 'Please sign in to send an offer.',
      noOfferSelected: 'No offer selected to message.'
    },
    notFound: {
      title: 'Page Not Found',
      message: 'Sorry, the page you are looking for does not exist. It might have been moved or deleted.',
      backHome: 'Back to Home'
    }
  },
  sr: {
    nav: {
      home: 'Početna',
      browse: 'Pretraži',
      favorites: 'Favoriti',
      myOffers: 'Moje ponude',
      messages: 'Poruke',
      about: 'O nama',
      profile: 'Profil',
      manageAccount: 'Podešavanja naloga',
      settings: 'Podešavanja',
      signIn: 'Prijava',
      createAccount: 'Kreiraj nalog',
      logout: 'Odjavi se',
      searchPlaceholder: 'Pretraži artikle...',
      search: 'Traži',
      guest: 'Gost'
    },
    home: {
      welcomeTitle: 'Dobrodošli na SwapSpot',
      welcomeSubtitle: 'Zamenite bilo šta sa bilo kim. Bez novca!',
      latestOffers: 'Najnovije ponude',
      loading: 'Učitavanje...'
    },
    login: {
      title: 'Dobrodošli na SwapSpot',
      subtitle: 'Prijavite se na svoj nalog',
      email: 'Email adresa',
      emailPlaceholder: 'vas@email.com',
      password: 'Lozinka',
      passwordPlaceholder: '••••••••',
      signInButton: 'Prijavi se',
      noAccount: 'Nemate nalog?',
      createAccountLink: 'Kreirajte jedan',
      errorRequired: 'Popunite sva polja.'
    },
    signup: {
      title: 'Kreirajte SwapSpot nalog',
      subtitle: 'Pridružite se zajednici i počnite da razmenjujete artikle.',
      name: 'Puno ime',
      namePlaceholder: 'Vaše ime',
      email: 'Email adresa',
      emailPlaceholder: 'vas@email.com',
      password: 'Lozinka',
      passwordPlaceholder: '••••••••',
      confirmPassword: 'Potvrdite lozinku',
      confirmPasswordPlaceholder: 'Ponovite lozinku',
      profilePicture: 'Profilna slika',
      createAccountButton: 'Kreiraj nalog',
      haveAccount: 'Već imate nalog?',
      signInLink: 'Prijavite se',
      errorRequired: 'Popunite sva polja.',
      errorPasswordMatch: 'Lozinke se moraju poklapati.',
      successMessage: 'Nalog je uspešno kreiran!'
    },
    footer: {
      about: 'O nama',
      howItWorks: 'Kako radi',
      blog: 'Blog',
      safety: 'Sigurnost',
      guidelines: 'Smernice',
      report: 'Prijavi',
      community: 'Zajednica',
      contact: 'Kontakt',
      support: 'Podrška',
      feedback: 'Povratne informacije',
      legal: 'Pravni',
      privacy: 'Politika privatnosti',
      terms: 'Uslovi korišćenja',
      cookies: 'Kolačići',
      copyright: '© 2026 SwapSpot. Sva prava zadržana.'
    },
    about: {
      title: 'O SwapSpot-u',
      missionTitle: 'Naša misija',
      missionText: 'SwapSpot ima za cilj da revolucioniše način na koji ljudi razmenjuju stvari stvaranjem peer-to-peer tržišta bez novca. Verujemo u održivu potrošnju, izgradnju zajednice i pružanje drugog života predmetima.',
      whyChooseTitle: 'Zašto odabrati SwapSpot?',
      fairTradingTitle: 'Fer razmena',
      fairTradingText: 'Razmenjujte direktno sa drugima. Nema skrivenih naknada, nema posrednika. Samo fer razmene između članova zajednice.',
      sustainableTitle: 'Održivo',
      sustainableText: 'Smanjite otpad i promovišite cirkularnu ekonomiju. Dajte predmetima drugi život i pronađite blago kod drugih.',
      communityTitle: 'Vođeno zajednicom',
      communityText: 'Pridružite se rastućoj zajednici svesnih potrošača. Povežite se sa istomišljenicima u vašoj okolini.',
      secureTitle: 'Sigurno i zaštićeno',
      secureText: 'Pouzdani korisnički profili, ocene i recenzije. Razmenjujte sa poverenjem znajući da ste zaštićeni.',
      howItWorksTitle: 'Kako radi',
      step1Title: 'Kreirajte svoj profil',
      step1Text: 'Prijavite se i recite zajednici o sebi i šta želite da razmenjujete.',
      step2Title: 'Objavite svoje predmete',
      step2Text: 'Postavite fotografije i opise predmeta koje želite da razmenite. Budite detaljni kako biste privukli odlične ponude.',
      step3Title: 'Pretražujte i nudite',
      step3Text: 'Istražite šta drugi nude. Kada pronađete nešto sjajno, pošaljite ponudu ili poruku prodavcu.',
      step4Title: 'Završite razmenu',
      step4Text: 'Dogovorite detalje susreta, završite razmenu i ostavite povratnu informaciju za buduće transakcije.',
      safetyTitle: 'Saveti za sigurnu razmenu',
      tip1: 'Uvek se sastajte na javnim mestima tokom dnevnog svetla.',
      tip2: 'Proverite stanje i autentičnost predmeta pre razmene.',
      tip3: 'Proverite korisničke profile i ocene pre nego što se obavežete na razmenu.',
      tip4: 'Koristite poruke u aplikaciji za početnu komunikaciju.',
      tip5: 'Prijavite sumnjive aktivnosti našem timu za podršku.',
      tip6: 'Slikajte predmete pre i posle razmene radi zaštite.',
      contactTitle: 'Stupite u kontakt',
      contactText: 'Imate pitanja? Naš tim za podršku je ovde da pomogne.',
      contactButton: 'Kontaktirajte nas'
    },
    favorites: {
      title: 'Moji favoriti',
      emptyMessage: 'Još niste sačuvali favorite.',
      emptyHelp: 'Pretražite ponude i kliknite na zastavicu da ih sačuvate za kasnije!'
    },
    profile: {
      loginPrompt: 'Molimo prijavite se da biste videli svoj profil.',
      memberSince: 'Član od 2026',
      totalOffers: 'Ukupno ponuda',
      averageRating: 'Prosečna ocena',
      completedTrades: 'Završene razmene',
      positiveFeedback: 'Pozitivne povratne informacije',
      aboutTitle: 'O',
      aboutText: 'Dodajte svoj opis kako bi drugi znali više o vama i vašim interesovanjima za razmenu.',
      contactInfoTitle: 'Kontakt informacije',
      emailLabel: 'Email:',
      locationLabel: 'Lokacija:',
      memberSinceLabel: 'Član od:'
    },
    settings: {
      title: 'Podešavanja naloga',
      notificationsTitle: 'Obaveštenja',
      privacyTitle: 'Privatnost',
      accountTitle: 'Informacije o nalogu',
      emailNotifications: 'Email obaveštenja',
      tradeAlerts: 'Obaveštenja o razmeni',
      marketingEmails: 'Marketinški emailovi',
      privateProfile: 'Privatni profil',
      showLocation: 'Prikaži lokaciju',
      changePassword: 'Promeni lozinku',
      deleteAccount: 'Obriši nalog',
      personalInfoTitle: 'Lične informacije',
      aboutYouTitle: 'O vama',
      nameLabel: 'Puno ime',
      emailLabel: 'Email adresa',
      locationLabel: 'Lokacija',
      bioLabel: 'Biografija',
      contactTitle: 'Detalji za kontakt',
      saveChanges: 'Sačuvaj izmene',
      savedSuccess: '✓ Izmene su uspešno sačuvane!',
      dangerZoneTitle: 'Rizična zona',
      deleteAccountButton: 'Obriši nalog',
      profilePicture: 'Profilna slika'
    },
    browse: {
      title: 'Pretraži ponude',
      showingAll: 'Prikaz svih kategorija',
      showingCategory: 'Prikaz kategorije',
      resultsFor: 'Rezultati za',
      inCategory: 'u',
      noResults: 'Nema ponuda koje odgovaraju vašoj pretrazi.'
    },
    tradeOffer: {
      back: '← Nazad na ponude',
      offering: 'Nudi',
      lookingFor: 'Traži',
      aboutItem: 'O ovom artiklu',
      details: 'Detalji',
      notFound: 'Ponuda nije pronađena.',
      unknownCondition: 'Nepoznato stanje',
      anonymousSeller: 'Prodavac',
      openToOffers: 'Otvoreno za ponude',
      noDescription: 'Nema opisa.'
    },
    createOffer: {
      title: 'Kreirajte novu ponudu',
      subtitle: 'Popunite korak po korak kako biste napravili svoj oglas.',
      step1Title: 'Šta želite da ponudite?',
      itemName: 'Naziv artikla',
      category: 'Kategorija',
      selectCategory: 'Izaberite kategoriju',
      step2Title: 'Recite kupcima o svom proizvodu',
      description: 'Opis',
      step3Title: 'Šta želite zauzvrat?',
      specificItem: 'Specifičan artikal',
      specificItemDesc: 'Želim nešto specifično zauzvrat.',
      openToOffers: 'Otvoreno za ponude',
      openToOffersDesc: 'Spreman sam da razmotrim dobre ponude.',
      preferenceDetail: 'Šta biste želeli?',
      condition: 'Stanje',
      excellent: 'Odlično',
      good: 'Dobro',
      fair: 'Zadovoljavajuće',
      needsRepair: 'Treba popravku',
      step4Title: 'Gde se nalazi?',
      location: 'Lokacija',
      contactInfo: 'Kontakt',
      step5Title: 'Priložite fotografije artikla',
      photoInstruction: 'Izaberite ili prevucite do 10 slika. Minimalno 1 je obavezno.',
      dragDrop: 'Prevucite i otpustite fotografije ovde',
      tapToChoose: 'ili dodirnite da izaberete iz uređaja ili galerije',
      imagesSelected: '{count} / 10 izabranih slika',
      removeImage: 'Ukloni',
      back: 'Nazad',
      next: 'Dalje',
      createOffer: 'Kreiraj ponudu',
      validation: {
        itemName: 'Unesite naziv artikla.',
        category: 'Izaberite kategoriju.',
        description: 'Opišite svoj predmet.',
        preferenceType: 'Odaberite da li želite nešto specifično.',
        preferenceDetail: 'Opišite šta želite zauzvrat.',
        condition: 'Odaberite stanje.',
        location: 'Unesite svoju lokaciju.',
        contact: 'Unesite svoje kontakt podatke.',
        images: 'Dodajte najmanje jednu fotografiju.'
      },
      loginRequired: 'Prijavite se da biste kreirali ponudu.',
      offerCreated: 'Vaša ponuda je uspešno kreirana!'
    },
    messages: {
      title: 'Poruke',
      placeholder: 'Unesite poruku...',
      send: 'Pošalji',
      noConversations: 'Još nema konverzacija.',
      unknownUser: 'Nepoznat korisnik'
    },
    myOffers: {
      title: 'Moje ponude',
      createNewOffer: '+ Kreiraj novu ponudu',
      empty: 'Još niste kreirali nijednu ponudu.',
      loading: 'Učitavanje vaših ponuda...'
    },
    offerCard: {
      makeOffer: 'Pošalji ponudu',
      addFav: 'Dodaj u favorite',
      removeFav: 'Ukloni iz favorita'
    },
    offerForm: {
      title: 'Pošaljite svoju ponudu',
      subtitle: 'Zainteresovani ste za ovaj artikal? Ponudite svoj!',
      itemName: 'Šta nudite? *',
      itemNamePlaceholder: 'Npr. laptop, sat, itd.',
      itemDescription: 'Opišite svoj predmet *',
      itemDescriptionPlaceholder: 'Recite im o predmetu, stanju, brendu, modelu...',
      condition: 'Stanje predmeta *',
      excellent: 'Odlično',
      good: 'Dobro',
      fair: 'Zadovoljavajuće',
      needsRepair: 'Treba popravku',
      location: 'Vaša lokacija *',
      locationPlaceholder: 'Grad, Država',
      contact: 'Kontakt *',
      contactPlaceholder: 'Email ili telefon',
      message: 'Poruka (opciono)',
      messagePlaceholder: 'Dodajte ličnu poruku...',
      submit: 'Pošalji ponudu',
      successMessage: 'Vaša ponuda je poslata.',
      loginRequired: 'Prijavite se da biste poslali ponudu.',
      noOfferSelected: 'Nije odabrana ponuda za poruku.'
    },
    notFound: {
      title: 'Stranica nije pronađena',
      message: 'Stranica koju tražite ne postoji. Možda je premešćena ili obrisana.',
      backHome: 'Nazad na početnu'
    }
  }
}

const LocaleContext = createContext()

function getValue(obj, key) {
  const entry = key.split('.').reduce((current, part) => (current ? current[part] : undefined), obj)
  return entry
}

function LocaleProvider({ children }) {
  const [locale, setLocale] = useState(() => localStorage.getItem('locale') || 'en')

  const value = useMemo(() => ({
    locale,
    setLocale: (nextLocale) => {
      localStorage.setItem('locale', nextLocale)
      setLocale(nextLocale)
    }
  }), [locale])

  return (
    <LocaleContext.Provider value={value}>
      {children}
    </LocaleContext.Provider>
  )
}

function useLocale() {
  const context = useContext(LocaleContext)
  if (!context) {
    throw new Error('useLocale must be used within LocaleProvider')
  }
  return context
}

function useTranslate() {
  const { locale } = useLocale()
  return (key, params = {}) => {
    const value = getValue(translations[locale], key) || getValue(translations.en, key) || key
    return typeof value === 'string'
      ? value.replace(/\{(\w+)\}/g, (_, match) => params[match] ?? `{${match}}`)
      : value
  }
}

export { LocaleProvider, useLocale, useTranslate }
