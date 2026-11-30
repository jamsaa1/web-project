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
