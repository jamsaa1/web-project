// Tarkistaa löytyykö elokuva TMDB:n Suomessa esitettävien elokuvien listalta
export async function getMovieAvailability(req, res) {
  try {
    // Haetaan elokuvan ID URL-osoitteesta
    const { id } = req.params;
    const movieId = Number(id);

    // Tarkistetaan onko elokuvan ID on kelvollinen
    if (!Number.isSafeInteger(movieId) || movieId <= 0) {
      return res.status(400).json({
        error: "Invalid movie ID",
      });
    }

    // Haetaan TMDB-tunniste 
    const token = process.env.TMDB_READ_ACCESS_TOKEN;

    // Tarkistetaan, että tunniste on määritetty
    if (!token) {
      return res.status(500).json({
        error: "TMDB API token is missing",
      });
    }

    // Määritetään haun alkuarvot
    let page = 1;
    let totalPages = 1;
    let nowPlaying = false;

    // Käydään läpi TMDB:n Now Playing listan tulossivut
    do {
      const url = new URL(
        "https://api.themoviedb.org/3/movie/now_playing"
      );

      // Rajataan haku Suomeen ja määritetään kieleksi suomi
      url.searchParams.set("language", "fi-FI");
      url.searchParams.set("region", "FI");
      url.searchParams.set("page", String(page));

      // Lähetetään hakupyyntö TMDB-rajapintaan
      const response = await fetch(url, {
        headers: {
          Authorization: `Bearer ${token}`,
          accept: "application/json",
        },
      });

      // Tarkistetaan, onnistuiko hakupyyntö
      if (!response.ok) {
        throw new Error("TMDB availability request failed");
      }

      const data = await response.json();

      totalPages = data.total_pages ?? 1;

      // Löytyykö haettu elokuva tuloksista
      nowPlaying = (data.results ?? []).some(
        (movie) => movie.id === movieId
      );

      page++;

      // Hakua jatketaan, kunnes elokuva löytyy
    } while (!nowPlaying && page <= totalPages);

    // Haetaan elokuvan katselupalvelut.
    const providersResponse = await fetch(
      `https://api.themoviedb.org/3/movie/${movieId}/watch/providers`,
      {
        headers: {
          Authorization: `Bearer ${token}`,
          accept: "application/json",
        },
      }
    );

    if (!providersResponse.ok) {
      throw new Error("TMDB providers request failed");
    }

    const providersData = await providersResponse.json();

    // Otetaan vain Suomen palvelut
    const providers = providersData.results?.FI ?? {};

    // Palautetaan elokuvan saatavuustiedot frontendille
    return res.json({
      movie_id: movieId,
      region: "FI",
      now_playing: nowPlaying,
      screening_times_available: false,
      source: "TMDB",
      streaming: providers.flatrate ?? [],
      rent: providers.rent ?? [],
      buy: providers.buy ?? [],
      watch_link: providers.link ?? null,
    });
  } catch (error) {
    // Tulostetaan mahdollinen virhe backendiin
    console.error("Movie availability error:", error);

    // Palautetaan virheilmoitus jos saatavuustietojen haku epäonnistuu
    return res.status(502).json({
      error: "Unable to fetch movie availability",
    });
  }
}

// Haetaan Suomessa elokuvateatterin olevien elokuvien ID:t.
export async function getNowPlayingMovies(req, res) {
  try {
    const token = process.env.TMDB_READ_ACCESS_TOKEN;

    if (!token) {
      return res.status(500).json({
        error: "TMDB API token is missing",
      });
    }

    const movieIds = [];
    let page = 1;
    let totalPages = 1;

    // Käydään läpi kaikki tulossivut
    do {
      const url = new URL(
        "https://api.themoviedb.org/3/movie/now_playing"
      );

      url.searchParams.set("region", "FI");
      url.searchParams.set("language", "fi-FI");
      url.searchParams.set("page", String(page));

      const response = await fetch(url, {
        headers: {
          Authorization: `Bearer ${token}`,
          accept: "application/json",
        },
      });

      if (!response.ok) {
        throw new Error("TMDB request failed");
      }

      const data = await response.json();

      movieIds.push(...(data.results ?? []).map((movie) => movie.id));

      totalPages = data.total_pages ?? 1;
      page++;
    } while (page <= totalPages);

    return res.json(movieIds);
  } catch (error) {
    console.error("Now playing error:", error);

    return res.status(502).json({
      error: "Unable to fetch now playing movies",
    });
  }
}