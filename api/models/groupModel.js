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

    // Poistetaan käyttäjän äänet ryhmästä
    await client.query(
      `DELETE FROM groupvotes_db
   WHERE group_id = $1
   AND user_id = $2`,
      [groupId, userId]
    );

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

    // Poistetaan ryhmästä poistettavan jäsenen äänet
    await client.query(
      `DELETE FROM groupvotes_db
   WHERE group_id = $1
   AND user_id = $2`,
      [groupId, memberId]
    );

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

// Etsitään käyttäjiä, jotka voidaan kutsua ryhmään
export async function searchInvitableUsers(groupId, adminId, search) {
  const result = await pool.query(
    `SELECT
          u.user_id,
          u.user_name
       FROM users_db u
       WHERE u.user_isactive = TRUE
  
         -- Tarkistetaan ylläpitäjän oikeudet
         AND EXISTS (
           SELECT 1
           FROM groupmembers_db gm
           WHERE gm.group_id = $1
           AND gm.user_id = $2
           AND gm.member_role = 'admin'
         )
  
         -- Etsitään käyttäjänimen perusteella
         AND u.user_name ILIKE $3
  
         -- Ei näytetä ryhmän nykyisiä jäseniä
         AND NOT EXISTS (
           SELECT 1
           FROM groupmembers_db gm
           WHERE gm.group_id = $1
           AND gm.user_id = u.user_id
         )
  
         -- Ei näytetä käyttäjiä, joilla on avoin kutsu
         AND NOT EXISTS (
           SELECT 1
           FROM groupinvitations_db gi
           WHERE gi.group_id = $1
           AND gi.invited_user_id = u.user_id
           AND gi.invitation_status = 'pending'
         )
  
         -- Huomioidaan käyttäjien yksityisyys
         AND u.user_privacy = 'public'
  
         -- Ei näytetä estettyjä käyttäjiä
         AND NOT EXISTS (
           SELECT 1
           FROM userblocks_db ub
           WHERE
             (ub.blocker_id = $2
              AND ub.blocked_user_id = u.user_id)
             OR
             (ub.blocker_id = u.user_id
              AND ub.blocked_user_id = $2)
         )
  
       ORDER BY u.user_name
       LIMIT 20`,
    [groupId, adminId, `%${search}%`]
  );

  return result.rows;
}

