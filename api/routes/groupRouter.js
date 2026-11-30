import { Router } from "express";

import {
  getGroups,
  getUserGroups,
  addGroup,
  joinPublicGroup,
  getGroupDetails,
  getMembers,
  leaveUserGroup,
  editGroup,
  removeGroup,
  removeMember,
  changeMemberRole,
} from "../controllers/groupController.js";

const router = Router();

// Julkiset ryhmät
router.get("/", getGroups);

// Käyttäjän omat ryhmät
router.get("/my", getUserGroups);

// Ryhmän jäsenet
router.get("/:groupId/members", getMembers);

// Yksittäisen ryhmän tiedot
router.get("/:groupId", getGroupDetails);

// Luodaan uusi ryhmä
router.post("/", addGroup);

// Liitytään ryhmään
router.post("/:groupId/join", joinPublicGroup);

// Poistutaan ryhmästä
router.delete("/:groupId/leave", leaveUserGroup);

// Muokataan ryhmää
router.put("/:groupId", editGroup);

// Poistetaan ryhmä
router.delete("/:groupId", removeGroup);

// Poistetaan jäsen ryhmästä
router.delete("/:groupId/members/:userId", removeMember);

// Muutetaan ryhmän jäsenen roolia
router.patch("/:groupId/members/:userId/role", changeMemberRole);

export default router;
