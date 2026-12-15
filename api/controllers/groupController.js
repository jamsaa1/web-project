import {
  getPublicGroups,
  getMyGroups,
  createGroup,
  joinGroup,
  getGroupById,
  getGroupMembers,
  leaveGroup,
  updateGroup,
  deleteGroup,
  removeGroupMember,
  updateGroupMemberRole,
  searchInvitableUsers,
  inviteGroupMember,
  getMyGroupInvitations,
  respondToGroupInvitation,
  getGroupWatchlist,
  getGroupActivity,
  addMovieToGroupWatchlist,
  removeMovieFromGroupWatchlist,
  addMovieVote,
  removeMovieVote,
  getMovieVoteCount,
  hasUserVoted,
  getGroupReviews,
} from "../models/groupModel.js";

// GET: haetaan kaikki julkiset ryhmät
export async function getGroups(req, res) {
  try {
    const groups = await getPublicGroups();

    return res.json(groups);
  } catch (error) {
    console.error("Get groups error:", error);

    return res.status(500).json({
      error: "Ryhmien hakeminen epäonnistui",
    });
  }
}

// GET: haetaan käyttäjän omat ryhmät
export async function getUserGroups(req, res) {
  try {
    if (!req.session.userId) {
      return res.status(401).json({
        error: "Kirjaudu sisään nähdäksesi omat ryhmäsi",
      });
    }

    const groups = await getMyGroups(req.session.userId);

    return res.json(groups);
  } catch (error) {
    console.error("Get user groups error:", error);

    return res.status(500).json({
      error: "Omien ryhmien hakeminen epäonnistui",
    });
  }
}

// POST: luodaan uusi ryhmä
export async function addGroup(req, res) {
  try {
    if (!req.session.userId) {
      return res.status(401).json({
        error: "Kirjaudu sisään luodaksesi ryhmän",
      });
    }

    const { name, description, visibility = "private" } = req.body || {};

    if (typeof name !== "string" || !name.trim() || name.trim().length > 100) {
      return res.status(400).json({
        error: "Ryhmän nimen tulee olla 1–100 merkkiä",
      });
    }

    if (
      description !== undefined &&
      description !== null &&
      typeof description !== "string"
    ) {
      return res.status(400).json({
        error: "Virheellinen ryhmän kuvaus",
      });
    }

    if (description && description.length > 2000) {
      return res.status(400).json({
        error: "Ryhmän kuvaus on liian pitkä",
      });
    }

    if (!["public", "private"].includes(visibility)) {
      return res.status(400).json({
        error: "Virheellinen ryhmän näkyvyys",
      });
    }

    const group = await createGroup(
      req.session.userId,
      name.trim(),
      description?.trim() || null,
      visibility
    );

    return res.status(201).json(group);
  } catch (error) {
    console.error("Create group error:", error);

    return res.status(500).json({
      error: "Ryhmän luominen epäonnistui",
    });
  }
}

// POST: liitytään julkiseen ryhmään
export async function joinPublicGroup(req, res) {
  try {
    if (!req.session.userId) {
      return res.status(401).json({
        error: "Kirjaudu sisään liittyäksesi ryhmään",
      });
    }

    const groupId = Number(req.params.groupId);

    if (!Number.isInteger(groupId) || groupId <= 0) {
      return res.status(400).json({
        error: "Virheellinen ryhmätunniste",
      });
    }

    const membership = await joinGroup(groupId, req.session.userId);

    if (!membership) {
      return res.status(409).json({
        error: "Ryhmään liittyminen ei ole mahdollista",
      });
    }

    return res.status(201).json(membership);
  } catch (error) {
    console.error("Join group error:", error);

    return res.status(500).json({
      error: "Ryhmään liittyminen epäonnistui",
    });
  }
}

