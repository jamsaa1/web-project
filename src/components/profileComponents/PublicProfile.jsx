import { useEffect, useState } from 'react'
import './ProfilePage.css'
import '../RecentReviews.css'

export default function PublicProfile() {
  const userId = window.location.pathname.split('/')[2]

  const [profile, setProfile] = useState(null)
  const [reviews, setReviews] = useState([])
  const [loading, setLoading] = useState(true)
  const [reviewsLoading, setReviewsLoading] = useState(true)
  const [error, setError] = useState('')
  const [reviewsError, setReviewsError] = useState('')

  useEffect(() => {
    let cancelled = false

    async function loadProfile() {
      setLoading(true)
      setError('')

      try {
        const response = await fetch(`/api/users/${userId}`)

        if (!response.ok) {
          throw new Error('Käyttäjän profiilia ei löytynyt.')
        }

        const data = await response.json()

        if (!cancelled) {
          setProfile(data.user)
        }
      } catch (err) {
        if (!cancelled) {
          setError(err.message)
        }
      } finally {
        if (!cancelled) {
          setLoading(false)
        }
      }
    }

    async function loadReviews() {
      setReviewsLoading(true)
      setReviewsError('')

      try {
        const response = await fetch(
          `/api/users/${userId}/reviews`
        )

        const data = await response.json()

        if (!response.ok) {
          throw new Error(
            data.message || 'Arvostelujen hakeminen epäonnistui.'
          )
        }

        if (!cancelled) {
          setReviews(data.reviews || [])
        }
      } catch (err) {
        if (!cancelled) {
          setReviewsError(err.message)
        }
      } finally {
        if (!cancelled) {
          setReviewsLoading(false)
        }
      }
    }

    loadProfile()
    loadReviews()

    return () => {
      cancelled = true
    }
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
        <section className="profiiliosio public-review-section">
          <h3>Julkiset arvostelut ({reviews.length})</h3>

          {reviewsLoading && (
            <p>Ladataan arvosteluja...</p>
          )}

          {reviewsError && (
            <p role="alert">{reviewsError}</p>
          )}

          {!reviewsLoading &&
            !reviewsError &&
            reviews.length === 0 && (
              <p>Käyttäjällä ei ole vielä julkisia arvosteluja.</p>
            )}

          <div className="public-review-list">
            {reviews.map((review) => (
              <article className="recent-review" key={review.rating_id}>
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
                            <span className="review-star-empty">★</span>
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
                    Julkaistu:{' '}
                    {new Date(
                      review.rating_created_at
                    ).toLocaleDateString('fi-FI')}
                  </span>
                </div>
              </article>
            ))}
          </div>
        </section>
      </div>
    </div>
  )
}