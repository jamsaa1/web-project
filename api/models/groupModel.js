import { pool } from "./db.js";

// Haetaan kaikki julkiset ryhmät
export async function getPublicGroups() {
  const result = await pool.query(`
    SELECT
      g.group_id,
      g.group_name,
      g.group_description,
      g.group_visibility,
      g.group_createdby,
      g.group_createddate,
      u.user_name AS creator_name,
      COUNT(gm.user_id)::int AS member_count
    FROM groups_db g
    JOIN users_db u
      ON g.group_createdby = u.user_id
    LEFT JOIN groupmembers_db gm
      ON g.group_id = gm.group_id
    WHERE g.group_visibility = 'public'
    GROUP BY g.group_id, u.user_name
    ORDER BY g.group_name
  `);

  return result.rows;
}

// Haetaan kirjautuneen käyttäjän ryhmät
export async function getMyGroups(userId) {
  const result = await pool.query(
    `
      SELECT
        g.group_id,
        g.group_name,
        g.group_description,
        g.group_visibility,
        g.group_createdby,
        u.user_name AS creator_name,
        gm.member_role,
        (
          SELECT COUNT(*)::int
          FROM groupmembers_db members
          WHERE members.group_id = g.group_id
        ) AS member_count
      FROM groups_db g
      JOIN groupmembers_db gm
        ON g.group_id = gm.group_id
      JOIN users_db u
        ON g.group_createdby = u.user_id
      WHERE gm.user_id = $1
      ORDER BY g.group_name
    `,
    [userId]
  );

  return result.rows;
}

// Luodaan uusi ryhmä ja lisätään perustaja ylläpitäjäksi
export async function createGroup(userId, name, description, visibility) {
  const client = await pool.connect();

  try {
    await client.query("BEGIN");

    const result = await client.query(
      `INSERT INTO groups_db (
          group_name,
          group_description,
          group_visibility,
          group_createdby
        )
        VALUES ($1, $2, $3, $4)
        RETURNING *`,
      [name, description, visibility, userId]
    );

    const group = result.rows[0];

    await client.query(
      `INSERT INTO groupmembers_db (
          group_id,
          user_id,
          member_role
        )
        VALUES ($1, $2, 'admin')`,
      [group.group_id, userId]
    );

    await client.query("COMMIT");

    return group;
  } catch (error) {
    await client.query("ROLLBACK");
    throw error;
  } finally {
    client.release();
  }
}

// Liitytään julkiseen ryhmään
export async function joinGroup(groupId, userId) {
  const result = await pool.query(
    `INSERT INTO groupmembers_db (
        group_id,
        user_id,
        member_role
      )
      SELECT
        group_id,
        $2,
        'member'
      FROM groups_db
      WHERE group_id = $1
        AND group_visibility = 'public'
      ON CONFLICT (group_id, user_id)
      DO NOTHING
      RETURNING *`,
    [groupId, userId]
  );

  return result.rows[0] || null;
}

// Haetaan ryhmän tiedot ja tarkistetaan käyttöoikeus
export async function getGroupById(groupId, userId) {
  const result = await pool.query(
    `SELECT
        g.group_id,
        g.group_name,
        g.group_description,
        g.group_visibility,
        g.group_createdby,
        g.group_createddate,
        u.user_name AS creator_name,
        gm.member_role,
        (gm.user_id IS NOT NULL) AS is_member,
        (
          SELECT COUNT(*)::int
          FROM groupmembers_db members
          WHERE members.group_id = g.group_id
        ) AS member_count
      FROM groups_db g
      JOIN users_db u
        ON g.group_createdby = u.user_id
      LEFT JOIN groupmembers_db gm
        ON g.group_id = gm.group_id
        AND gm.user_id = $2
      WHERE g.group_id = $1
        AND (
          g.group_visibility = 'public'
          OR gm.user_id IS NOT NULL
        )`,
    [groupId, userId || null]
  );

  return result.rows[0] || null;
}

// Haetaan ryhmän jäsenet
export async function getGroupMembers(groupId, userId) {
  const result = await pool.query(
    `SELECT
        u.user_id,
        u.user_name,
        gm.member_role,
        gm.joined_date
      FROM groupmembers_db gm
      JOIN users_db u
        ON gm.user_id = u.user_id
      WHERE gm.group_id = $1
        AND EXISTS (
          SELECT 1
          FROM groupmembers_db membership
          WHERE membership.group_id = $1
            AND membership.user_id = $2
        )
      ORDER BY
        CASE
          WHEN gm.member_role = 'admin' THEN 0
          ELSE 1
        END,
        u.user_name`,
    [groupId, userId]
  );

  return result.rows;
}