// GET: haetaan yksittäisen ryhmän tiedot
export async function getGroupDetails(req, res) {
  try {
    const groupId = Number(req.params.groupId);

    if (!Number.isInteger(groupId) || groupId <= 0) {
      return res.status(400).json({
        error: "Virheellinen ryhmätunniste",
      });
    }

    const group = await getGroupById(groupId, req.session.userId);

    if (!group) {
      return res.status(404).json({
        error: "Ryhmää ei löytynyt",
      });
    }

    return res.json(group);
  } catch (error) {
    console.error("Get group details error:", error);

    return res.status(500).json({
      error: "Ryhmän tietojen hakeminen epäonnistui",
    });
  }
}

// GET: haetaan ryhmän jäsenlista
export async function getMembers(req, res) {
  try {
    if (!req.session.userId) {
      return res.status(401).json({
        error: "Kirjaudu sisään nähdäksesi jäsenet",
      });
    }

    const groupId = Number(req.params.groupId);

    if (!Number.isInteger(groupId) || groupId <= 0) {
      return res.status(400).json({
        error: "Virheellinen ryhmätunniste",
      });
    }

    const members = await getGroupMembers(groupId, req.session.userId);

    if (members.length === 0) {
      return res.status(404).json({
        error: "Ryhmää ei löytynyt",
      });
    }

    return res.json(members);
  } catch (error) {
    console.error("Get group members error:", error);

    return res.status(500).json({
      error: "Jäsenten hakeminen epäonnistui",
    });
  }
}

// DELETE: poistutaan ryhmästä
export async function leaveUserGroup(req, res) {
  try {
    if (!req.session.userId) {
      return res.status(401).json({
        error: "Kirjaudu sisään poistuaksesi ryhmästä",
      });
    }

    const groupId = Number(req.params.groupId);

    if (!Number.isInteger(groupId) || groupId <= 0) {
      return res.status(400).json({
        error: "Virheellinen ryhmätunniste",
      });
    }

    const result = await leaveGroup(groupId, req.session.userId);

    if (result.status === "not_member") {
      return res.status(404).json({
        error: "Et kuulu tähän ryhmään",
      });
    }

    if (result.status === "last_admin") {
      return res.status(409).json({
        error: "Ryhmän viimeinen ylläpitäjä ei voi poistua ryhmästä",
      });
    }

    return res.status(200).json({
      message: "Olet poistunut ryhmästä",
    });
  } catch (error) {
    console.error("Leave group error:", error);

    return res.status(500).json({
      error: "Ryhmästä poistuminen epäonnistui",
    });
  }
}

// PUT: muokataan ryhmän tietoja
export async function editGroup(req, res) {
  try {
    if (!req.session.userId) {
      return res.status(401).json({
        error: "Kirjaudu sisään muokataksesi ryhmää",
      });
    }

    const groupId = Number(req.params.groupId);

    if (!Number.isInteger(groupId) || groupId <= 0) {
      return res.status(400).json({
        error: "Virheellinen ryhmätunniste",
      });
    }

    const { name, description, visibility } = req.body || {};

    if (typeof name !== "string" || !name.trim() || name.trim().length > 100) {
      return res.status(400).json({
        error: "Ryhmän nimen tulee olla 1–100 merkkiä",
      });
    }

    if (
      description !== undefined &&
      description !== null &&
      typeof description !== "string"
    ) {
      return res.status(400).json({
        error: "Virheellinen ryhmän kuvaus",
      });
    }

    if (description && description.length > 2000) {
      return res.status(400).json({
        error: "Ryhmän kuvaus on liian pitkä",
      });
    }

    if (!["public", "private"].includes(visibility)) {
      return res.status(400).json({
        error: "Virheellinen ryhmän näkyvyys",
      });
    }

    const group = await updateGroup(
      groupId,
      req.session.userId,
      name.trim(),
      description?.trim() || null,
      visibility
    );

    if (!group) {
      return res.status(404).json({
        error: "Ryhmää ei löytynyt tai käyttöoikeus puuttuu",
      });
    }

    return res.json(group);
  } catch (error) {
    console.error("Update group error:", error);

    return res.status(500).json({
      error: "Ryhmän päivittäminen epäonnistui",
    });
  }
}

