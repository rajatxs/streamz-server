import { User, UserPublicInfo, UserCredential } from '../models/User.js';
import { getRow, insertRow } from '../utils/sqlite.js';

export default {
    /**
     * @param {number} id
     * @returns {Promise<UserPublicInfo|null>}
     */
    async getInfo(id) {
        const row = await getRow('SELECT id, uname, name, created_at FROM users_active_view WHERE id=?;', [id]);
        return row? UserPublicInfo.fromRow(row) : null;
    },

    /**
     * @param {string} username
     * @returns {Promise<UserCredential|null>}
     */
    async getCredentialByUsername(username) {
        const row = await getRow('SELECT id, uname, pswd_hash FROM users_active_view WHERE uname=?;', [username]);
        return row? UserCredential.fromRow(row) : null;
    },

    /**
     * @param {string} username
     * @returns {Promise<boolean>}
     */
    async isUsernameExists(username) {
        const row = await getRow('SELECT COUNT(id) as count FROM users_active_view WHERE uname=?;', [username]);
        return row.count > 0;
    },

    /**
     * @param {Pick<User, 'username'|'name'|'passwordHash'>} data
     * @returns {Promise<number>}
     */
    async create(data) {
        return insertRow('INSERT INTO users(uname, name, pswd_hash) VALUES (?, ?, ?);', [data.username, data.name, data.passwordHash]);
    },
}