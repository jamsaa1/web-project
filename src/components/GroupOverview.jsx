import { useEffect, useState } from "react";
import "./GroupOverview.css";

function GroupOverview({ group }) {
  const [movies, setMovies] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [reviews, setReviews] = useState([]);
  const [reviewsLoading, setReviewsLoading] = useState(true);
  const [reviewsError, setReviewsError] = useState(null);

  // Haetaan ryhmän elokuvat
  useEffect(() => {
    async function fetchMovies() {
      try {
        setLoading(true);
        setError(null);

        const response = await fetch(
          `/api/groups/${group.group_id}/watchlist`,
          {
            credentials: "include",
          }
        );

        const data = await response.json();

        if (!response.ok) {
          throw new Error(data.error || "Elokuvien hakeminen epäonnistui");
        }

        setMovies(data);
      } catch (error) {
        setError(error.message);
      } finally {
        setLoading(false);
      }
    }

    fetchMovies();
  }, [group.group_id]);

  // Haetaan ryhmän jäsenten arvostelut
  useEffect(() => {
    async function fetchReviews() {
      try {
        setReviewsLoading(true);
        setReviewsError(null);
        setReviews([]);

        const response = await fetch(`/api/groups/${group.group_id}/reviews`, {
          credentials: "include",
        });

        const data = await response.json();

        console.log("Reviews status:", response.status);
        console.log("Group reviews:", data);

        if (!response.ok) {
          console.error("Reviews API error:", data);

          throw new Error(
            typeof data.error === "string"
              ? data.error
              : "Arvostelujen hakeminen epäonnistui"
          );
        }

        if (!Array.isArray(data)) {
          throw new Error("Virheellinen API-vastaus");
        }

        setReviews(data);
      } catch (error) {
        setReviewsError(error.message);
      } finally {
        setReviewsLoading(false);
      }
    }

    fetchReviews();
  }, [group.group_id]);

  // Järjestetään elokuvat äänten perusteella
  const popularMovies = [...movies]
    .sort((a, b) => Number(b.vote_count) - Number(a.vote_count))
    .slice(0, 3);

  return (
    <section className="group-overview">
      <h2>Ryhmän yleiskatsaus</h2>
      {/* Ryhmän tilastot */}
      <div className="group-overview-stats">
        <div className="group-stat-card">
          <h3>Jäseniä</h3>
          <span>{group.member_count}</span>
        </div>

        <div className="group-stat-card">
          <h3>Elokuvia</h3>
          <span>{loading || error ? "–" : movies.length}</span>
        </div>
      </div>
      {/* Suosituimmat elokuvat */}
      <section className="group-overview-section">
        <h2>Top 3 – Suosituimmat elokuvat</h2>

        {loading && <p>Ladataan...</p>}

        {error && <p role="alert">{error}</p>}

        {!loading && !error && movies.length === 0 && (
          <p>Ryhmällä ei vielä ole elokuvia.</p>
        )}

        {!loading &&
          !error &&
          popularMovies.map((movie) => (
            <div className="group-popular-movie" key={movie.movie_id}>
              <span>{movie.movie_name}</span>
              <span>{movie.vote_count ?? 0} ääntä</span>
            </div>
          ))}
      </section>
      {/* Ryhmän jäsenten arvostelut */}
      <section className="group-overview-section">
        <h2>Ryhmän jäsenten arvostelut</h2>

        {reviewsLoading && <p>Ladataan...</p>}

        {reviewsError && <p role="alert">{reviewsError}</p>}

        {!reviewsLoading && !reviewsError && reviews.length === 0 && (
          <p>Ryhmän jäsenillä ei vielä ole julkisia arvosteluja.</p>
        )}

        {!reviewsLoading &&
          !reviewsError &&
          reviews.map((review) => (
            <div className="group-member-review" key={review.rating_id}>
              <h3>
                {review.movie_name} ({review.movie_year})
              </h3>

              <p>{review.user_name}</p>

              <p>⭐ {review.rating_starsnumber}</p>

              <p>{review.rating_text}</p>
            </div>
          ))}
      </section>
    </section>
  );
}

export default GroupOverview;
