/**
 * Pure helpers for the baked-in Sequencer effect data. Kept free of Foundry globals so they can be tested.
 */

import { WIND_CITY_EFFECTS } from "./wind-city-effects.js";

/** The persistent effects to restore for each adventure, keyed by the adventure's `_id`. */
export const ADVENTURE_EFFECTS = {
	eEQyRYPlSFCBgbqj: WIND_CITY_EFFECTS
};

/**
 * Turn a Sequencer database key back into the UUID of the document it belongs to.
 * @param {string} key   A dash-encoded UUID, such as "Scene-abc-Token-def".
 * @returns {string}     The UUID, such as "Scene.abc.Token.def".
 */
export function keyToUuid(key) {
	return key.replaceAll("-", ".");
}

/**
 * Copy the effects whose owning document exists in this world, credited to the user restoring them.
 *
 * Sequencer discards effects whose UUID does not resolve, so writing entries for documents the GM chose not to
 * import would just be garbage collected. The source data carries no user id; Sequencer names an effect's
 * creator in its manager and lets that user end it, so the GM doing the restore takes that role.
 * @param {Record<string, Array>} effects     Effect data keyed by dash-encoded document UUID.
 * @param {string} userId                     The id of the user restoring the effects.
 * @param {(uuid: string) => boolean} exists  Whether a document with the given UUID is in this world.
 * @returns {Record<string, Array>} The effects to write, as fresh copies.
 */
export function prepareEffects(effects, userId, exists) {
	const prepared = {};
	for (const [key, entries] of Object.entries(effects)) {
		if (!exists(keyToUuid(key))) continue;
		prepared[key] = entries.map(([id, data]) => [id, { ...structuredClone(data), creatorUserId: userId }]);
	}
	return prepared;
}

/**
 * Count the effects in a set of database entries.
 * @param {Record<string, Array>} effects
 * @returns {number}
 */
export function countEffects(effects) {
	return Object.values(effects).reduce((total, entries) => total + entries.length, 0);
}
