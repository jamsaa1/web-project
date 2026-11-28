
import { 
    getListById,
    addOwnList,
    addGroupList,
    addListItem,
    getList,
    updateList,
    deleteList,
    deleteListItem
} from "../models/listModel.js";

import { findOrCreateMovie } from "../models/reviewModel.js"

// post; luo uusi oma lista
export async function createOwnList(req, res) {

    if (!req.session.userId) {
    return res.status(400).json({ error: "kirjaudu sisään, jotta voit luoda listan" });
    }

    userId = req.session.userId;

    const { 
        listType,
        userId,
        name,
        isPublic,  
    } = req.body;

    
    
    if (!listType) {
        return res.status(404).json({ error: "listan tyyppi puuttuu"});
    }

    if (!name) {
        return res.status(404).json({ error: "listan nimi puuttuu" }); 
    }

    

    const list = await addOwnList(
        listType,
        userId,
        name,
        isPublic
    );

    res.status(201).json({
        message: "lista luotu",
        list
    });
};

export async function createGroupList(req, res) {
    addGroupList;
};

// post; lisää elokuva listalle, item on elokuva
export async function addMovieToList(req, res) {
    const { listId } = req.params.listId;

    const {
        tmdbId,
        title,
        year
    } = req.body;
    
    const movieId = await findOrCreateMovie(
        tmdbId,
        title.trim(),
        Number.isInteger(year) ? year : null
    );

    if (!movieId) {
        return res.status(404).json({
            error: "elokuvan id puuttuu"
        });
    }

    await getListById(listId);

    if (!listId) {
        return res.status(404).json({
            error: "listaa ei ole olemassa"
        });
    }

    const listItem = await addListItem(listId, movieId);

    res.status(201).json({
        message: "elokuva lisätty",
        listItem
    });
};

// get; hae listaa
export async function findList(req, res) {
    const { listId } = req.params;

    if (!listId) {
        return res.status(404).json({
            error: "listan id:tä ei ole olemassa"
        });
    }

    const listaId = await getList(listId);

    res.status(200).json({
        message: "listan id haettu", listaId
    })
};

// put; muokkaa ja päivitä listaa
export async function editList(req, res) {
    updateList;
};

// delete; poista lista
export async function removeList(req, res) {    
    deleteList;
};

// delete; poista elokuva listalta, item on elokuva
export async function removeListItem(req, res) {
    deleteListItem;
};

