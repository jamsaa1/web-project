import { useEffect, useState } from "react";
import "./GroupOverview.css";

function GroupOverview({ group }) {
  const [movies, setMovies] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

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

        <div className="group-stat-card">
          <h3>Arvosteluja</h3>
          <span>–</span>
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

      {/* Viimeisimmät arvostelut */}
      <section className="group-overview-section">
        <h2>Viimeisimmät arvostelut</h2>
      </section>
    </section>
  );
}

export default GroupOverview;
