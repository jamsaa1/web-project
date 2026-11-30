import {
  getPublicGroups,
  getMyGroups,
  createGroup,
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
