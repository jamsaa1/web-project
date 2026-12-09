import { Fragment, useEffect, useRef, useState } from 'react'
import './GroupChat.css'

function GroupChat({ groupId, currentUserId }) {
  const [messages, setMessages] = useState([])
  const [error, setError] = useState('')
  const [messageText, setMessageText] = useState('')
  const [loading, setLoading] = useState(true)
  const [sending, setSending] = useState(false)

  // Viestien hakusana
  const [searchText, setSearchText] = useState('')

  // Uudet viestit ja vierityksen sijainti
  const [newMessageIds, setNewMessageIds] = useState([])
  const [isAtBottom, setIsAtBottom] = useState(true)

  const messagesContainerRef = useRef(null)
  const shouldScrollRef = useRef(true)
  const previousMessageIdsRef = useRef(null)

  // Suodatetaan viestit hakusanan perusteella
  const searchTerm = searchText.trim().toLowerCase()

  const filteredMessages = messages.filter((message) =>
    message.message_text.toLowerCase().includes(searchTerm)
  )

  // Haetaan viestit ja tarkistetaan uudet 5 sekunnin välein
  useEffect(() => {
    let cancelled = false
    let requestInProgress = false

    async function fetchMessages() {
      if (requestInProgress) return

      requestInProgress = true

      try {
        const response = await fetch(`/api/groups/${groupId}/messages`, {
          credentials: 'include'
        })

        if (!response.ok) {
          throw new Error('Viestien hakeminen epäonnistui')
        }

        const data = await response.json()

        if (!cancelled) {
          setMessages((previousMessages) => {
            const oldIds = previousMessages.map((message) => message.message_id)
            const newIds = data.map((message) => message.message_id)

            if (
              oldIds.length === newIds.length &&
              oldIds.every((id, index) => id === newIds[index])
            ) {
              return previousMessages
            }

            return data
          })

          setError('')
        }
      } catch (err) {
        if (!cancelled) {
          setError(err.message)
        }
      } finally {
        requestInProgress = false

        if (!cancelled) {
          setLoading(false)
        }
      }
    }

    setMessages([])
    setLoading(true)
    setError('')
    setSearchText('')
    shouldScrollRef.current = true

    // Nollataan uusien viestien tiedot ryhmän vaihtuessa
    setNewMessageIds([])
    setIsAtBottom(true)
    previousMessageIdsRef.current = null

    if (groupId) {
      fetchMessages()

      const intervalId = setInterval(fetchMessages, 5000)

      return () => {
        cancelled = true
        clearInterval(intervalId)
      }
    }

    setLoading(false)

    return () => {
      cancelled = true
    }
  }, [groupId])

  // Tunnistetaan saapuneet uudet viestit
  useEffect(() => {
    if (loading) return

    const currentIds = new Set(
      messages.map((message) => message.message_id)
    )

    const previousIds = previousMessageIdsRef.current

    previousMessageIdsRef.current = currentIds

    if (!previousIds || shouldScrollRef.current) return

    const incomingIds = messages
      .filter((message) =>
        !previousIds.has(message.message_id) &&
        Number(message.user_id) !== Number(currentUserId)
      )
      .map((message) => message.message_id)

    if (incomingIds.length > 0) {
      setNewMessageIds((previous) =>
        [...new Set([...previous, ...incomingIds])]
      )
    }
  }, [messages, loading, currentUserId])


  useEffect(() => {
    const container = messagesContainerRef.current

    if (container && shouldScrollRef.current && !searchTerm) {
      container.scrollTop = container.scrollHeight
      setIsAtBottom(true)
      setNewMessageIds([])
    }
  }, [messages, searchTerm])

  // Päivitetään hakusana 
  function handleSearch(value) {
    setSearchText(value)

    shouldScrollRef.current = !value.trim()

    const container = messagesContainerRef.current

    if (container && value.trim()) {
      container.scrollTop = 0
    }

    // Palataan uusimpiin viesteihin haun päättyessä
    if (!value.trim()) {
      setNewMessageIds([])
      setIsAtBottom(true)
    }
  }

  function handleScroll() {
    const container = messagesContainerRef.current

    if (!container || searchTerm) return

    const distanceFromBottom =
      container.scrollHeight - container.scrollTop - container.clientHeight

    shouldScrollRef.current = distanceFromBottom < 80

    // Nollataan laskuri keskustelun lopussa
    setIsAtBottom(shouldScrollRef.current)

    if (shouldScrollRef.current) {
      setNewMessageIds([])
    }
  }

  // Siirrytään keskustelun loppuun
  function scrollToLatest() {
    const container = messagesContainerRef.current

    if (!container) return

    shouldScrollRef.current = true
    container.scrollTop = container.scrollHeight

    setNewMessageIds([])
    setIsAtBottom(true)
  }

  async function handleSendMessage(event) {
    event.preventDefault()

    if (!messageText.trim() || sending || !groupId) return

    try {
      setSending(true)
      setError('')

      const response = await fetch(`/api/groups/${groupId}/messages`, {
        method: 'POST',
        credentials: 'include',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          messageText: messageText.trim()
        })
      })

      if (!response.ok) {
        throw new Error('Viestin lähettäminen epäonnistui')
      }

      const newMessage = await response.json()

      shouldScrollRef.current = true

      setMessages((previousMessages) => {
        if (
          previousMessages.some(
            (message) => message.message_id === newMessage.message_id
          )
        ) {
          return previousMessages
        }

        return [...previousMessages, newMessage]
      })

      setMessageText('')
    } catch (err) {
      setError(err.message)
    } finally {
      setSending(false)
    }
  }

  function formatTime(dateString) {
    return new Date(dateString).toLocaleTimeString('fi-FI', {
      hour: '2-digit',
      minute: '2-digit'
    })
  }

  // Muotoillaan viestin päivämäärä
  function formatDate(dateString) {
    return new Date(dateString).toLocaleDateString('fi-FI')
  }

  // Näytetään tänään ja eilen omilla teksteillä
  function formatDateLabel(dateString) {
    const date = formatDate(dateString)
    const today = new Date()
    const yesterday = new Date()

    yesterday.setDate(yesterday.getDate() - 1)

    if (date === formatDate(today)) {
      return `Tänään, ${date}`
    }

    if (date === formatDate(yesterday)) {
      return `Eilen, ${date}`
    }

    return date
  }

  return (
    <section className="group-chat">
      <h2>Ryhmän keskustelu</h2>

      {/* Viestien hakukenttä */}
      <div className="chat-search">
        <input
          type="text"
          value={searchText}
          onChange={(event) => handleSearch(event.target.value)}
          placeholder="Hae viesteistä..."
          aria-label="Hae viesteistä"
        />

        {searchText && (
          <button
            type="button"
            onClick={() => handleSearch('')}
          >
            Tyhjennä
          </button>
        )}
      </div>

      {/* Hakutulosten määrä */}
      {searchTerm && !loading && !error && (
        <p className="chat-search-results" role="status">
          Hakutuloksia: {filteredMessages.length}
        </p>
      )}

      {error && <p role="alert">{error}</p>}

      <div
        className="chat-messages"
        ref={messagesContainerRef}
        onScroll={handleScroll}
      >
        {loading && <p>Ladataan viestejä...</p>}

        {!loading && messages.length === 0 && !error && !searchTerm && (
          <p>Ei vielä viestejä. Aloita keskustelu!</p>
        )}

        {/* Ilmoitus jos hakutuloksia ei löydy */}
        {!loading && searchTerm && filteredMessages.length === 0 && !error && (
          <p>Hakusanalla ei löytynyt viestejä.</p>
        )}

        {filteredMessages.map((message, index) => {
          const isOwnMessage =
            currentUserId != null &&
            Number(message.user_id) === Number(currentUserId)

          // Tarkistetaan vaihtuuko viestin päivämäärä
          const showDate =
            index === 0 ||
            formatDate(message.created_at) !==
              formatDate(filteredMessages[index - 1].created_at)

          return (
            <Fragment key={message.message_id}>
              {/* Päivämäärä päivän ensimmäisen viestin yläpuolella */}
              {showDate && (
                <div className="chat-date-divider">
                  <span>{formatDateLabel(message.created_at)}</span>
                </div>
              )}

              {/* Erotetaan uudet viestit vanhoista */}
              {!searchTerm && message.message_id === newMessageIds[0] && (
                <div className="chat-new-divider">
                  <span>Uudet viestit</span>
                </div>
              )}

              <div
                className={`chat-message ${isOwnMessage ? 'own-message' : 'other-message'}`}
              >
                <strong>{isOwnMessage ? 'Sinä' : message.user_name}</strong>
                <p>{message.message_text}</p>
                <span className="chat-time">
                  {formatTime(message.created_at)}
                </span>
              </div>
            </Fragment>
          )
        })}
      </div>

      {/* Painike uusimpiin viesteihin siirtymiseen */}
      {!loading && !searchTerm && !isAtBottom && (
        <div className="chat-latest">
          <button
            type="button"
            onClick={scrollToLatest}
            className="chat-latest-button"
          >
            {newMessageIds.length === 1
              ? '1 uusi viesti ↓'
              : newMessageIds.length > 1
                ? `${newMessageIds.length} uutta viestiä ↓`
                : 'Uusimpiin viesteihin ↓'}
          </button>
        </div>
      )}

      <form className="chat-form" onSubmit={handleSendMessage}>
        <input
          type="text"
          value={messageText}
          onChange={(event) => setMessageText(event.target.value)}
          placeholder="Kirjoita viesti..."
          aria-label="Kirjoita viesti"
          maxLength={2000}
          disabled={sending || loading || !groupId}
        />

        <button
          type="submit"
          disabled={sending || loading || !messageText.trim() || !groupId}
        >
          {sending ? 'Lähetetään...' : 'Lähetä'}
        </button>
      </form>
    </section>
  )
}

export default GroupChat