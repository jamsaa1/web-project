import { useEffect, useState } from "react";
import "./GroupWatchlist.css";

function GroupWatchlist({ groupId }) {
  const [movies, setMovies] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [removingMovieId, setRemovingMovieId] = useState(null);

  // Elokuvahaku
  const [searchQuery, setSearchQuery] = useState("");
  const [searchResults, setSearchResults] = useState([]);
  const [searching, setSearching] = useState(false);
  const [searchError, setSearchError] = useState(null);
  const [addingMovieId, setAddingMovieId] = useState(null);

  // Haetaan ryhmän elokuvalista
  useEffect(() => {
    async function fetchWatchlist() {
      try {
        setLoading(true);
        setError(null);

        const response = await fetch(`/api/groups/${groupId}/watchlist`, {
          credentials: "include",
        });

        const data = await response.json();

        if (!response.ok) {
          throw new Error(data.error || "Elokuvalistan hakeminen epäonnistui");
        }

        setMovies(data);
      } catch (error) {
        setError(error.message);
      } finally {
        setLoading(false);
      }
    }

    fetchWatchlist();
  }, [groupId]);

  // Poistetaan elokuva ryhmän elokuvalistalta
  async function handleRemoveMovie(movie) {
    const confirmed = window.confirm(
      `Haluatko varmasti poistaa elokuvan ${movie.movie_name} elokuvalistalta?`
    );

    if (!confirmed) return;

    try {
      setRemovingMovieId(movie.tmdb_id);

      const response = await fetch(
        `/api/groups/${groupId}/watchlist/${movie.tmdb_id}`,
        {
          method: "DELETE",
          credentials: "include",
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Elokuvan poistaminen epäonnistui");
      }

      // Päivitetään elokuvalista
      setMovies((previous) =>
        previous.filter((item) => item.tmdb_id !== movie.tmdb_id)
      );
    } catch (error) {
      alert(error.message);
    } finally {
      setRemovingMovieId(null);
    }
  }

  // Haetaan elokuvia TMDB-palvelusta
  async function handleSearchMovies(event) {
    event.preventDefault();

    if (!searchQuery.trim()) {
      return;
    }

    try {
      setSearching(true);
      setSearchError(null);
      setSearchResults([]);

      const response = await fetch(
        `/api/movies/search?query=${encodeURIComponent(
          searchQuery.trim()
        )}&page=1`,
        {
          credentials: "include",
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Elokuvien hakeminen epäonnistui");
      }

      setSearchResults(data.results ?? []);
    } catch (error) {
      setSearchError(error.message);
    } finally {
      setSearching(false);
    }
  }

  // Lisätään elokuva ryhmän elokuvalistalle
  async function handleAddMovie(movie) {
    try {
      setAddingMovieId(movie.id);
      setSearchError(null);

      const movieYear = movie.release_date
        ? Number(movie.release_date.slice(0, 4))
        : null;

      const response = await fetch(`/api/groups/${groupId}/watchlist`, {
        method: "POST",
        credentials: "include",

        headers: {
          "Content-Type": "application/json",
        },

        body: JSON.stringify({
          tmdbId: movie.id,
          movieName: movie.title,
          movieYear: movieYear,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Elokuvan lisääminen epäonnistui");
      }

      // Haetaan päivitetty elokuvalista
      const watchlistResponse = await fetch(
        `/api/groups/${groupId}/watchlist`,
        {
          credentials: "include",
        }
      );

      const watchlistData = await watchlistResponse.json();

      if (!watchlistResponse.ok) {
        throw new Error(
          watchlistData.error || "Elokuvalistan päivittäminen epäonnistui"
        );
      }

      setMovies(watchlistData);
    } catch (error) {
      setSearchError(error.message);
    } finally {
      setAddingMovieId(null);
    }
  }

  return (
    <section className="group-details-panel">
      <h2>Ryhmän elokuvat ({movies.length})</h2>
      {/* Elokuvahaku */}
      <form className="group-watchlist-search" onSubmit={handleSearchMovies}>
        <input
          type="text"
          placeholder="Hae elokuvia..."
          value={searchQuery}
          onChange={(event) => setSearchQuery(event.target.value)}
        />

        <button type="submit" disabled={searching || !searchQuery.trim()}>
          {searching ? "Haetaan..." : "Hae"}
        </button>
      </form>

      {searchError && <p role="alert">{searchError}</p>}

      {loading && <p>Ladataan elokuvia...</p>}

      {error && <p role="alert">{error}</p>}

      {!loading && !error && movies.length === 0 && (
        <p>Elokuvalista on tyhjä.</p>
      )}

      {!loading && !error && (
        <div className="group-watchlist">
          {movies.map((movie) => (
            <article className="group-watchlist-movie" key={movie.movie_id}>
              <h3>{movie.movie_name}</h3>
              <p>{movie.movie_year}</p>
              <button
                type="button"
                className="group-watchlist-remove-button"
                onClick={() => handleRemoveMovie(movie)}
                disabled={removingMovieId !== null}
              >
                {removingMovieId === movie.tmdb_id
                  ? "Poistetaan..."
                  : "Poista elokuva"}
              </button>
            </article>
          ))}
        </div>
      )}

      {/* Hakutulokset */}
      {searchResults.length > 0 && (
        <div className="group-watchlist-search-results">
          <h3>Hakutulokset</h3>

          {searchResults.map((movie) => (
            <article className="group-watchlist-search-movie" key={movie.id}>
              <h4>{movie.title}</h4>
              <p>{movie.release_date?.slice(0, 4)}</p>

              <button
                type="button"
                className="group-watchlist-add-button"
                onClick={() => handleAddMovie(movie)}
                disabled={
                  addingMovieId !== null ||
                  movies.some((item) => item.tmdb_id === movie.id)
                }
              >
                {addingMovieId === movie.id
                  ? "Lisätään..."
                  : movies.some((item) => item.tmdb_id === movie.id)
                  ? "Lisätty"
                  : "Lisää elokuva"}
              </button>
            </article>
          ))}
        </div>
      )}
    </section>
  );
}

export default GroupWatchlist;