// DELETE: poistetaan ryhmä
export async function removeGroup(req, res) {
  try {
    if (!req.session.userId) {
      return res.status(401).json({
        error: "Kirjaudu sisään poistaaksesi ryhmän",
      });
    }

    const groupId = Number(req.params.groupId);

    if (!Number.isInteger(groupId) || groupId <= 0) {
      return res.status(400).json({
        error: "Virheellinen ryhmätunniste",
      });
    }

    const deleted = await deleteGroup(groupId, req.session.userId);

    if (!deleted) {
      return res.status(404).json({
        error: "Ryhmää ei löytynyt tai käyttöoikeus puuttuu",
      });
    }

    return res.status(200).json({
      message: "Ryhmä on poistettu",
    });
  } catch (error) {
    console.error("Delete group error:", error);

    return res.status(500).json({
      error: "Ryhmän poistaminen epäonnistui",
    });
  }
}

// Poistetaan jäsen ryhmästä
export async function removeMember(req, res) {
  try {
    const adminId = req.session.userId;
    const groupId = Number(req.params.groupId);
    const memberId = Number(req.params.userId);

    // Tarkistetaan kirjautuminen
    if (!adminId) {
      return res.status(401).json({
        error: "Kirjaudu ensin sisään",
      });
    }

    // Tarkistetaan tunnisteet
    if (
      !Number.isInteger(groupId) ||
      groupId <= 0 ||
      !Number.isInteger(memberId) ||
      memberId <= 0
    ) {
      return res.status(400).json({
        error: "Virheellinen ryhmän tai käyttäjän tunniste",
      });
    }

    const result = await removeGroupMember(groupId, adminId, memberId);

    if (result === "not_found") {
      return res.status(404).json({
        error: "Ryhmää ei löytynyt",
      });
    }

    if (result === "forbidden") {
      return res.status(403).json({
        error: "Sinulla ei ole oikeutta poistaa jäseniä",
      });
    }

    if (result === "cannot_remove_self") {
      return res.status(409).json({
        error: "Et voi poistaa itseäsi tällä toiminnolla",
      });
    }

    if (result === "not_member") {
      return res.status(404).json({
        error: "Jäsentä ei löytynyt",
      });
    }

    if (result === "success") {
      return res.status(200).json({
        message: "Jäsen on poistettu ryhmästä",
      });
    }

    return res.status(500).json({
      error: "Tuntematon virhe",
    });
  } catch (error) {
    console.error("removeMember:", error);

    return res.status(500).json({
      error: "Jäsenen poistaminen epäonnistui",
    });
  }
}

// Muutetaan ryhmän jäsenen roolia
export async function changeMemberRole(req, res) {
  try {
    const adminId = req.session.userId;
    const groupId = Number(req.params.groupId);
    const memberId = Number(req.params.userId);
    const newRole = req.body?.role;

    // Tarkistetaan kirjautuminen
    if (!adminId) {
      return res.status(401).json({
        error: "Kirjaudu ensin sisään",
      });
    }

    // Tarkistetaan tunnisteet
    if (
      !Number.isInteger(groupId) ||
      groupId <= 0 ||
      !Number.isInteger(memberId) ||
      memberId <= 0
    ) {
      return res.status(400).json({
        error: "Virheellinen ryhmän tai käyttäjän tunniste",
      });
    }

    // Tarkistetaan uusi rooli
    if (!["admin", "member"].includes(newRole)) {
      return res.status(400).json({
        error: "Virheellinen rooli",
      });
    }

    const result = await updateGroupMemberRole(
      groupId,
      adminId,
      memberId,
      newRole
    );

    if (result === "not_found") {
      return res.status(404).json({
        error: "Ryhmää ei löytynyt",
      });
    }

    if (result === "forbidden") {
      return res.status(403).json({
        error: "Sinulla ei ole oikeutta muuttaa jäsenten rooleja",
      });
    }

    if (result === "cannot_change_self") {
      return res.status(409).json({
        error: "Et voi muuttaa omaa rooliasi",
      });
    }

    if (result === "not_member") {
      return res.status(404).json({
        error: "Jäsentä ei löytynyt",
      });
    }

    if (result === "last_admin") {
      return res.status(409).json({
        error: "Ryhmällä täytyy olla vähintään yksi ylläpitäjä",
      });
    }

    if (result === "invalid_role") {
      return res.status(400).json({
        error: "Virheellinen rooli",
      });
    }

    if (result === "success") {
      return res.status(200).json({
        message: "Jäsenen rooli on päivitetty",
        member_role: newRole,
      });
    }

    return res.status(500).json({
      error: "Tuntematon virhe",
    });
  } catch (error) {
    console.error("changeMemberRole:", error);

    return res.status(500).json({
      error: "Jäsenen roolin muuttaminen epäonnistui",
    });
  }
}

