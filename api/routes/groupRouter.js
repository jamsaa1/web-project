import { Router } from "express";

import {
  getGroups,
  getUserGroups,
  addGroup,
  joinPublicGroup,
  getGroupDetails,
} from "../controllers/groupController.js";

const router = Router();

// Julkiset ryhmät
router.get("/", getGroups);

// Käyttäjän omat ryhmät
router.get("/my", getUserGroups);

// Yksittäisen ryhmän tiedot
router.get("/:groupId", getGroupDetails);

// Luodaan uusi ryhmä
router.post("/", addGroup);

// Liitytään ryhmään
router.post("/:groupId/join", joinPublicGroup);

export default router;
