import { randomUUID } from 'crypto';
import { parseDateToUnixTime } from '../utils/common.js';
import { Video } from '../models/Video.js';
import { getRow, getRows, insertRow, updateRow, deleteRow } from '../utils/sqlite.js';
import { Tag } from '../models/Tag.js';

export default {
    /**
     * Returns a video by id
     * @param {number} id
     * @returns {Promise<Video|null>}
     */
    async get(id) {
        const row = await getRow('SELECT * FROM videos_public_view WHERE id=?;', [id]);
        return row ? Video.fromRow(row) : null;
    },

    /**
     * Returns a list of videos
     * @param {Record<string, string|number|boolean>} [options]
     * @returns {Promise<Video[]>}
     */
    async getAll(options = {}) {
        const rows = await getRows('SELECT * FROM videos_public_view LIMIT ? OFFSET ?;', [
            options.limit,
            options.offset,
        ]);

        if (Array.isArray(rows)) {
            return rows.map((row) => Video.fromRow(row));
        } else {
            return [];
        }
    },

    /**
     * Returns a list of videos by query
     * @param {string} query
     * @param {Record<string, string|number|boolean>} [options]
     * @returns {Promise<Video[]>}
     */
    async getByQuery(query, options = {}) {
        const rows = await getRows(
            `SELECT * FROM videos_public_view WHERE title LIKE '%${query}%' OR desc LIKE '%${query}%' LIMIT ? OFFSET ?;`,
            [options.limit, options.offset],
        );

        if (Array.isArray(rows)) {
            return rows.map((row) => Video.fromRow(row));
        } else {
            return [];
        }
    },

    /**
     * Returns a list of tags by video id
     * @param {number} videoId
     * @returns {Promise<Tag[]>}
     */
    async getTagsById(videoId) {
        const rows = await getRows(
            'SELECT tag.* FROM tags AS tag JOIN video_tags AS vt ON tag.id=vt.tag_id WHERE vt.video_id=? ORDER BY tag.name ASC;',
            [videoId],
        );

        return Array.isArray(rows) ? rows.map(Tag.fromRow) : [];
    },

    /**
     * Returns a list of videos by tag id
     * @param {number} id
     * @param {Record<string, string|number|boolean>} [options]
     * @returns {Promise<Video[]>}
     */
    async getVideosByTagId(id, options = {}) {
        const rows = await getRows(
            `SELECT video.* 
            FROM videos_public_view AS video 
            JOIN video_tags AS vt 
            ON video.id = vt.video_id 
            WHERE vt.tag_id=?
            ORDER BY video.id DESC
            LIMIT ? OFFSET ?;`,
            [id, options.limit, options.offset],
        );
        return Array.isArray(rows) ? rows.map(Video.fromRow) : [];
    },

    /**
     * Adds a tag to a video
     * @param {number} videoId
     * @param {number} tagId
     * @returns {Promise<number>}
     */
    async addTag(videoId, tagId) {
        return insertRow('INSERT INTO video_tags(video_id, tag_id, created_at) VALUES (?, ?, ?);', [
            videoId,
            tagId,
            parseDateToUnixTime(new Date()),
        ]);
    },

    /**
     * Removes a tag from a video
     * @param {number} videoId
     * @param {number} tagId
     * @returns {Promise<number>}
     */
    async removeTag(videoId, tagId) {
        return deleteRow('DELETE FROM video_tags WHERE video_id=? AND tag_id=?;', [videoId, tagId]);
    },

    /**
     * Checks if a video exists
     * @param {number} id
     * @returns {Promise<boolean>}
     */
    async isExists(id) {
        const row = await getRow('SELECT COUNT(id) as count FROM videos WHERE id=?;', [id]);
        return row.count > 0;
    },

    /**
     * Checks if a video belongs to a user
     * @param {number} id
     * @param {number} userId
     * @returns {Promise<boolean>}
     */
    async checkOwnership(id, userId) {
        const row = await getRow(
            'SELECT COUNT(id) as count FROM videos WHERE id=? AND user_id=?;',
            [id, userId],
        );
        return row.count > 0;
    },

    /**
     * Creates a new video
     * @param {Pick<Video, 'title'|'description'|'public'|'url'|'duration'|'userId'} data
     * @returns {Promise<number>}
     */
    async create(data) {
        return insertRow(
            'INSERT INTO videos(slug, title, desc, public, url, duration, user_id, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?);',
            [
                randomUUID(),
                data.title,
                data.description,
                Number(data.public),
                data.url,
                data.duration,
                data.userId,
                parseDateToUnixTime(new Date()),
            ],
        );
    },

    /**
     * Updates a video
     * @param {number} id
     * @param {Pick<Video, 'title'|'description'|'url'} data
     * @returns {Promise<number>}
     */
    async update(id, data) {
        return updateRow('UPDATE videos SET title=?, desc=?, url=? WHERE id=?;', [
            data.title,
            data.description,
            data.url,
            id,
        ]);
    },

    /**
     * Deletes a video
     * @param {number} id
     * @returns {Promise<number>}
     */
    async delete(id) {
        return deleteRow('DELETE FROM videos WHERE id=?;', [id]);
    },
};
