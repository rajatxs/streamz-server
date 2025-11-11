import { Tag } from '../models/Tag.js';
import { parseDateToUnixTime } from '../utils/common.js';
import { getRow, getRows, insertRow, deleteRow } from '../utils/sqlite.js';

export default {
    /**
     * Returns all tags
     * @returns {Promise<Tag[]>}
     */
    async getAll() {
        const rows = await getRows('SELECT * FROM tags ORDER BY name ASC;');
        return Array.isArray(rows) ? rows.map(Tag.fromRow) : [];
    },

    /**
     * Returns a tag by id
     * @param {string} id
     * @returns {Promise<Tag>}
     */
    async get(id) {
        const row = await getRow('SELECT * FROM tags WHERE id=?;', [id]);
        return row ? Tag.fromRow(row) : null;
    },

    /**
     * Creates a new tag
     * @param {string} name
     * @returns {Promise<number>}
     */
    create(name) {
        return insertRow('INSERT INTO tags(name, created_at) VALUES (?, ?);', [
            name,
            parseDateToUnixTime(new Date()),
        ]);
    },

    /**
     * Deletes a tag
     * @param {string} id
     * @returns {Promise<number>}
     */
    async delete(id) {
        await deleteRow('DELETE FROM video_tags WHERE tag_id=?;', [id]);
        return await deleteRow('DELETE FROM tags WHERE id=?;', [id]);
    },
};
