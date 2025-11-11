/**
 * Parse unix time to date
 * @param {number} time
 * @returns {Date}
 */
export function parseUnixTime(time) {
    return new Date(time * 1000);
}

/**
 * Parse date to unix time
 * @param {Date} date
 * @returns {number}
 */
export function parseDateToUnixTime(date) {
    return Math.floor(date.getTime() / 1000);
}
