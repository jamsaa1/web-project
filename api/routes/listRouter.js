import { Router } from "express";

import { searchMovies } from '../controllers/movieController.js';

import { 
    createOwnList,
    findOwnLists,
    addMovieToList,
    findListMovies,
    findList,
    removeList,
    removeListItem
 } from '../controllers/listController.js';

const router = Router();

router.post("/", createOwnList);

router.get("/", findOwnLists);

router.get("/search", searchMovies);

router.get("/:listId/movies", findListMovies);

router.get("/:listId", findList);

router.delete("/:listId", removeList);

router.post("/:listId/movies", addMovieToList);

router.delete("/:listId/movies/:movieId", removeListItem);

export default router;

