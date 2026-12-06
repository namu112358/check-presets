/** @typedef {{ total?: number }} Summary */

/** @type {string[]} */
const failed = [];

/** @returns {Summary | undefined} */
function read() {
  return /** @type {Summary} */ (JSON.parse("{}"));
}

export const result = [failed, read()];
