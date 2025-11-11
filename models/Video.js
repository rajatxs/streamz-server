import { randomUUID } from 'crypto'
import { parseUnixTime } from '../utils/common.js';

export class Video {
    /** @type {number} */
    id = NaN;

    /** @type {string} */
    slug = randomUUID();

    /** @type {string} */
    title = '';

    /** @type {string} */
    description = '';

    /** @type {boolean} */
    public = true;

    /** @type {string} */
    url = '';

    /** @type {number} */
    duration = NaN;

    /** @type {number} */
    userId = NaN;

    /** @type {string} */
    userUname = '';

    /** @type {string} */
    userName = '';

    /** @type {Date} */
    createdAt = new Date();

    /**
     * Parse Video from database row
     * @param {object} row
     * @returns {Video}
     */
    static fromRow(row) {
        const video = new Video();

        video.id = row.id;
        video.slug = row.slug;
        video.title = row.title;
        video.description = row.desc;
        video.public = Boolean(row.public);
        video.url = row.url;
        video.duration = row.duration;
        video.userId = row.user_id;
        video.userUname = row.user_uname;
        video.userName = row.user_name;
        video.createdAt = parseUnixTime(row.created_at);
        return video;
    }
}
