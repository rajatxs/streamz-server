import { randomUUID } from 'crypto'
import { parseUnixTime } from '../utils/common.js';

export class Post {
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
    userId = NaN;

    /** @type {string} */
    userUname = '';

    /** @type {string} */
    userName = '';

    /** @type {Date} */
    createdAt = new Date();

    /** @type {Date} */
    updatedAt = new Date();

    /**
     * Parse Post from database row
     * @param {object} row
     * @returns {Post}
     */
    static fromRow(row) {
        const post = new Post();

        post.id = row.id;
        post.slug = row.slug;
        post.title = row.title;
        post.description = row.desc;
        post.public = Boolean(row.public);
        post.url = row.url;
        post.userId = row.user_id;
        post.userUname = row.user_uname;
        post.userName = row.user_name;
        post.createdAt = parseUnixTime(row.created_at);
        post.updatedAt = parseUnixTime(row.updated_at);
        return post;
    }
}
