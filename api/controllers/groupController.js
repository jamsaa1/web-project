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
