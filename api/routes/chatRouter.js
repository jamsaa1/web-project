import express from "express";
import {
  getMessages,
  sendMessage,
  getMyGroups
} from "../controllers/chatController.js";

const router = express.Router();

// Haetaan kirjautuneen käyttäjän ryhmät
router.get("/mine", getMyGroups);

// Haetaan ryhmän viestit
router.get("/:groupId/messages", getMessages);

// Lähetetään uusi viesti ryhmään
router.post("/:groupId/messages", sendMessage);

export default router;