// Kutsutaan käyttäjä ryhmään
export async function inviteGroupMember(groupId, adminId, invitedUserId) {
  const client = await pool.connect();

  try {
    await client.query("BEGIN");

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
      `SELECT user_id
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

    // Tarkistetaan kutsuttava käyttäjä
    const userResult = await client.query(
      `SELECT user_id
         FROM users_db
         WHERE user_id = $1
         AND user_isactive = TRUE
         AND user_privacy = 'public'`,
      [invitedUserId]
    );

    if (userResult.rowCount === 0) {
      await client.query("ROLLBACK");
      return "user_not_found";
    }

    // Tarkistetaan käyttäjien väliset estot
    const blockedResult = await client.query(
      `SELECT 1
         FROM userblocks_db
         WHERE
           (blocker_id = $1 AND blocked_user_id = $2)
           OR
           (blocker_id = $2 AND blocked_user_id = $1)`,
      [adminId, invitedUserId]
    );

    if (blockedResult.rowCount > 0) {
      await client.query("ROLLBACK");
      return "user_not_found";
    }

    // Tarkistetaan nykyinen jäsenyys
    const memberResult = await client.query(
      `SELECT user_id
         FROM groupmembers_db
         WHERE group_id = $1
         AND user_id = $2`,
      [groupId, invitedUserId]
    );

    if (memberResult.rowCount > 0) {
      await client.query("ROLLBACK");
      return "already_member";
    }

    // Tarkistetaan avoimet kutsut
    const invitationResult = await client.query(
      `SELECT invitation_id
         FROM groupinvitations_db
         WHERE group_id = $1
         AND invited_user_id = $2
         AND invitation_status = 'pending'`,
      [groupId, invitedUserId]
    );

    if (invitationResult.rowCount > 0) {
      await client.query("ROLLBACK");
      return "already_invited";
    }

    // Luodaan uusi kutsu
    await client.query(
      `INSERT INTO groupinvitations_db (
           group_id,
           invited_user_id,
           invited_by,
           invitation_status
         )
         VALUES ($1, $2, $3, 'pending')`,
      [groupId, invitedUserId, adminId]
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

// Haetaan käyttäjän saapuneet kutsut
export async function getMyGroupInvitations(userId) {
  const result = await pool.query(
    `SELECT
          gi.invitation_id,
          gi.group_id,
          gi.invited_by,
          gi.invitation_status,
          gi.invitation_date,
          g.group_name,
          g.group_visibility,
          u.user_name AS inviter_name
       FROM groupinvitations_db gi
  
       JOIN groups_db g
         ON gi.group_id = g.group_id
  
       JOIN users_db u
         ON gi.invited_by = u.user_id
  
       WHERE gi.invited_user_id = $1
         AND gi.invitation_status = 'pending'
  
       ORDER BY gi.invitation_date DESC`,
    [userId]
  );

  return result.rows;
}

// Vastataan ryhmäkutsuun
export async function respondToGroupInvitation(invitationId, userId, decision) {
  const client = await pool.connect();

  try {
    await client.query("BEGIN");

    // Tarkistetaan vastauksen kelvollisuus
    if (!["accepted", "declined"].includes(decision)) {
      await client.query("ROLLBACK");
      return "invalid_decision";
    }

    // Haetaan käyttäjälle kuuluva kutsu
    const invitationResult = await client.query(
      `SELECT group_id
         FROM groupinvitations_db
         WHERE invitation_id = $1
         AND invited_user_id = $2
         AND invitation_status = 'pending'`,
      [invitationId, userId]
    );

    if (invitationResult.rowCount === 0) {
      await client.query("ROLLBACK");
      return "not_found";
    }

    const groupId = invitationResult.rows[0].group_id;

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

    // Päivitetään kutsun tila
    const updatedInvitation = await client.query(
      `UPDATE groupinvitations_db
         SET invitation_status = $3
         WHERE invitation_id = $1
         AND invited_user_id = $2
         AND invitation_status = 'pending'
         RETURNING group_id`,
      [invitationId, userId, decision]
    );

    if (updatedInvitation.rowCount === 0) {
      await client.query("ROLLBACK");
      return "not_found";
    }

    // Lisätään käyttäjä ryhmään, jos kutsu hyväksytään
    if (decision === "accepted") {
      await client.query(
        `INSERT INTO groupmembers_db (
             group_id,
             user_id,
             member_role
           )
           VALUES ($1, $2, 'member')
           ON CONFLICT (group_id, user_id)
           DO NOTHING`,
        [groupId, userId]
      );
    }

    await client.query("COMMIT");

    return "success";
  } catch (error) {
    await client.query("ROLLBACK");
    throw error;
  } finally {
    client.release();
  }
}

// Haetaan ryhmän elokuvalista
export async function getGroupWatchlist(groupId, userId) {
  // Tarkistetaan ryhmän jäsenyys
  const membership = await pool.query(
    `SELECT 1
     FROM groupmembers_db
     WHERE group_id = $1
       AND user_id = $2`,
    [groupId, userId]
  );

  // Tarkistetaan, kuuluuko käyttäjä ryhmään
  if (membership.rowCount === 0) {
    return null;
  }

  // Haetaan ryhmän elokuvalistan elokuvat
  const result = await pool.query(
    `SELECT
     lists_db.list_id,
     lists_db.list_name,
     movies_db.movie_id,
     movies_db.tmdb_id,
     movies_db.movie_name,
     movies_db.movie_year,
     (
       SELECT COUNT(*)::int
       FROM groupvotes_db gv
       WHERE gv.group_id = $1
         AND gv.movie_id = movies_db.movie_id
     ) AS vote_count,
     EXISTS (
       SELECT 1
       FROM groupvotes_db gv
       WHERE gv.group_id = $1
         AND gv.movie_id = movies_db.movie_id
         AND gv.user_id = $2
     ) AS has_voted
   FROM lists_db
   JOIN listmovies_db
     ON lists_db.list_id = listmovies_db.list_id
   JOIN movies_db
     ON listmovies_db.movie_id = movies_db.movie_id
   WHERE lists_db.list_id = (
     SELECT list_id
     FROM lists_db
     WHERE owner_group_id = $1
       AND list_type = 'group'
       AND list_name = 'Group Watchlist'
       AND list_visibility = 'group'
     ORDER BY list_id
     LIMIT 1
   )
   AND EXISTS (
     SELECT 1
     FROM groupmembers_db
     WHERE group_id = $1
       AND user_id = $2
   )
   ORDER BY movies_db.movie_name`,
    [groupId, userId]
  );

  return result.rows;
}

// Lisätään elokuva ryhmän elokuvalistalle
export async function addMovieToGroupWatchlist(
  groupId,
  userId,
  tmdbId,
  movieName,
  movieYear
) {
  const client = await pool.connect();

  try {
    await client.query("BEGIN");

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

    // Tarkistetaan ryhmän jäsenyys
    const membership = await client.query(
      `SELECT 1
       FROM groupmembers_db
       WHERE group_id = $1
         AND user_id = $2`,
      [groupId, userId]
    );

    if (membership.rowCount === 0) {
      await client.query("ROLLBACK");
      return "forbidden";
    }

    // Haetaan ryhmän elokuvalista
    const listResult = await client.query(
      `SELECT list_id
       FROM lists_db
       WHERE owner_group_id = $1
         AND list_type = 'group'
         AND list_name = 'Group Watchlist'
         AND list_visibility = 'group'
       ORDER BY list_id
       LIMIT 1`,
      [groupId]
    );

    let listId;

    // Luodaan lista, jos sitä ei vielä ole
    if (listResult.rowCount === 0) {
      const newList = await client.query(
        `INSERT INTO lists_db (
           list_type,
           owner_group_id,
           list_name,
           list_visibility
         )
         VALUES ($1, $2, $3, $4)
         RETURNING list_id`,
        ["group", groupId, "Group Watchlist", "group"]
      );

      listId = newList.rows[0].list_id;
    } else {
      listId = listResult.rows[0].list_id;
    }

    // Tallennetaan elokuva, jos sitä ei vielä ole
    await client.query(
      `INSERT INTO movies_db (
         tmdb_id,
         movie_name,
         movie_year
       )
       VALUES ($1, $2, $3)
       ON CONFLICT (tmdb_id)
       DO NOTHING`,
      [tmdbId, movieName, movieYear]
    );

    // Haetaan elokuvan tunniste
    const movieResult = await client.query(
      `SELECT movie_id
       FROM movies_db
       WHERE tmdb_id = $1`,
      [tmdbId]
    );

    const movieId = movieResult.rows[0].movie_id;

    // Lisätään elokuva ryhmän listalle
    const result = await client.query(
      `INSERT INTO listmovies_db (
         list_id,
         movie_id
       )
       VALUES ($1, $2)
       ON CONFLICT (list_id, movie_id)
       DO NOTHING
       RETURNING listmovie_id`,
      [listId, movieId]
    );

    // Tarkistetaan, onko elokuva jo listalla
    if (result.rowCount === 0) {
      await client.query("ROLLBACK");
      return "already_exists";
    }

    await client.query("COMMIT");

    return "success";
  } catch (error) {
    await client.query("ROLLBACK");
    throw error;
  } finally {
    client.release();
  }
}

// Poistetaan elokuva ryhmän elokuvalistalta
export async function removeMovieFromGroupWatchlist(groupId, userId, tmdbId) {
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

    // Tarkistetaan ryhmän jäsenyys
    const membership = await client.query(
      `SELECT 1
       FROM groupmembers_db
       WHERE group_id = $1
       AND user_id = $2`,
      [groupId, userId]
    );

    if (membership.rowCount === 0) {
      await client.query("ROLLBACK");
      return "forbidden";
    }

    // Haetaan ryhmän elokuvalista
    const listResult = await client.query(
      `SELECT list_id
       FROM lists_db
       WHERE owner_group_id = $1
       AND list_type = 'group'
       AND list_name = 'Group Watchlist'
       AND list_visibility = 'group'
       ORDER BY list_id
       LIMIT 1`,
      [groupId]
    );

    if (listResult.rowCount === 0) {
      await client.query("ROLLBACK");
      return "not_found";
    }

    const listId = listResult.rows[0].list_id;

    // Haetaan elokuvan tunniste
    const movieResult = await client.query(
      `SELECT movie_id
       FROM movies_db
       WHERE tmdb_id = $1`,
      [tmdbId]
    );

    if (movieResult.rowCount === 0) {
      await client.query("ROLLBACK");
      return "not_found";
    }

    const movieId = movieResult.rows[0].movie_id;

    // Poistetaan elokuva ryhmän elokuvalistalta
    const result = await client.query(
      `DELETE FROM listmovies_db
       WHERE list_id = $1
       AND movie_id = $2
       AND EXISTS (
         SELECT 1
         FROM groupmembers_db
         WHERE group_id = $3
         AND user_id = $4
       )`,
      [listId, movieId, groupId, userId]
    );

    if (result.rowCount === 0) {
      await client.query("ROLLBACK");
      return "not_found";
    }

    // Poistetaan elokuvan äänet ryhmästä
    await client.query(
      `DELETE FROM groupvotes_db
       WHERE group_id = $1
       AND movie_id = $2`,
      [groupId, movieId]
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

// Lisätään käyttäjän ääni ryhmän elokuvalle
export async function addMovieVote(groupId, movieId, userId) {
  const result = await pool.query(
    `INSERT INTO groupvotes_db
    (group_id, movie_id, user_id, vote_value)
    VALUES ($1, $2, $3, 1)
    ON CONFLICT (group_id, movie_id, user_id)
    DO NOTHING
    RETURNING *`,
    [groupId, movieId, userId]
  );

  return result.rows[0];
}

// Poistetaan käyttäjän ääni ryhmän elokuvalta
export async function removeMovieVote(groupId, movieId, userId) {
  const result = await pool.query(
    `DELETE FROM groupvotes_db
    WHERE group_id = $1
    AND movie_id = $2
    AND user_id = $3
    RETURNING *`,
    [groupId, movieId, userId]
  );
  return result.rows[0];
}

// Lasketaan ryhmän elokuvan äänet
export async function getMovieVoteCount(groupId, movieId) {
  const result = await pool.query(
    `SELECT COUNT(*) AS vote_count
  FROM groupvotes_db
  WHERE group_id = $1
  AND movie_id = $2`,
    [groupId, movieId]
  );
  return Number(result.rows[0].vote_count);
}

// Tarkistetaan, onko käyttäjä jo äänestänyt elokuvaa
export async function hasUserVoted(groupId, movieId, userId) {
  const result = await pool.query(
    `SELECT EXISTS (
      SELECT 1
      FROM groupvotes_db
      WHERE group_id =  $1
      AND movie_id = $2
      AND user_id = $3
    ) AS has_voted`,
    [groupId, movieId, userId]
  );
  return result.rows[0].has_voted;
}

// haetaan ryhmän 10 viimeisintä tapahtumaa
export async function getGroupActivity(groupId) {
  const result = await pool.query(
    `
      SELECT *
      FROM (
        -- Ryhmän chat-viestit
        SELECT
          'message'::text AS activity_type,
          gm.message_id AS activity_id,
          u.user_name AS actor_name,
          gm.message_text,
          NULL::text AS movie_name,
          NULL::numeric AS rating_starsnumber,
          NULL::text AS rating_text,
          gm.created_at AS activity_date
        FROM groupmessages_db gm
        JOIN users_db u
          ON gm.user_id = u.user_id
        WHERE gm.group_id = $1
          AND u.user_isactive = TRUE

        UNION ALL

        -- Ryhmän jäsenten julkiset arvostelut
        SELECT
          'review'::text AS activity_type,
          r.rating_id AS activity_id,
          u.user_name AS actor_name,
          NULL::text AS message_text,
          m.movie_name,
          r.rating_starsnumber,
          r.rating_text,
          r.rating_created_at AS activity_date
        FROM ratings_db r
        JOIN users_db u
          ON r.user_id = u.user_id
        JOIN movies_db m
          ON r.movie_id = m.movie_id
        JOIN groupmembers_db gm
          ON gm.user_id = r.user_id
          AND gm.group_id = $1
        WHERE r.rating_visibility = 'public'
          AND u.user_privacy = 'public'
          AND u.user_isactive = TRUE

        UNION ALL

        -- Ryhmän watchlistalle lisätyt elokuvat
        SELECT
          'movie_added'::text AS activity_type,
          lm.listmovie_id AS activity_id,
          NULL::text AS actor_name,
          NULL::text AS message_text,
          m.movie_name,
          NULL::numeric AS rating_starsnumber,
          NULL::text AS rating_text,
          lm.added_date AS activity_date
        FROM lists_db l
        JOIN listmovies_db lm
          ON l.list_id = lm.list_id
        JOIN movies_db m
          ON lm.movie_id = m.movie_id
        WHERE l.owner_group_id = $1
          AND l.list_type = 'group'
          AND l.list_name = 'Group Watchlist'
          AND l.list_visibility = 'group'
      ) AS activity
      ORDER BY activity_date DESC, activity_id DESC
      LIMIT 3
    `,
    [groupId]
  );

  return result.rows;
}

// Haetaan ryhmän muiden jäsenten julkiset arvostelut
export async function getGroupReviews(groupId, userId) {
  const result = await pool.query(
    `SELECT
      r.rating_id,
      r.rating_starsnumber,
      r.rating_text,
      r.rating_created_at,
      u.user_name,
      m.tmdb_id,
      m.movie_name,
      m.movie_year
    FROM ratings_db r
    JOIN users_db u ON r.user_id = u.user_id
    JOIN movies_db m ON r.movie_id = m.movie_id
    JOIN groupmembers_db gm ON gm.user_id = r.user_id
    WHERE gm.group_id = $1
      AND r.user_id != $2
      AND r.rating_visibility = 'public'
      AND u.user_privacy = 'public'
      AND u.user_isactive = TRUE
      AND EXISTS (
        SELECT 1
        FROM groupmembers_db
        WHERE group_id = $1
          AND user_id = $2
      )
      AND NOT EXISTS (
        SELECT 1
        FROM userblocks_db ub
        WHERE
          (ub.blocker_id = $2 AND ub.blocked_user_id = r.user_id)
          OR
          (ub.blocker_id = r.user_id AND ub.blocked_user_id = $2)
      )
    ORDER BY r.rating_created_at DESC`,
    [groupId, userId]
  );

  return result.rows;
}
