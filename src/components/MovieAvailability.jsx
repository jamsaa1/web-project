import React, { useEffect, useState } from "react";

export default function MovieAvailability({ movieId }) {
  const [availability, setAvailability] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Haetaan elokuvan saatavuustiedot backendistä.
  useEffect(() => {
    const controller = new AbortController();

    async function fetchAvailability() {
      setLoading(true);
      setError("");
      setAvailability(null);

      try {
        const response = await fetch(
          `/api/movies/${movieId}/availability`,
          { signal: controller.signal }
        );

        if (!response.ok) {
          throw new Error("Saatavuustietoja ei voitu hakea.");
        }

        const data = await response.json();
        setAvailability(data);
      } catch (err) {
        if (err.name !== "AbortError") {
          setError(err.message);
        }
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    }

    fetchAvailability();

    return () => controller.abort();
  }, [movieId]);

  if (loading) return <p>Ladataan saatavuustietoja...</p>;
  if (error) return <p>{error}</p>;
  if (!availability) return null;

  return (
    <section style={{ margin: "20px 0" }}>
      {/* Teatterisaatavuus */}
      {availability.now_playing ? (
        <span
          style={{
            display: "inline-block",
            backgroundColor: "#23666d",
            color: "#fff1d6",
            padding: "8px 14px",
            borderRadius: "6px",
          }}
        >
          🎬 Elokuvateattereissa nyt (Suomi)
        </span>
      ) : (
        <p>Ei tällä hetkellä elokuvateatterissa Suomessa.</p>
      )}

      <h3>Striimauspalvelut</h3>

      {/* Striimauspalveluiden logot */}
      {availability.streaming?.length > 0 ? (
        <div
          style={{
            display: "flex",
            flexWrap: "wrap",
            gap: "12px",
          }}
        >
          {availability.streaming.map((provider) => (
            <img
              key={provider.provider_id}
              src={`https://image.tmdb.org/t/p/w92${provider.logo_path}`}
              alt={provider.provider_name}
              title={provider.provider_name}
              style={{
                width: "45px",
                height: "45px",
                borderRadius: "8px",
              }}
            />
          ))}
        </div>
      ) : (
        <p>
          Elokuva ei ole tällähetkellä saatavilla Suomessa.
        </p>
      )}
    </section>
  );
}