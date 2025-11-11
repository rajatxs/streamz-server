import { parseUnixTime } from '../utils/common.js';

export class Tag {
    /** @type {string} */
    id = '';

    /** @type {string} */
    name = '';

    /** @type {Date} */
    createdAt = new Date();

    /**
     * Parse row from database row
     * @param {object} row
     * @returns {Tag}
     */
    static fromRow(row) {
        const tag = new Tag();

        tag.id = String(row.id);
        tag.name = String(row.name);
        tag.createdAt = parseUnixTime(row.created_at);
        return tag;
    }
}
