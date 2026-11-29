import { useEffect, useState } from 'react'

export default function PublicProfile() {
  const userId = window.location.pathname.split('/')[2]

  const [profile, setProfile] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    async function loadProfile() {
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
    return <p>Ladataan profiilia...</p>
  }

  if (error) {
    return <p>{error}</p>
  }

  return (
    <div className="profiilisivu">
      <h1>Julkinen profiili</h1>

      <div className="profiilitiedot">
        <div className="profiilikuva">👤</div>
        <h2>{profile.name}</h2>
      </div>

      <div className="profiilisisalto">
        <section className="profiiliosio">
          <h3>Julkiset listat</h3>
          <p>Ei näytettäviä listoja.</p>
        </section>
      </div>
    </div>
  )
}