// Etsitään käyttäjiä ryhmään kutsumista varten
export async function searchUsersForInvitation(req, res) {
  try {
    const adminId = req.session.userId;
    const groupId = Number(req.params.groupId);
    const search = typeof req.query.q === "string" ? req.query.q.trim() : "";

    // Tarkistetaan kirjautuminen
    if (!adminId) {
      return res.status(401).json({
        error: "Kirjaudu ensin sisään",
      });
    }

    // Tarkistetaan ryhmän tunniste
    if (!Number.isInteger(groupId) || groupId <= 0) {
      return res.status(400).json({
        error: "Virheellinen ryhmän tunniste",
      });
    }

    // Tarkistetaan hakusanan pituus
    if (search.length < 2 || search.length > 50) {
      return res.status(400).json({
        error: "Hakusanan pituuden tulee olla 2–50 merkkiä",
      });
    }

    // Tarkistetaan ryhmän käyttöoikeudet
    const group = await getGroupById(groupId, adminId);

    if (!group) {
      return res.status(404).json({
        error: "Ryhmää ei löytynyt",
      });
    }

    if (group.member_role !== "admin") {
      return res.status(403).json({
        error: "Sinulla ei ole oikeutta kutsua jäseniä",
      });
    }

    // Haetaan kutsuttavat käyttäjät
    const users = await searchInvitableUsers(groupId, adminId, search);

    return res.status(200).json(users);
  } catch (error) {
    console.error("searchUsersForInvitation:", error);

    return res.status(500).json({
      error: "Käyttäjien hakeminen epäonnistui",
    });
  }
}

// Lähetetään kutsu ryhmään
export async function sendGroupInvitation(req, res) {
  try {
    const adminId = req.session.userId;
    const groupId = Number(req.params.groupId);
    const invitedUserId = req.body?.userId;

    // Tarkistetaan kirjautuminen
    if (!adminId) {
      return res.status(401).json({
        error: "Kirjaudu ensin sisään",
      });
    }

    // Tarkistetaan tunnisteet
    if (
      !Number.isInteger(groupId) ||
      groupId <= 0 ||
      !Number.isInteger(invitedUserId) ||
      invitedUserId <= 0
    ) {
      return res.status(400).json({
        error: "Virheellinen ryhmän tai käyttäjän tunniste",
      });
    }

    // Lähetetään kutsu
    const result = await inviteGroupMember(groupId, adminId, invitedUserId);

    if (result === "not_found") {
      return res.status(404).json({
        error: "Ryhmää ei löytynyt",
      });
    }

    if (result === "forbidden") {
      return res.status(403).json({
        error: "Sinulla ei ole oikeutta kutsua jäseniä",
      });
    }

    if (result === "user_not_found") {
      return res.status(404).json({
        error: "Käyttäjää ei löytynyt",
      });
    }

    if (result === "already_member") {
      return res.status(409).json({
        error: "Käyttäjä on jo ryhmän jäsen",
      });
    }

    if (result === "already_invited") {
      return res.status(409).json({
        error: "Käyttäjälle on jo lähetetty kutsu",
      });
    }

    if (result === "success") {
      return res.status(201).json({
        message: "Kutsu on lähetetty",
      });
    }

    return res.status(500).json({
      error: "Tuntematon virhe",
    });
  } catch (error) {
    console.error("sendGroupInvitation:", error);

    return res.status(500).json({
      error: "Kutsun lähettäminen epäonnistui",
    });
  }
}

