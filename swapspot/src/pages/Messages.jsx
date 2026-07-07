import { useState, useEffect, useMemo } from 'react'
import { useTranslate } from '../lib/i18n.jsx'
import { apiRequest } from '../lib/api.js'
import '../styles/Messages.css'

function Messages() {
  const t = useTranslate()
  const [messages, setMessages] = useState([])
  const [selectedConversation, setSelectedConversation] = useState(null)
  const [messageText, setMessageText] = useState('')
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [currentUser, setCurrentUser] = useState(null)

  useEffect(() => {
    const storedUser = localStorage.getItem('user')
    if (storedUser) {
      setCurrentUser(JSON.parse(storedUser))
    }

    apiRequest('/api/messages')
      .then((data) => {
        setMessages(data.messages || [])
      })
      .catch((err) => {
        setError(err.message)
      })
      .finally(() => {
        setLoading(false)
      })
  }, [])

  const conversations = useMemo(() => {
    const conversationMap = {}
    const userId = currentUser?.id

    messages.forEach((msg) => {
      const otherUser = msg.from?.id === userId ? msg.to : msg.from
      const key = `${otherUser?.id || 'unknown'}-${msg.offerId || 'none'}`
      if (!conversationMap[key]) {
        conversationMap[key] = {
          key,
          user: otherUser,
          offerId: msg.offerId,
          offerTitle: msg.offerTitle,
          lastMessage: msg.text,
          timestamp: msg.created_at,
          messages: []
        }
      }

      conversationMap[key].messages.push(msg)
      if (new Date(msg.created_at) > new Date(conversationMap[key].timestamp)) {
        conversationMap[key].lastMessage = msg.text
        conversationMap[key].timestamp = msg.created_at
      }
    })

    return Object.values(conversationMap).sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp))
  }, [messages, currentUser])

  useEffect(() => {
    if (!selectedConversation && conversations.length > 0) {
      setSelectedConversation(conversations[0].key)
    }
  }, [conversations, selectedConversation])

  const currentConversation = conversations.find((conv) => conv.key === selectedConversation) || conversations[0] || null

  const handleSendMessage = async () => {
    if (!messageText.trim() || !currentConversation) {
      return
    }

    try {
      await apiRequest('/api/messages', {
        method: 'POST',
        body: {
          offerId: currentConversation.offerId || undefined,
          toUserId: currentConversation.offerId ? undefined : currentConversation.user?.id,
          text: messageText
        }
      })

      setMessageText('')
      setMessages((prev) => [
        ...prev,
        {
          from: currentUser,
          to: currentConversation.user,
          text: messageText,
          created_at: new Date().toISOString(),
          offerId: currentConversation.offerId,
          offerTitle: currentConversation.offerTitle
        }
      ])
    } catch (err) {
      setError(err.message)
    }
  }

  return (
    <div className='messages-container'>
      <div className='messages-list'>
        <h2>{t('messages.title')}</h2>
        {loading && <p className='section-note'>{t('home.loading')}</p>}
        {error && <p className='error-message'>{error}</p>}

        {conversations.map((conv) => (
          <div
            key={conv.key}
            className={`conversation-item ${conv.key === selectedConversation ? 'active' : ''}`}
            onClick={() => setSelectedConversation(conv.key)}
          >
            <div className='conversation-avatar'>{conv.user?.name?.charAt(0) || '👤'}</div>
            <div className='conversation-info'>
              <div className='conversation-header'>
                <h3>{conv.user?.name || t('messages.unknownUser')}</h3>
                <span className='timestamp'>{new Date(conv.timestamp).toLocaleString()}</span>
              </div>
              <p className='last-message'>{conv.lastMessage}</p>
            </div>
          </div>
        ))}
      </div>

      <div className='messages-chat'>
        {currentConversation ? (
          <>
            <div className='chat-header'>
              <h2>{currentConversation.user?.name || t('messages.unknownUser')}</h2>
              <p className='chat-subtitle'>{currentConversation.offerTitle}</p>
            </div>

            <div className='messages-body'>
              {currentConversation.messages.map((msg, index) => (
                <div
                  key={index}
                  className={`message ${msg.from?.id === currentUser?.id ? 'sent' : 'received'}`}
                >
                  <div className='message-content'>
                    <p className='message-text'>{msg.text}</p>
                    <span className='message-time'>{new Date(msg.created_at).toLocaleTimeString()}</span>
                  </div>
                </div>
              ))}
            </div>

            <div className='message-input'>
              <input
                type='text'
                placeholder={t('messages.placeholder')}
                value={messageText}
                onChange={(e) => setMessageText(e.target.value)}
                onKeyPress={(e) => e.key === 'Enter' && handleSendMessage()}
              />
              <button onClick={handleSendMessage}>{t('messages.send')}</button>
            </div>
          </>
        ) : (
          <div className='empty-conversation'>
            <p>{t('messages.noConversations')}</p>
          </div>
        )}
      </div>
    </div>
  )
}

export default Messages
