import { useState, useEffect } from "react";
import "./Lists.css"

export default function ListDetails() {

    const listId = window.location.pathname.split("/")[2];

    const [movies, setMovies] = useState([]);

    async function loadMovies() {
        const response = await fetch(
            `/api/lists/${listId}/movies`
        );

        const data = await response.json();

        setMovies(data);
    }
    
    useEffect(() => { 
        loadMovies(); 
    }, []);

    return (
        <section>
            <h2 
                style={{
                    padding: "20px",
                    margin: "20px",
                }}>Elokuvat
            </h2>

            <div className="lists">
                {movies.map((movie) => (
                    <div
                        className="listmovies-content" 
                        key={movie.movie_id}>
                        <h3>{movie.movie_name}</h3>
                        <p>{movie.movie_year}</p>
                    </div>
                ))}
            </div>

            <div>
                <button
                    id="takaisin-nappi"
                    onClick={() => window.history.back()}
                >
                    Takaisin
                </button>
            </div>
        </section>
    )
}