// Haetaan käyttäjän saapuneet ryhmäkutsut
export async function getUserInvitations(req, res) {
  try {
    const userId = req.session.userId;

    // Tarkistetaan kirjautuminen
    if (!userId) {
      return res.status(401).json({
        error: "Kirjaudu ensin sisään",
      });
    }

    // Haetaan käyttäjän avoimet kutsut
    const invitations = await getMyGroupInvitations(userId);

    return res.status(200).json(invitations);
  } catch (error) {
    console.error("getUserInvitations:", error);

    return res.status(500).json({
      error: "Kutsujen hakeminen epäonnistui",
    });
  }
}

// Vastataan ryhmäkutsuun
export async function respondToInvitation(req, res) {
  try {
    const userId = req.session.userId;
    const invitationId = Number(req.params.invitationId);
    const decision = req.body?.decision;

    // Tarkistetaan kirjautuminen
    if (!userId) {
      return res.status(401).json({
        error: "Kirjaudu ensin sisään",
      });
    }

    // Tarkistetaan kutsun tunniste
    if (!Number.isInteger(invitationId) || invitationId <= 0) {
      return res.status(400).json({
        error: "Virheellinen kutsun tunniste",
      });
    }

    // Tarkistetaan vastaus
    if (!["accepted", "declined"].includes(decision)) {
      return res.status(400).json({
        error: "Virheellinen vastaus",
      });
    }

    const result = await respondToGroupInvitation(
      invitationId,
      userId,
      decision
    );

    if (result === "not_found") {
      return res.status(404).json({
        error: "Kutsua ei löytynyt tai siihen on jo vastattu",
      });
    }

    if (result === "invalid_decision") {
      return res.status(400).json({
        error: "Virheellinen vastaus",
      });
    }

    if (result === "success") {
      return res.status(200).json({
        message:
          decision === "accepted" ? "Kutsu on hyväksytty" : "Kutsu on hylätty",
        invitation_status: decision,
      });
    }

    return res.status(500).json({
      error: "Tuntematon virhe",
    });
  } catch (error) {
    console.error("respondToInvitation:", error);

    return res.status(500).json({
      error: "Kutsuun vastaaminen epäonnistui",
    });
  }
}

// Haetaan ryhmän elokuvalista
export async function getWatchlist(req, res) {
  try {
    if (!req.session.userId) {
      return res.status(401).json({
        error: "Kirjaudu sisään nähdäksesi elokuvalistan",
      });
    }

    const groupId = Number(req.params.groupId);

    if (!Number.isInteger(groupId) || groupId <= 0) {
      return res.status(400).json({
        error: "Virheellinen ryhmätunniste",
      });
    }

    const watchlist = await getGroupWatchlist(groupId, req.session.userId);

    if (watchlist === null) {
      return res.status(403).json({
        error: "Et kuulu tähän ryhmään",
      });
    }

    return res.status(200).json(watchlist);
  } catch (error) {
    console.error("Get group watchlist error:", error);

    return res.status(500).json({
      error: "Elokuvalistan hakeminen epäonnistui",
    });
  }
}

