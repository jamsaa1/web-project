import { React, useState, useEffect } from "react"
import MovieSearch from "./MovieSearch";
import './Lists.css';

export default function Lists() {

    // individual tai group, mutta tätä ei vielä käytetä 
    const [listType, setListType] = useState("");

    // private defaulttina, group tai link
    const [visibility, setVisibility] = useState("private");

    const [selectedList, setSelectedList] = useState(null);
    const [listName, setListName] = useState("");
    const [showListForm, setShowListForm] = useState();
    const [lists, setLists] = useState([]);
    const [showMovieSearch, setShowMovieSearch] = useState(false);

    async function loadLists() {
        const response = await fetch("/api/lists");
        const data = await response.json();

        setLists(data);
    }

    useEffect( () => {
        loadLists();
    }, []);
    
    function showCreateForm() {
        setShowListForm(true);
        setShowMovieSearch(false);
    }

    async function handleCreateList(e) {
        e.preventDefault();

        const response = await fetch(
            "/api/lists",
        {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                listType: "individual",
                name: listName,
                isPublic: visibility
            })
        });

        const data = await response.json();

        if (!response.ok) {
            console.error("listan nimi ei voi olla tyhjä");
            return;
        }

        setLists(prev => [...prev, data.list]);

        console.log(data);
        
        setShowListForm(false);
        
    }

    return (
        <section>
            <h2 id="title">Omat listat</h2>

            <button 
                className="buttons"
                onClick={showCreateForm}>
                <strong>Luo uusi lista</strong>
            </button>

            <button
                className="buttons"
                onClick={() => {
                setShowMovieSearch(true);
                }}><strong>Lisää elokuvia</strong>
            </button>

            {showListForm === true && (
                <form className="luo-lista" onSubmit={handleCreateList}>
                <input
                    className="form-inputs"
                    type="text"
                    placeholder="Listan nimi"
                    onChange={ (e) => setListName(e.target.value)}
                    value={listName}
                />

                <select
                    className="form-inputs"
                    
                    onChange={(e) => setVisibility(e.target.value)}
                    value={visibility}
                >
                    <option value="private">Yksityinen</option>
                    <option value="link">Jaettava</option>
                </select>

                <button 
                    className="form-buttons"
                    type="submit">Valmis
                </button>

                <button
                    className="form-buttons"
                    onClick={ () => setShowListForm(false)}>Peruuta
                </button>

            </form>

            )}

            <div className="lists">

                {lists.map((list) => (
                    <ul
                        className="list-content"
                        key={list.list_id}>
                    <a 
                        href={`listat/${list.list_id}`}
                        style={{color: "#23666d"}}
                        ><strong>{list.list_name}</strong></a>
                    </ul>
                ))}

            </div>
            
            {showMovieSearch && (
                <>
                    <h3 id="info-text"><strong>Valitse elokuva ja lisää se listalle</strong></h3>
                    <MovieSearch selectedList={selectedList}/>
                </>
            )}

        </section>
        
    );
}