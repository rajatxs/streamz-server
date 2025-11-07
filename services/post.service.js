import { randomUUID } from 'crypto';
import { parseDateToUnixTime } from '../utils/common.js';
import { Post } from '../models/Post.js';
import { getRow, getRows, insertRow, updateRow, deleteRow } from '../utils/sqlite.js';
import { Tag } from '../models/Tag.js';

export default {
    /**
     * Returns a post by id
     * @param {number} id
     * @returns {Promise<Post|null>}
     */
    async get(id) {
        const row = await getRow('SELECT * FROM posts_public_view WHERE id=?;', [id]);
        return row ? Post.fromRow(row) : null;
    },

    /**
     * Returns a list of posts
     * @param {Record<string, string|number|boolean>} [options]
     * @returns {Promise<Post[]>}
     */
    async getAll(options = {}) {
        const rows = await getRows('SELECT * FROM posts_public_view LIMIT ? OFFSET ?;', [
            options.limit,
            options.offset,
        ]);

        if (Array.isArray(rows)) {
            return rows.map((row) => Post.fromRow(row));
        } else {
            return [];
        }
    },

    /**
     * Returns a list of posts by query
     * @param {string} query
     * @param {Record<string, string|number|boolean>} [options]
     * @returns {Promise<Post[]>}
     */
    async getByQuery(query, options = {}) {
        const rows = await getRows(
            `SELECT * FROM posts_public_view WHERE title LIKE '%${query}%' OR desc LIKE '%${query}%' LIMIT ? OFFSET ?;`,
            [options.limit, options.offset],
        );

        if (Array.isArray(rows)) {
            return rows.map((row) => Post.fromRow(row));
        } else {
            return [];
        }
    },

    /**
     * Returns a list of tags by post id
     * @param {number} postId
     * @returns {Promise<Tag[]>}
     */
    async getTagsById(postId) {
        const rows = await getRows(
            'SELECT tag.* FROM tags AS tag JOIN post_tags AS pt ON tag.id=pt.tag_id WHERE pt.post_id=? ORDER BY tag.name ASC;',
            [postId],
        );

        return Array.isArray(rows) ? rows.map(Tag.fromRow) : [];
    },

    /**
     * Checks if a post exists
     * @param {number} id
     * @returns {Promise<boolean>}
     */
    async isExists(id) {
        const row = await getRow('SELECT COUNT(id) as count FROM posts WHERE id=?;', [id]);
        return row.count > 0;
    },

    /**
     * Checks if a post belongs to a user
     * @param {number} id
     * @param {number} userId
     * @returns {Promise<boolean>}
     */
    async checkOwnership(id, userId) {
        const row = await getRow('SELECT COUNT(id) as count FROM posts WHERE id=? AND user_id=?;', [
            id,
            userId,
        ]);
        return row.count > 0;
    },

    /**
     * Creates a new post
     * @param {Pick<Post, 'title'|'description'|'public'|'url'|'userId'} data
     * @returns {Promise<number>}
     */
    async create(data) {
        return insertRow(
            'INSERT INTO posts(slug, title, desc, public, url, user_id, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?);',
            [
                randomUUID(),
                data.title,
                data.description,
                Number(data.public),
                data.url,
                data.userId,
                parseDateToUnixTime(new Date()),
                parseDateToUnixTime(new Date()),
            ],
        );
    },

    /**
     * Updates a post
     * @param {number} id
     * @param {Pick<Post, 'title'|'description'|'public'|'url'|'userId'} data
     * @returns {Promise<number>}
     */
    async update(id, data) {
        return updateRow('UPDATE posts SET title=?, desc=?, public=? WHERE id=?;', [
            data.title,
            data.description,
            Number(data.public),
            id,
        ]);
    },

    /**
     * Deletes a post
     * @param {number} id
     * @returns {Promise<number>}
     */
    async delete(id) {
        return deleteRow('DELETE FROM posts WHERE id=?;', [id]);
    },
};