// Lisätään elokuva ryhmän elokuvalistalle
export async function addWatchlistMovie(req, res) {
  try {
    // 1. Tarkistetaan kirjautuminen
    if (!req.session.userId) {
      return res.status(401).json({
        error: "Kirjaudu sisään lisätäksesi elokuvan",
      });
    }

    // 2. Haetaan ryhmän tunniste
    const groupId = Number(req.params.groupId);

    // 3. Haetaan elokuvan tiedot
    const { tmdbId, movieName, movieYear } = req.body || {};

    // 4. Tarkistetaan ryhmän tunniste
    if (!Number.isInteger(groupId) || groupId <= 0) {
      return res.status(400).json({
        error: "Virheellinen ryhmätunniste",
      });
    }

    // 5. Tarkistetaan elokuvan tiedot
    if (!Number.isInteger(tmdbId) || tmdbId <= 0) {
      return res.status(400).json({
        error: "Virheellinen elokuvatunniste",
      });
    }

    // Tarkistetaan elokuvan nimi
    if (typeof movieName !== "string" || !movieName.trim()) {
      return res.status(400).json({
        error: "Virheellinen elokuvan nimi",
      });
    }

    // Tarkistetaan elokuvan julkaisuvuosi
    if (!Number.isInteger(movieYear) || movieYear < 1888) {
      return res.status(400).json({
        error: "Virheellinen julkaisuvuosi",
      });
    }

    // 6. Lisätään elokuva ryhmän elokuvalistalle
    const result = await addMovieToGroupWatchlist(
      groupId,
      req.session.userId,
      tmdbId,
      movieName.trim(),
      movieYear
    );

    // 7. Tarkistetaan funktion palauttama tulos
    if (result === "not_found") {
      return res.status(404).json({
        error: "Ryhmää ei löytynyt",
      });
    }

    // Tarkistetaan ryhmän jäsenyys
    if (result === "forbidden") {
      return res.status(403).json({
        error: "Et kuulu tähän ryhmään",
      });
    }

    // Tarkistetaan, onko elokuva jo listalla
    if (result === "already_exists") {
      return res.status(409).json({
        error: "Elokuva on jo listalla",
      });
    }

    // 8. Palautetaan vastaus
    if (result === "success") {
      return res.status(201).json({
        message: "Elokuva on lisätty elokuvalistalle",
      });
    }

    return res.status(500).json({
      error: "Tuntematon virhe",
    });
  } catch (error) {
    console.error("Add watchlist movie error:", error);

    return res.status(500).json({
      error: "Elokuvan lisääminen epäonnistui",
    });
  }
}
// Poistetaan elokuva ryhmän elokuvalistalta
export async function removeWatchlistMovie(req, res) {
  try {
    // Tarkistetaan kirjautuminen
    if (!req.session.userId) {
      return res.status(401).json({
        error: "Kirjaudu sisään poistaaksesi elokuvan",
      });
    }

    // Haetaan ryhmän ja elokuvan tunnisteet
    const groupId = Number(req.params.groupId);
    const tmdbId = Number(req.params.tmdbId);

    // Tarkistetaan ryhmän tunniste
    if (!Number.isInteger(groupId) || groupId <= 0) {
      return res.status(400).json({
        error: "Virheellinen ryhmätunniste",
      });
    }

    // Tarkistetaan elokuvan tunniste
    if (!Number.isInteger(tmdbId) || tmdbId <= 0) {
      return res.status(400).json({
        error: "Virheellinen elokuvatunniste",
      });
    }

    // Poistetaan elokuva ryhmän elokuvalistalta
    const result = await removeMovieFromGroupWatchlist(
      groupId,
      req.session.userId,
      tmdbId
    );

    // Tarkistetaan ryhmän jäsenyys
    if (result === "forbidden") {
      return res.status(403).json({
        error: "Et kuulu tähän ryhmään",
      });
    }

    // Tarkistetaan, löytyikö elokuva elokuvalistalta
    if (result === "not_found") {
      return res.status(404).json({
        error: "Elokuvaa ei löytynyt elokuvalistalta",
      });
    }

    // Elokuva poistettiin onnistuneesti
    if (result === "success") {
      return res.status(200).json({
        message: "Elokuva on poistettu elokuvalistalta",
      });
    }

    // Tuntematon virhe
    return res.status(500).json({
      error: "Tuntematon virhe",
    });
  } catch (error) {
    console.error("Remove watchlist movie error:", error);

    return res.status(500).json({
      error: "Elokuvan poistaminen epäonnistui",
    });
  }
}
// Lisätään tai poistetaan käyttäjän ääni
export async function voteMovie(req, res) {
  try {
    // Haetaan kirjautuneen käyttäjän tunniste
    const userId = req.session.userId;

    if (!userId) {
      return res.status(401).json({
        error: "Kirjaudu sisään äänestääksesi",
      });
    }

    // Haetaan ryhmän ja elokuvan tunnisteet
    const groupId = Number(req.params.groupId);
    const movieId = Number(req.params.movieId);

    // Tarkistetaan ryhmätunniste
    if (!Number.isInteger(groupId) || groupId <= 0) {
      return res.status(400).json({
        error: "Virheellinen ryhmätunniste",
      });
    }

    // Tarkistetaan elokuvatunniste
    if (!Number.isInteger(movieId) || movieId <= 0) {
      return res.status(400).json({
        error: "Virheellinen elokuvatunniste",
      });
    }

    // Haetaan elokuvalista ja tarkistetaan jäsenyys
    const watchlist = await getGroupWatchlist(groupId, userId);

    if (watchlist === null) {
      return res.status(403).json({
        error: "Et ole ryhmän jäsen",
      });
    }

    // Tarkistetaan, onko elokuva ryhmän listalla
    const movieExists = watchlist.some((movie) => movie.movie_id === movieId);

    if (!movieExists) {
      return res.status(404).json({
        error: "Elokuvaa ei löytynyt ryhmän listalta",
      });
    }

    // Tarkistetaan käyttäjän aikaisempi ääni
    const hasVoted = await hasUserVoted(groupId, movieId, userId);

    // Lisätään tai poistetaan ääni
    if (hasVoted) {
      await removeMovieVote(groupId, movieId, userId);
    } else {
      await addMovieVote(groupId, movieId, userId);
    }

    // Haetaan äänten määrä ja käyttäjän äänen tila
    const voteCount = await getMovieVoteCount(groupId, movieId);

    const hasVotedNow = await hasUserVoted(groupId, movieId, userId);

    return res.status(200).json({
      movie_id: movieId,
      vote_count: voteCount,
      has_voted: hasVotedNow,
    });
  } catch (error) {
    console.error("Vote movie error:", error);

    return res.status(500).json({
      error: "Äänestäminen epäonnistui",
    });
  }
}

