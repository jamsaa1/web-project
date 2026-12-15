import { Router } from "express";

import {
  getGroups,
  getUserGroups,
  addGroup,
  joinPublicGroup,
  getGroupDetails,
  getGroupActivityFeed,
  getMembers,
  leaveUserGroup,
  editGroup,
  removeGroup,
  removeMember,
  changeMemberRole,
  searchUsersForInvitation,
  sendGroupInvitation,
  getUserInvitations,
  respondToInvitation,
  getWatchlist,
  addWatchlistMovie,
  removeWatchlistMovie,
  voteMovie,
  getMemberReviews,
} from "../controllers/groupController.js";

const router = Router();

// Julkiset ryhmät
router.get("/", getGroups);

// Käyttäjän omat ryhmät
router.get("/my", getUserGroups);

// Haetaan käyttäjän saapuneet kutsut
router.get("/invitations", getUserInvitations);

// Ryhmän jäsenet
router.get("/:groupId/members", getMembers);

// Haetaan ryhmän elokuvalista
router.get("/:groupId/watchlist", getWatchlist);

// haetaan ryhmän tapahtumat
router.get("/:groupId/activity", getGroupActivityFeed);

// Haetaan ryhmän jäsenten arvostelut
router.get("/:groupId/reviews", getMemberReviews);

// Lisätään elokuva ryhmän elokuvalistalle
router.post("/:groupId/watchlist", addWatchlistMovie);

// Poistetaan elokuva ryhmän elokuvalistalta
router.delete("/:groupId/watchlist/:tmdbId", removeWatchlistMovie);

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

// Etsitään kutsuttavia käyttäjiä
router.get("/:groupId/invitable-users", searchUsersForInvitation);

// Lähetetään kutsu ryhmään
router.post("/:groupId/invitations", sendGroupInvitation);

// Vastataan ryhmäkutsuun
router.patch("/invitations/:invitationId", respondToInvitation);

// Äänestetään ryhmän elokuvaa
router.post("/:groupId/watchlist/:movieId/vote", voteMovie);
export default router;
