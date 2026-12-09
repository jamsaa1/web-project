import { useState } from 'react'
import './UserSearch.css'

export default function UserSearch() {
  const [searchTerm, setSearchTerm] = useState('')
  const [users, setUsers] = useState([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [searched, setSearched] = useState(false)

  async function handleSearch(event) {
    event.preventDefault()

    if (!searchTerm.trim()) return

    setLoading(true)
    setError('')
    setSearched(false)
    setUsers([])

    try {
      const response = await fetch(
        `/api/users?search=${encodeURIComponent(searchTerm.trim())}`
      )

      if (!response.ok) {
        throw new Error('Käyttäjähaku epäonnistui.')
      }

      const data = await response.json()
      setUsers(data.users)
      setSearched(true)
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="kayttajahaku">
      <h1>Etsi käyttäjiä</h1>

      <form onSubmit={handleSearch}>
        <input
          type="text"
          placeholder="Kirjoita käyttäjänimi"
          aria-label="Käyttäjänimi"
          value={searchTerm}
          onChange={(event) => setSearchTerm(event.target.value)}
          maxLength={50}
        />

        <button type="submit" disabled={loading}>
          {loading ? 'Haetaan...' : 'Hae'}
        </button>
      </form>

      {error && <p role="alert">{error}</p>}

      {searched && users.length === 0 && (
        <p>Käyttäjiä ei löytynyt.</p>
      )}

      {users.map((user) => (
        <div className="hakutulos" key={user.id}>
          <a href={`/kayttajat/${user.id}`}>
            👤 {user.name}
          </a>
        </div>
      ))}
    </div>
  )
}