// GET: haetaan ryhmän aktiivisuustapahtumat
export async function getGroupActivityFeed(req, res) {
  try {
    const userId = req.session?.userId;

    if (!userId) {
      return res.status(401).json({
        error: "Kirjaudu sisään nähdäksesi ryhmän aktiivisuuden",
      });
    }

    const groupId = Number(req.params.groupId);

    if (!Number.isInteger(groupId) || groupId <= 0) {
      return res.status(400).json({
        error: "Virheellinen ryhmätunniste",
      });
    }

    // tarkistetaan että käyttäjä kuuluu ryhmään
    const group = await getGroupById(groupId, userId);

    if (!group) {
      return res.status(404).json({
        error: "Ryhmää ei löytynyt",
      });
    }

    if (!group.is_member) {
      return res.status(403).json({
        error: "Et kuulu tähän ryhmään",
      });
    }

    const activity = await getGroupActivity(groupId);

    return res.status(200).json(activity);
  } catch (error) {
    console.error("Get group activity error:", error);

    return res.status(500).json({
      error: "Ryhmän aktiivisuuden hakeminen epäonnistui",
    });
  }
}

// GET: haetaan ryhmän jäsenten arvostelut
export async function getMemberReviews(req, res) {
  try {
    const userId = req.session?.userId;

    if (!userId) {
      return res.status(401).json({
        error: "Kirjaudu ensin sisään",
      });
    }

    const groupId = Number(req.params.groupId);

    if (!Number.isInteger(groupId) || groupId <= 0) {
      return res.status(400).json({
        error: "Virheellinen ryhmätunniste",
      });
    }

    const group = await getGroupById(groupId, userId);

    if (!group || !group.is_member) {
      return res.status(403).json({
        error: "Et kuulu tähän ryhmään",
      });
    }

    const reviews = await getGroupReviews(groupId, userId);

    return res.status(200).json(reviews);
  } catch (error) {
    console.error("Get group reviews error:", error);

    return res.status(500).json({
      error: "Arvostelujen hakeminen epäonnistui",
    });
  }
}
