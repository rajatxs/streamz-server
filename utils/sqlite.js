import SQLite3 from 'better-sqlite3';
import logger from './logger.js';
import config from '../config.js';

/** @type {SQLite3.Database} */
let instance; // Use let instead of var for better scoping

/**
 * Reads single row from database collection
 * @param {string} query
 * @param {any[]} params
 */
export function getRow(query, params = []) {
    return instance.prepare(query).get(params);
}

/**
 * Reads multiple rows from database collection
 * @param {string} query
 * @param {any[]} params
 * @returns {Promise<Array>}
 */
export function getRows(query, params = []) {
    return instance.prepare(query).all(params);
}

/**
 * Insert single row into database collection
 * @param {string} query
 * @param {any[]} params
 * @returns {Promise<number>}
 */
export function insertRow(query, params) {
    const stmt = instance.prepare(query);
    const result = stmt.run(...params);
    return result.lastInsertRowid;
}

/**
 * Update single row from database collection
 * @param {string} query
 * @param {any[]} params
 * @returns {Promise<number>}
 */
export function updateRow(query, params = []) {
    const stmt = instance.prepare(query);
    const result = stmt.run(params);
    return result.changes;
}

/**
 * Delete single or multiple rows from database collection
 * @param {string} query
 * @param {any[]} params
 * @returns {Promise<number>}
 */
export function deleteRow(query, params = []) {
    const stmt = instance.prepare(query);
    const result = stmt.run(params);
    return result.changes;
}

/**
 * Executes given query statement
 * @param {string} query
 * @param {any[]} params
 * @returns {Promise<void>}
 */
export function runStatement(query, params = []) {
    const stmt = instance.prepare(query);
    stmt.run(params);
}

/**
 * Run prescript queries
 * @returns {Promise<void>}
 */
export function runPrescript() {
    const queries = {
        CREATE_TABLE_USERS: `
            CREATE TABLE IF NOT EXISTS \`users\` (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                enabled BOOLEAN DEFAULT 1,
                uname VARCHAR(12) NOT NULL UNIQUE,
                name VARCHAR(60),
                pswd_hash TEXT NOT NULL,
                created_at INTEGER DEFAULT (STRFTIME('%s','now'))
            );
        `,
        CREATE_TABLE_VIDEOS: `
            CREATE TABLE IF NOT EXISTS \`videos\` (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                slug CHAR(36) NOT NULL UNIQUE,
                title VARCHAR(100) NOT NULL,
                public BOOLEAN DEFAULT 1,
                desc TEXT,
                url TEXT,
                duration INTEGER,
                user_id INTEGER REFERENCES users(id),
                created_at INTEGER DEFAULT (STRFTIME('%s','now'))
            );
        `,
        CREATE_TABLE_TAGS: `
            CREATE TABLE IF NOT EXISTS \`tags\` (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                name VARCHAR(60) NOT NULL UNIQUE,
                created_at INTEGER DEFAULT (STRFTIME('%s','now'))
            );
        `,
        CREATE_TABLE_VIDEO_TAGS: `
            CREATE TABLE IF NOT EXISTS \`video_tags\` (
                video_id INTEGER REFERENCES videos(id) NOT NULL,
                tag_id INTEGER REFERENCES tags(id) NOT NULL,
                created_at INTEGER DEFAULT (STRFTIME('%s','now')),

                PRIMARY KEY (video_id, tag_id)
            );
        `,
        CREATE_VIEW_USERS: `
            CREATE VIEW IF NOT EXISTS \`users_active_view\` AS 
            SELECT id, uname, name, pswd_hash, enabled, created_at 
            FROM users WHERE enabled=1 ORDER BY id DESC;
        `,
        CREATE_VIEW_VIDEOS: `
            CREATE VIEW IF NOT EXISTS \`videos_public_view\` AS 
            SELECT 
                video.id, 
                video.slug, 
                video.title, 
                video.public, 
                video.desc, 
                video.url, 
                video.duration, 
                video.user_id, 
                video.created_at, 
                user.uname AS user_uname, 
                user.name AS user_name 
            FROM videos AS video
            JOIN users AS user ON video.user_id = user.id 
            WHERE user.enabled=1 AND video.public=1 
            ORDER BY video.id DESC;
        `,
    };

    for (let queryName in queries) {
        const query = queries[queryName];

        try {
            instance.exec(query);
            logger.log({
                level: 'info',
                label: 'sqlite',
                message: `Preset query executed ${queryName}`,
            });
        } catch (error) {
            logger.log({
                level: 'error',
                label: 'sqlite',
                message: `Failed to execute query ${queryName}: ${error.message}`,
            });
            throw error;
        }
    }
}

/**
 * @returns {SQLite3.Database}
 */
export function sqlite() {
    return instance;
}

/**
 * @param {boolean} setup - Run prescript
 * @returns {Promise<void>}
 */
export async function openSQLiteDatabase(setup = true) {
    if (instance) {
        return;
    }

    const dbFile = config.databaseFile;
    instance = new SQLite3(dbFile);

    try {
        logger.log({
            level: 'info',
            label: 'sqlite',
            message: `Opened ${dbFile}`,
        });

        if (instance) {
            await runPrescript();
        }
    } catch (error) {
        logger.log({
            level: 'error',
            label: 'sqlite',
            message: error.message,
        });
        throw error;
    }
}

/**
 * @returns {Promise<void>}
 */
export function closeSQLiteDatabase() {
    if (instance) {
        try {
            instance.close();
            logger.log({
                level: 'info',
                label: 'sqlite',
                message: `Closed`,
            });
            instance = undefined;
        } catch (error) {
            logger.log({
                level: 'error',
                label: 'sqlite',
                message: error.message,
            });
            throw error;
        }
    }
}