// Poistutaan ryhmästä
export async function leaveGroup(groupId, userId) {
  const client = await pool.connect();

  try {
    await client.query("BEGIN");

    // Lukitaan ryhmä samanaikaisten muutosten ajaksi
    await client.query(
      `SELECT group_id
         FROM groups_db
         WHERE group_id = $1
         FOR UPDATE`,
      [groupId]
    );

    const membership = await client.query(
      `SELECT member_role
         FROM groupmembers_db
         WHERE group_id = $1
           AND user_id = $2`,
      [groupId, userId]
    );

    if (membership.rows.length === 0) {
      await client.query("ROLLBACK");
      return { status: "not_member" };
    }

    // Ryhmään täytyy jäädä vähintään yksi ylläpitäjä
    if (membership.rows[0].member_role === "admin") {
      const admins = await client.query(
        `SELECT COUNT(*)::int AS admin_count
           FROM groupmembers_db
           WHERE group_id = $1
             AND member_role = 'admin'`,
        [groupId]
      );

      if (admins.rows[0].admin_count <= 1) {
        await client.query("ROLLBACK");
        return { status: "last_admin" };
      }
    }

    await client.query(
      `DELETE FROM groupmembers_db
         WHERE group_id = $1
           AND user_id = $2`,
      [groupId, userId]
    );

    await client.query("COMMIT");

    return { status: "success" };
  } catch (error) {
    await client.query("ROLLBACK");
    throw error;
  } finally {
    client.release();
  }
}

// Päivitetään ryhmän tiedot
export async function updateGroup(
  groupId,
  userId,
  name,
  description,
  visibility
) {
  const result = await pool.query(
    `UPDATE groups_db AS g
       SET
         group_name = $3,
         group_description = $4,
         group_visibility = $5
       WHERE g.group_id = $1
         AND EXISTS (
           SELECT 1
           FROM groupmembers_db gm
           WHERE gm.group_id = g.group_id
             AND gm.user_id = $2
             AND gm.member_role = 'admin'
         )
       RETURNING g.*`,
    [groupId, userId, name, description, visibility]
  );

  return result.rows[0] || null;
}

// Poistetaan ryhmä ja siihen liittyvät tiedot
export async function deleteGroup(groupId, userId) {
  const client = await pool.connect();

  try {
    await client.query("BEGIN");

    // Lukitaan ryhmä
    await client.query(
      `SELECT group_id
         FROM groups_db
         WHERE group_id = $1
         FOR UPDATE`,
      [groupId]
    );

    // Tarkistetaan ylläpitäjän oikeudet
    const permission = await client.query(
      `SELECT groupmember_id
         FROM groupmembers_db
         WHERE group_id = $1
           AND user_id = $2
           AND member_role = 'admin'`,
      [groupId, userId]
    );

    if (permission.rows.length === 0) {
      await client.query("ROLLBACK");
      return false;
    }

    // Poistetaan ryhmän listojen elokuvat
    await client.query(
      `DELETE FROM listmovies_db
         WHERE list_id IN (
           SELECT list_id
           FROM lists_db
           WHERE owner_group_id = $1
         )`,
      [groupId]
    );

    // Poistetaan ryhmän tapahtumien osallistujat
    await client.query(
      `DELETE FROM eventattendees_db
         WHERE event_id IN (
           SELECT event_id
           FROM movieevents_db
           WHERE group_id = $1
         )`,
      [groupId]
    );

    // Poistetaan ryhmän listat
    await client.query(
      `DELETE FROM lists_db
         WHERE owner_group_id = $1`,
      [groupId]
    );

    // Poistetaan ryhmän tapahtumat
    await client.query(
      `DELETE FROM movieevents_db
         WHERE group_id = $1`,
      [groupId]
    );

    // Poistetaan ryhmän kutsut
    await client.query(
      `DELETE FROM groupinvitations_db
         WHERE group_id = $1`,
      [groupId]
    );

    // Poistetaan ryhmän äänet
    await client.query(
      `DELETE FROM groupvotes_db
         WHERE group_id = $1`,
      [groupId]
    );

    // Poistetaan ryhmän viestit
    await client.query(
      `DELETE FROM groupmessages_db
         WHERE group_id = $1`,
      [groupId]
    );

    // Poistetaan ryhmän jäsenyydet
    await client.query(
      `DELETE FROM groupmembers_db
         WHERE group_id = $1`,
      [groupId]
    );

    // Poistetaan itse ryhmä
    await client.query(
      `DELETE FROM groups_db
         WHERE group_id = $1`,
      [groupId]
    );

    await client.query("COMMIT");

    return true;
  } catch (error) {
    await client.query("ROLLBACK");
    throw error;
  } finally {
    client.release();
  }
}

