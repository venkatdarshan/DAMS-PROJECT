/**
 * dateUtils.js
 *
 * The .NET backend serializes DateTime as UTC but may omit the trailing 'Z'
 * (e.g. "2026-07-15T09:53:55" instead of "2026-07-15T09:53:55Z").
 * Without the 'Z', JavaScript's Date constructor treats the string as
 * LOCAL time, causing the display to be off by the UTC offset (e.g. -5:30 IST).
 *
 * These helpers ensure UTC is correctly parsed and then displayed in the
 * user's local timezone.
 */

/**
 * Ensures a datetime string is treated as UTC by appending 'Z' if missing.
 * @param {string|null|undefined} raw - the raw datetime string from the backend
 * @returns {Date|null}
 */
const toUTCDate = (raw) => {
    if (!raw) return null;
    const str = raw.endsWith("Z") || raw.includes("+") ? raw : raw + "Z";
    return new Date(str);
};

/**
 * Formats a backend datetime string as a full local date+time string.
 * Example output (IST): "Jul 15, 2026, 03:23:55 PM"
 *
 * @param {string|null|undefined} raw
 * @returns {string}
 */
export const formatDateTime = (raw) => {
    const date = toUTCDate(raw);
    if (!date || isNaN(date)) return "—";
    return date.toLocaleString(undefined, {
        year:   "numeric",
        month:  "short",
        day:    "numeric",
        hour:   "2-digit",
        minute: "2-digit",
        second: "2-digit",
        hour12: true,
    });
};

/**
 * Formats a backend datetime string as a date-only local string.
 * Example output: "Jul 15, 2026"
 *
 * @param {string|null|undefined} raw
 * @returns {string}
 */
export const formatDate = (raw) => {
    const date = toUTCDate(raw);
    if (!date || isNaN(date)) return "—";
    return date.toLocaleDateString(undefined, {
        year:  "numeric",
        month: "short",
        day:   "numeric",
    });
};

/**
 * Returns a relative time string like "2 hours ago" or "just now".
 *
 * @param {string|null|undefined} raw
 * @returns {string}
 */
export const timeAgo = (raw) => {
    const date = toUTCDate(raw);
    if (!date || isNaN(date)) return "—";

    const seconds = Math.floor((Date.now() - date.getTime()) / 1000);

    if (seconds < 60)  return "just now";
    if (seconds < 3600) {
        const m = Math.floor(seconds / 60);
        return `${m} minute${m !== 1 ? "s" : ""} ago`;
    }
    if (seconds < 86400) {
        const h = Math.floor(seconds / 3600);
        return `${h} hour${h !== 1 ? "s" : ""} ago`;
    }
    if (seconds < 2592000) {
        const d = Math.floor(seconds / 86400);
        return `${d} day${d !== 1 ? "s" : ""} ago`;
    }
    return formatDate(raw);
};
