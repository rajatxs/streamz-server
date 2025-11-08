import { Tag } from '../models/Tag.js';
import { getRows, insertRow, deleteRow } from '../utils/sqlite.js';

/**
 * Get all tags
 * @returns {Promise<string[]>}
 */
export async function getAllTags() {
    const rows = await getRows('SELECT DISTINCT id FROM tags;');
    return Array.isArray(rows) ? rows.map((row) => row.id) : [];
}

/**
 * Get tags by video id
 * @param {number} videoId
 * @returns {Promise<string[]>}
 */
export async function getTagsByVideoId(videoId) {
    const rows = await getRows('SELECT id FROM video_tags WHERE video_id=?;', [videoId]);
    return Array.isArray(rows) ? rows.map((row) => row.id) : [];
}

/**
 * Insert tag
 * @param {Pick<Tag, 'id'|'name'|'createdAt'>} data 
 */
export async function insertTag(data) {
    await insertRow('INSERT INTO tags(id, name, created_at) VALUES (?, ?, ?);', [
        data.id,
        data.name,
        data.createdAt,
    ]);
}

/**
 * Delete tag by id
 * @param {number} id
 */
export async function deleteTag(id) {
    await deleteRow('DELETE FROM tags WHERE id=?;', [id]);
}
