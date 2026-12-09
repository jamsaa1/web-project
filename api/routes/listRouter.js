import { Router } from "express";

import { searchMovies } from '../controllers/movieController.js';

import { 
    createOwnList,
    createGroupList,
    findOwnLists,
    addMovieToList,
    findListMovies,
    findList,
    editList,
    removeList,
    removeListItem
 } from '../controllers/listController.js';

const router = Router();

router.post("/", createOwnList);

router.get("/", findOwnLists);

router.post("/:groupId", createGroupList);

router.get("/search", searchMovies);

router.get("/:listId/movies", findListMovies);

router.get("/:listId", findList);

router.put("/:listId", editList);

router.delete("/:listId", removeList);

router.post("/:listId/movies", addMovieToList);



router.delete("/:listId/movies/:movieId", removeListItem);

export default router;

