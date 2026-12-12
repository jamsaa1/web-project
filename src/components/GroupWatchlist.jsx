import { useEffect, useState } from "react";
import "./GroupWatchlist.css";

// Ryhmän elokuvalistan komponentti
function GroupWatchlist({ groupId }) {
  // Ryhmän elokuvalistan tilat
  const [movies, setMovies] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [removingMovieId, setRemovingMovieId] = useState(null);

  // Äänestyksen tila
  const [votingMovieId, setVotingMovieId] = useState(null);

  // Elokuvahaun tilat
  const [searchQuery, setSearchQuery] = useState("");
  const [searchResults, setSearchResults] = useState([]);
  const [searching, setSearching] = useState(false);
  const [searchError, setSearchError] = useState(null);
  const [addingMovieId, setAddingMovieId] = useState(null);

  // Haetaan ryhmän elokuvalista
  useEffect(() => {
    async function fetchWatchlist() {
      try {
        // Aloitetaan lataus ja tyhjennetään virheilmoitus
        setLoading(true);
        setError(null);

        // Haetaan ryhmän elokuvat palvelimelta
        const response = await fetch(`/api/groups/${groupId}/watchlist`, {
          credentials: "include",
        });

        const data = await response.json();

        // Tarkistetaan, onnistuiko pyyntö
        if (!response.ok) {
          throw new Error(data.error || "Elokuvalistan hakeminen epäonnistui");
        }

        // Tallennetaan elokuvat komponentin tilaan
        setMovies(data);
      } catch (error) {
        setError(error.message);
      } finally {
        setLoading(false);
      }
    }

    // Haetaan elokuvalista, kun ryhmän tunniste muuttuu
    fetchWatchlist();
  }, [groupId]);

  // Poistetaan elokuva ryhmän elokuvalistalta
  async function handleRemoveMovie(movie) {
    // Pyydetään käyttäjältä vahvistus ennen poistamista
    const confirmed = window.confirm(
      `Haluatko varmasti poistaa elokuvan ${movie.movie_name} elokuvalistalta?`
    );

    if (!confirmed) return;

    try {
      // Tallennetaan poistettavan elokuvan tunniste
      setRemovingMovieId(movie.tmdb_id);

      // Lähetetään poistopyyntö palvelimelle
      const response = await fetch(
        `/api/groups/${groupId}/watchlist/${movie.tmdb_id}`,
        {
          method: "DELETE",
          credentials: "include",
        }
      );

      const data = await response.json();

      // Tarkistetaan, onnistuiko elokuvan poistaminen
      if (!response.ok) {
        throw new Error(data.error || "Elokuvan poistaminen epäonnistui");
      }

      // Päivitetään elokuvalista poistamalla valittu elokuva
      setMovies((previous) =>
        previous.filter((item) => item.tmdb_id !== movie.tmdb_id)
      );
    } catch (error) {
      alert(error.message);
    } finally {
      // Palautetaan poistopainike normaaliin tilaan
      setRemovingMovieId(null);
    }
  }

  // Haetaan elokuvia TMDB-palvelusta
  async function handleSearchMovies(event) {
    // Estetään lomakkeen oletustoiminto
    event.preventDefault();

    // Tarkistetaan, ettei hakukenttä ole tyhjä
    if (!searchQuery.trim()) {
      return;
    }

    try {
      // Aloitetaan haku ja tyhjennetään aikaisemmat tulokset
      setSearching(true);
      setSearchError(null);
      setSearchResults([]);

      // Lähetetään hakupyyntö palvelimelle
      const response = await fetch(
        `/api/movies/search?query=${encodeURIComponent(
          searchQuery.trim()
        )}&page=1`,
        {
          credentials: "include",
        }
      );

      const data = await response.json();

      // Tarkistetaan, onnistuiko elokuvahaku
      if (!response.ok) {
        throw new Error(data.error || "Elokuvien hakeminen epäonnistui");
      }

      // Tallennetaan hakutulokset komponentin tilaan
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
      // Tallennetaan lisättävän elokuvan tunniste
      setAddingMovieId(movie.id);
      setSearchError(null);

      // Muunnetaan elokuvan julkaisuvuosi numeroksi
      const movieYear = movie.release_date
        ? Number(movie.release_date.slice(0, 4))
        : null;

      // Lähetetään elokuvan tiedot palvelimelle
      const response = await fetch(`/api/groups/${groupId}/watchlist`, {
        method: "POST",
        credentials: "include",

        headers: {
          "Content-Type": "application/json",
        },

        // Muunnetaan elokuvan tiedot JSON-muotoon
        body: JSON.stringify({
          tmdbId: movie.id,
          movieName: movie.title,
          movieYear: movieYear,
        }),
      });

      // Luetaan palvelimen vastaus
      const data = await response.json();

      // Tarkistetaan, onnistuiko elokuvan lisääminen
      if (!response.ok) {
        throw new Error(data.error || "Elokuvan lisääminen epäonnistui");
      }

      // Haetaan päivitetty elokuvalista palvelimelta
      const watchlistResponse = await fetch(
        `/api/groups/${groupId}/watchlist`,
        {
          credentials: "include",
        }
      );

      const watchlistData = await watchlistResponse.json();

      // Tarkistetaan, onnistuiko elokuvalistan hakeminen
      if (!watchlistResponse.ok) {
        throw new Error(
          watchlistData.error || "Elokuvalistan päivittäminen epäonnistui"
        );
      }

      // Päivitetään elokuvalista käyttöliittymässä
      setMovies(watchlistData);
    } catch (error) {
      // Näytetään virheilmoitus käyttäjälle
      setSearchError(error.message);
    } finally {
      // Palautetaan lisäämispainike normaaliin tilaan
      setAddingMovieId(null);
    }
  }

  // Äänestetään ryhmän elokuvaa
  async function handleVoteMovie(movie) {
    try {
      setVotingMovieId(movie.movie_id);

      const response = await fetch(
        `/api/groups/${groupId}/watchlist/${movie.movie_id}/vote`,
        {
          method: "POST",
          credentials: "include",
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Äänestäminen epäonnistui");
      }

      // Päivitetään elokuvan äänet
      setMovies((previous) =>
        previous.map((item) =>
          item.movie_id === movie.movie_id
            ? {
                ...item,
                vote_count: data.vote_count,
                has_voted: data.has_voted,
              }
            : item
        )
      );
    } catch (error) {
      alert(error.message);
    } finally {
      setVotingMovieId(null);
    }
  }

  // Ryhmän elokuvalistan käyttöliittymä
  return (
    <section className="group-details-panel">
      {/* Otsikko ja elokuvien lukumäärä */}
      <h2>Ryhmän elokuvat ({movies.length})</h2>

      {/* Elokuvahakulomake */}
      <form className="group-watchlist-search" onSubmit={handleSearchMovies}>
        <input
          type="text"
          placeholder="Hae elokuvia..."
          value={searchQuery}
          onChange={(event) => setSearchQuery(event.target.value)}
        />

        {/* Hakupainike ja haun tila */}
        <button type="submit" disabled={searching || !searchQuery.trim()}>
          {searching ? "Haetaan..." : "Hae"}
        </button>
      </form>

      {/* Elokuvahaun virheilmoitus */}
      {searchError && <p role="alert">{searchError}</p>}

      {/* Elokuvalistan lataustila */}
      {loading && <p>Ladataan elokuvia...</p>}

      {/* Elokuvalistan virheilmoitus */}
      {error && <p role="alert">{error}</p>}

      {/* Ilmoitus tyhjästä elokuvalistasta */}
      {!loading && !error && movies.length === 0 && (
        <p>Elokuvalista on tyhjä.</p>
      )}

      {/* Näytetään ryhmän elokuvalista */}
      {!loading && !error && (
        <div className="group-watchlist">
          {movies.map((movie) => (
            <article className="group-watchlist-movie" key={movie.movie_id}>
              {/* Elokuvan nimi ja julkaisuvuosi */}
              <h3>{movie.movie_name}</h3>
              <p>{movie.movie_year}</p>
              <div className="group-watchlist-actions">
                {/* Elokuvan äänestyspainike */}
                <button
                  type="button"
                  className={`group-watchlist-vote-button ${
                    movie.has_voted ? "voted" : ""
                  }`}
                  onClick={() => handleVoteMovie(movie)}
                  disabled={votingMovieId !== null || removingMovieId !== null}
                  aria-pressed={Boolean(movie.has_voted)}
                >
                  👍 {movie.vote_count ?? 0}{" "}
                  {movie.has_voted ? "Peru ääni" : "Äänestä"}
                </button>

                {/* Elokuvan poistamispainike */}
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
              </div>
            </article>
          ))}
        </div>
      )}

      {/* Elokuvahaun tulokset */}
      {searchResults.length > 0 && (
        <div className="group-watchlist-search-results">
          <h3>Hakutulokset</h3>

          {/* Luodaan elokuvakortti jokaiselle hakutulokselle */}
          {searchResults.map((movie) => (
            <article className="group-watchlist-search-movie" key={movie.id}>
              {/* Näytetään elokuvan juliste, jos se on saatavilla */}
              {movie.poster_path && (
                <img
                  src={`https://image.tmdb.org/t/p/w185${movie.poster_path}`}
                  alt={movie.title}
                  loading="lazy"
                  className="group-watchlist-poster"
                />
              )}

              {/* Elokuvan nimi ja julkaisuvuosi */}
              <h4>{movie.title}</h4>
              <p>{movie.release_date?.slice(0, 4)}</p>

              {/* Estetään saman elokuvan lisääminen uudelleen */}
              <button
                type="button"
                className="group-watchlist-add-button"
                onClick={() => handleAddMovie(movie)}
                disabled={
                  addingMovieId !== null ||
                  movies.some((item) => item.tmdb_id === movie.id)
                }
              >
                {/* Painikkeen teksti elokuvan tilan mukaan */}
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
