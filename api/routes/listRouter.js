import { Router } from "express";

import { searchMovies } from '../controllers/movieController.js';

import { 
    createOwnList,
    createGroupList,
    addMovieToList,
    findList,
    editList,
    removeList,
    removeListItem
 } from '../controllers/listController.js';

const router = Router();

router.post("/", createOwnList);

router.post("/", createGroupList);

router.get("/:listId", findList);

router.put("/:listId", editList);

router.delete("/:listId", removeList);

router.post("/:listId/movies", addMovieToList);

router.delete("/:listId/movies/:movieId", removeListItem);

router.get("/search", searchMovies);

export default router;

