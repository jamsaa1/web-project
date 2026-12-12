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

    async function deleteList() {

        const confirm = window.confirm(
            "Haluatko varmasti poistaa listasi?"
        );

        if (!confirm) {
            return;
        }

        const response = await fetch(
            `/api/lists/${listId}`,
            {
                method: "DELETE",
                credentials: "include"
            }
        );

        if(!response.ok) {
            alert("Listaa ei voitu poistaa");
            return;
        }

        alert("Lista poistettu");

        window.location.href = "/listat";
        
    }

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
                    className="takaisin-nappi"
                    onClick={() => window.history.back()}
                >
                    Takaisin
                </button>
            
                <button
                    className="takaisin-nappi"
                    onClick={deleteList} 
                >
                    Poista lista                 
                </button>

            </div>
            
        </section>
    )
}