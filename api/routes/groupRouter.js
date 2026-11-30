import { Router } from "express";

import {
  getGroups,
  getUserGroups,
  addGroup,
} from "../controllers/groupController.js";

const router = Router();

// GET /api/groups - julkiset ryhmät
router.get("/", getGroups);

// GET /api/groups/my - käyttäjän omat ryhmät
router.get("/my", getUserGroups);

// POST /api/groups - luodaan uusi ryhmä
router.post("/", addGroup);

export default router;