// Poistetaan jäsen ryhmästä
export async function removeGroupMember(groupId, adminId, memberId) {
  const client = await pool.connect();

  try {
    await client.query("BEGIN");

    // Lukitaan ryhmä samanaikaisten muutosten estämiseksi
    const groupResult = await client.query(
      `SELECT group_id
         FROM groups_db
         WHERE group_id = $1
         FOR UPDATE`,
      [groupId]
    );

    if (groupResult.rowCount === 0) {
      await client.query("ROLLBACK");
      return "not_found";
    }

    // Tarkistetaan ylläpitäjän oikeudet
    const adminResult = await client.query(
      `SELECT member_role
         FROM groupmembers_db
         WHERE group_id = $1
         AND user_id = $2
         AND member_role = 'admin'`,
      [groupId, adminId]
    );

    if (adminResult.rowCount === 0) {
      await client.query("ROLLBACK");
      return "forbidden";
    }

    // Ylläpitäjä ei voi poistaa itseään tällä toiminnolla
    if (Number(adminId) === Number(memberId)) {
      await client.query("ROLLBACK");
      return "cannot_remove_self";
    }

    // Tarkistetaan poistettavan jäsenen rooli
    const memberResult = await client.query(
      `SELECT member_role
         FROM groupmembers_db
         WHERE group_id = $1
         AND user_id = $2`,
      [groupId, memberId]
    );

    if (memberResult.rowCount === 0) {
      await client.query("ROLLBACK");
      return "not_member";
    }

    // Poistetaan jäsen ryhmästä
    await client.query(
      `DELETE FROM groupmembers_db
         WHERE group_id = $1
         AND user_id = $2`,
      [groupId, memberId]
    );

    await client.query("COMMIT");

    return "success";
  } catch (error) {
    await client.query("ROLLBACK");
    throw error;
  } finally {
    client.release();
  }
}

// Muutetaan ryhmän jäsenen roolia
export async function updateGroupMemberRole(
  groupId,
  adminId,
  memberId,
  newRole
) {
  const client = await pool.connect();

  try {
    await client.query("BEGIN");

    // Tarkistetaan uusi rooli
    if (!["admin", "member"].includes(newRole)) {
      await client.query("ROLLBACK");
      return "invalid_role";
    }

    // Lukitaan ryhmä
    const groupResult = await client.query(
      `SELECT group_id
         FROM groups_db
         WHERE group_id = $1
         FOR UPDATE`,
      [groupId]
    );

    if (groupResult.rowCount === 0) {
      await client.query("ROLLBACK");
      return "not_found";
    }

    // Tarkistetaan ylläpitäjän oikeudet
    const adminResult = await client.query(
      `SELECT member_role
         FROM groupmembers_db
         WHERE group_id = $1
         AND user_id = $2
         AND member_role = 'admin'`,
      [groupId, adminId]
    );

    if (adminResult.rowCount === 0) {
      await client.query("ROLLBACK");
      return "forbidden";
    }

    // Ylläpitäjä ei voi muuttaa omaa rooliaan
    if (Number(adminId) === Number(memberId)) {
      await client.query("ROLLBACK");
      return "cannot_change_self";
    }

    // Tarkistetaan jäsenen nykyinen rooli
    const memberResult = await client.query(
      `SELECT member_role
         FROM groupmembers_db
         WHERE group_id = $1
         AND user_id = $2`,
      [groupId, memberId]
    );

    if (memberResult.rowCount === 0) {
      await client.query("ROLLBACK");
      return "not_member";
    }

    // Varmistetaan, että ryhmään jää ylläpitäjä
    if (memberResult.rows[0].member_role === "admin" && newRole === "member") {
      const adminCount = await client.query(
        `SELECT COUNT(*)::int AS count
           FROM groupmembers_db
           WHERE group_id = $1
           AND member_role = 'admin'`,
        [groupId]
      );

      if (adminCount.rows[0].count <= 1) {
        await client.query("ROLLBACK");
        return "last_admin";
      }
    }

    // Päivitetään jäsenen rooli
    await client.query(
      `UPDATE groupmembers_db
         SET member_role = $3
         WHERE group_id = $1
         AND user_id = $2`,
      [groupId, memberId, newRole]
    );

    await client.query("COMMIT");

    return "success";
  } catch (error) {
    await client.query("ROLLBACK");
    throw error;
  } finally {
    client.release();
  }
}
