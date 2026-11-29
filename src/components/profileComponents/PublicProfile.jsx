import { useEffect, useState } from 'react'
import './ProfilePage.css'

export default function PublicProfile() {
  const userId = window.location.pathname.split('/')[2]

  const [profile, setProfile] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    async function loadProfile() {
      setLoading(true)
      setError('')

      try {
        const response = await fetch(`/api/users/${userId}`)

        if (!response.ok) {
          throw new Error('Käyttäjän profiilia ei löytynyt.')
        }

        const data = await response.json()
        setProfile(data.user)
      } catch (err) {
        setError(err.message)
      } finally {
        setLoading(false)
      }
    }

    loadProfile()
  }, [userId])

  if (loading) {
    return (
      <div className="profiilisivu">
        <p>Ladataan profiilia...</p>
      </div>
    )
  }

  if (error || !profile) {
    return (
      <div className="profiilisivu">
        <p>{error || 'Käyttäjän profiilia ei löytynyt.'}</p>
      </div>
    )
  }

  return (
    <div className="profiilisivu">
      <h1 id="Otsikko">Julkinen profiili</h1>

      <div className="profiilitiedot">
        <div className="profiilikuva">👤</div>
        <h2>{profile.name}</h2>
      </div>

      <div className="profiilisisalto">
        <section className="profiiliosio">
          <h3>Julkiset arvostelut</h3>
          <p>Julkiset arvostelut tulee tähän!!</p>
        </section>
      </div>
    </div>
  )
}
