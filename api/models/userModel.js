import { pool } from './db.js'

export async function searchUsers(searchTerm) {
  const result = await pool.query(
    `SELECT user_id AS id, user_name AS name
     FROM users_db
     WHERE user_isactive = TRUE
       AND user_privacy = 'public'
       AND user_name ILIKE $1
     ORDER BY user_name
     LIMIT 20`,
    [`%${searchTerm}%`]
  )

  return result.rows
}

export async function getPublicUserById(userId) {
  const result = await pool.query(
    `SELECT user_id AS id, user_name AS name
     FROM users_db
     WHERE user_id = $1
       AND user_isactive = TRUE
       AND user_privacy = 'public'`,
    [userId]
  )

  return result.rows[0] || null
}
