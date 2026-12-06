import { useEffect, useState } from 'react'
import Logout from '../Logout'
import '../RecentReviews.css'
import './ProfilePage.css'

export default function ProfilePage({ user }) {
  const [reviews, setReviews] = useState([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [deletingReviewId, setDeletingReviewId] = useState(null)
  const [deleteError, setDeleteError] = useState('')

  // Käyttäjän omat ryhmät
  const [groups, setGroups] = useState([])
  const [groupsLoading, setGroupsLoading] = useState(true)
  const [groupsError, setGroupsError] = useState('')

  // Haetaan käyttäjän omat ryhmät
  useEffect(() => {
    if (!user) return

    let cancelled = false

    async function fetchMyGroups() {
      setGroupsLoading(true)
      setGroupsError('')

      try {
        const response = await fetch('/api/groups/my', {
          credentials: 'include'
        })

        if (!response.ok) {
          throw new Error('Ryhmien hakeminen epäonnistui.')
        }

        const data = await response.json()

        const myGroups = Array.isArray(data)
          ? data
          : data.groups

        if (!Array.isArray(myGroups)) {
          throw new Error('Ryhmien tietoja ei voitu lukea.')
        }

        if (!cancelled) {
          setGroups(myGroups)
        }
      } catch (err) {
        console.error(err)

        if (!cancelled) {
          setGroupsError(err.message)
        }
      } finally {
        if (!cancelled) {
          setGroupsLoading(false)
        }
      }
    }

    fetchMyGroups()

    return () => {
      cancelled = true
    }
  }, [user])

  // Haetaan käyttäjän omat arvostelut
  useEffect(() => {
    if (!user) return

    async function fetchMyReviews() {
      setLoading(true)
      setError('')

      try {
        const response = await fetch('/api/reviews/mine', {
          credentials: 'include'
        })

        if (!response.ok) {
          throw new Error('Arvostelujen hakeminen epäonnistui.')
        }

        const data = await response.json()
        setReviews(data)
      } catch (err) {
        console.error(err)
        setError(err.message)
      } finally {
        setLoading(false)
      }
    }

    fetchMyReviews()
  }, [user])

  // poistetaan käyttäjän oma arvostelu
  async function handleDeleteReview(review) {
    const confirmed = window.confirm(
      `Haluatko varmasti poistaa elokuvan "${review.movie_name}" arvostelusi?`
    )

    if (!confirmed) return

    setDeletingReviewId(review.rating_id)
    setDeleteError('')

    try {
      const response = await fetch(
        `/api/reviews/${review.tmdb_id}`,
        {
          method: 'DELETE',
          credentials: 'include'
        }
      )

      const data = await response.json()

      if (!response.ok) {
        throw new Error(
          data.error || 'Arvostelun poistaminen epäonnistui.'
        )
      }

      setReviews((current) =>
        current.filter(
          (item) => item.rating_id !== review.rating_id
        )
      )
    } catch (err) {
      console.error(err)
      setDeleteError(err.message)
    } finally {
      setDeletingReviewId(null)
    }
  }

  return (
    <div className="profiilisivu">
      <h1 id="Otsikko">Oma profiili</h1>

      {user ? (
        <>
          <div className="profiilitiedot">
            <div className="profiilikuva">👤</div>
            <h2>{user.name}</h2>
          </div>

          <div className="profiilisisalto">

            {/* Omat listat */}
            <section className="profiiliosio">
              <h3>Omat listat (0)</h3>
              <p>Sinulla ei ole vielä elokuvalistoja.</p>
            </section>

            {/* Omat ryhmät */}
            <section className="profiiliosio">
              <h3>
                Omat ryhmät
                {!groupsLoading && !groupsError &&
                  ` (${groups.length})`}
              </h3>

              {groupsLoading && (
                <p>Ladataan ryhmiä...</p>
              )}

              {groupsError && (
                <p role="alert">{groupsError}</p>
              )}

              {!groupsLoading &&
                !groupsError &&
                groups.length === 0 && (
                  <p>Et kuulu vielä yhteenkään ryhmään.</p>
                )}

              {!groupsLoading && !groupsError && (
                <div className="profile-groups-list">
                  {groups.map((group) => (
                    <a
                      className="profile-group-card"
                      key={group.group_id}
                      href={`/ryhmat/${group.group_id}`}
                    >
                      <div className="profile-group-name">
                        <strong>{group.group_name}</strong>

                        <span>
                          {group.group_visibility === 'private'
                            ? '🔒'
                            : '🔓'}
                        </span>
                      </div>

                      <span className="profile-group-info">
                        {group.member_count} jäsentä
                      </span>

                      <span className="profile-group-info">
                        {group.member_role === 'admin'
                          ? 'Ylläpitäjä'
                          : 'Jäsen'}
                      </span>

                      <span className="profile-group-link">
                        Avaa ryhmä →
                      </span>
                    </a>
                  ))}
                </div>
              )}
            </section>
          </div>
        </>
      ) : (
        <div className="toimintoNapit">
          <a href="/kirjaudu" className="nav-link">
            Kirjaudu sisään
          </a>

          <a href="/profiili/rekisteroidy" className="nav-link">
            Rekisteröidy
          </a>
        </div>
      )}

      {/* Omat arvostelut */}
      {user && (
        <section className="my-reviews">
          <h2>Omat arvostelut</h2>

          {loading && <p>Ladataan arvosteluja...</p>}

          {error && <p>{error}</p>}

          {deleteError && <p>{deleteError}</p>}

          {!loading && !error && reviews.length === 0 && (
            <p>Et ole vielä arvostellut yhtään elokuvaa.</p>
          )}

          <div className="my-reviews-list">
            {reviews.map((review) => (
              <article
                className="recent-review"
                key={review.rating_id}
              >
                <div className="recent-review-header">
                  <div>
                    <h3>
                      <a
                        href={`/elokuvat/${review.tmdb_id}`}
                        style={{
                          color: 'inherit',
                          textDecoration: 'none'
                        }}
                      >
                        {review.movie_name}
                      </a>
                    </h3>

                    {review.movie_year && (
                      <span className="review-year">
                        {review.movie_year}
                      </span>
                    )}
                  </div>

                  <div className="review-rating">
                    <div className="review-stars">
                      {Array.from({ length: 5 }, (_, index) => {
                        const fill = Math.min(
                          Math.max(
                            Number(review.rating_starsnumber) - index,
                            0
                          ),
                          1
                        ) * 100

                        return (
                          <span className="review-star" key={index}>
                            <span
                              className="review-star-fill"
                              style={{ width: `${fill}%` }}
                            >
                              ★
                            </span>

                            <span className="review-star-empty">
                              ★
                            </span>
                          </span>
                        )
                      })}
                    </div>

                    <span>
                      {Number(review.rating_starsnumber).toFixed(1)}/5
                    </span>
                  </div>
                </div>

                <p className="review-text">
                  {review.rating_text || 'Ei kirjallista arvostelua.'}
                </p>

                <div className="recent-review-footer">
                  <span>
                    {review.rating_visibility === 'private'
                      ? '🔒 Yksityinen'
                      : '🌐 Julkinen'}
                  </span>

                  <span>
                    Päivitetty: {new Date(
                      review.rating_updated_at || review.rating_created_at
                    ).toLocaleDateString('fi-FI')}
                  </span>

                  <button
                    type="button"
                    className="review-delete-button"
                    onClick={() => handleDeleteReview(review)}
                    disabled={deletingReviewId === review.rating_id}
                  >
                    {deletingReviewId === review.rating_id
                      ? 'Poistetaan...'
                      : 'Poista arvostelu'}
                  </button>
                </div>
              </article>
            ))}
          </div>
        </section>
      )}

      {/* Uloskirjautuminen */}
      {user && (
        <div className="toimintoNapit">
          <Logout />
        </div>
      )}
    </div>
  )
}