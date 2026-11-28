import { pool } from './db.js'

// hae listaa sen Id:llä
export async function getListById(listId) {
    const result = await pool.query(
        `SELECT list_id FROM lists_db WHERE list_id = $1`,
        [listId]
    );

    return result.rows[0];
};

// luo uusi oma lista
export async function addOwnList(listType, userId, name, isPublic) {
    const result = await pool.query(
        `INSERT INTO lists_db (list_type, owner_user_id, list_name, list_visibility)
         VALUES ($1, $2, $3, $4)
         RETURNING *`,
        [listType, userId, name, isPublic]
    );
    
    return result.rows[0];
};

// luo uusi lista ryhmälle, en tiiä pitääkö tää ees olla erikseen :'D
export async function addGroupList(listType, userId, name, isPublic) {
    const result = await pool.query(
        `INSERT INTO lists_db (list_type, owner_user_id, list_name, list_visibility)
        VALUES ($1, $2, $3, $4)
        RETURNING *`,
        [listType, userId, name, isPublic]
    );

    return result.rows[0];
};

export async function addListItem(listId, movieId) {
    const result = await pool.query(
        `INSERT INTO listmovies_db (list_id, movie_id)
        VALUES ($1, $2)
        RETURNING *`,
        [listId, movieId]
    );
    
    return result.rows[0];
};

export async function getList(listId) {
    const result = await pool.query(
        `SELECT 
        list_id,
        list_type,
        owner_user_id,
        list_name,
        list_visibility
        FROM lists_db
        WHERE list_id = $1`,
        [listId]
    );

    return result.rows[0];
};

export async function updateList() {};

export async function deleteList() {};

export async function deleteListItem() {};

