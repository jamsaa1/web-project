import { React, useState, useEffect } from "react"
import MovieSearch from "./MovieSearch";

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
            console.error("jotaki meni pieleen");
            return;
        }

        setLists(prev => [...prev, data.list]);

        console.log(data);
        
        setShowListForm(false);
        
    }

    return (
        <section>
            <h2>Omat listat</h2>
            <br/>
            <button onClick={showCreateForm}>Luo uusi lista</button>

            {showListForm === true && (
                <form className="luo-lista" onSubmit={handleCreateList}>
                <input
                    type="text"
                    placeholder="Listan nimi"
                    onChange={ (e) => setListName(e.target.value)}
                    value={listName}
                />

                <select
                    onChange={(e) => setVisibility(e.target.value)}
                    value={visibility}
                >
                    <option value="private">Yksityinen</option>
                    <option value="link">Jaettava</option>
                </select>

                <button type="submit">Valmis</button>

            </form>

            )}

            {lists.map((list) => (
                <div key={list.list_id}>
                <a>{list.list_name}</a>

                <button
                    onClick={() => {
                    setSelectedList(list);
                    setShowMovieSearch(true);
                }}
                > Lisää elokuvia </button>
                </div>
            ))}

        {showMovieSearch && (
            <>
            <h3> Lisää elokuva listalle: {selectedList.list_name} </h3>

            <MovieSearch
            selectedList={selectedList}
            />
            </>
        )}

        </section>
        
    );
}