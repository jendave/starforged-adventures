import { beforeEach, describe, expect, it, vi } from "vitest";

import { stubGame, stubHooks } from "./helpers.js";

const WIND_CITY = "eEQyRYPlSFCBgbqj";

/** A sequencerDatabase journal entry that records its updates. */
function fakeDatabase() {
	return { name: "sequencerDatabase", update: vi.fn(async () => {}) };
}

/**
 * Load the module fresh, with the given world, and run its init hook.
 * @param {object} [options]   Passed to stubGame; `resolves` decides which UUIDs exist.
 */
async function load({ resolves = () => true, ...options } = {}) {
	vi.resetModules();
	const hooks = stubHooks();
	const game = stubGame({ modules: ["sequencer"], ...options });
	vi.stubGlobal("fromUuidSync", vi.fn((uuid) => (resolves(uuid) ? { uuid } : null)));
	vi.stubGlobal("Sequencer", { EffectManager: { initializePersistentEffects: vi.fn(async () => {}) } });
	vi.spyOn(console, "log").mockImplementation(() => {});
	await import("../esmodules/sequencer-effects.js");
	await hooks.fire("init");
	return { hooks, game };
}

describe("sequencer-effects", () => {
	let database;
	beforeEach(() => {
		database = fakeDatabase();
	});

	it("queues a restore after importing an adventure that has effects", async () => {
		const { hooks, game } = await load({ journal: [database] });
		const options = { postImport: [] };
		await hooks.fire("preImportAdventure", { id: WIND_CITY }, options);
		expect(options.postImport).toHaveLength(1);

		await options.postImport[0]();
		const written = database.update.mock.calls[0][0]["flags.sequencer.effects"];
		const effects = Object.values(written).flat();
		expect(effects.length).toBe(6);
		expect(effects.every(([, data]) => data.creatorUserId === "gm-user")).toBe(true);
		expect(game.settings.get("rise-and-shining-star", "restoredEffects")).toEqual({ [WIND_CITY]: true });
		expect(Sequencer.EffectManager.initializePersistentEffects).toHaveBeenCalled();
	});

	it("ignores other adventures and the legacy importer's form data", async () => {
		const { hooks } = await load({ journal: [database] });
		const options = { postImport: [] };
		await hooks.fire("preImportAdventure", { id: "other" }, options);
		expect(options.postImport).toHaveLength(0);
		await expect(hooks.fire("preImportAdventure", { id: WIND_CITY }, { someField: 1 })).resolves.toBeDefined();
	});

	it("writes only effects whose tokens were imported", async () => {
		const { hooks } = await load({ journal: [database], resolves: (uuid) => uuid.endsWith("C3Odw3UWEQy0b9MP") });
		await hooks.fire("sequencerEffectManagerReady");
		expect(Object.keys(database.update.mock.calls[0][0]["flags.sequencer.effects"])).toEqual([
			"Scene-Icoz9Zv4bBAJogNt-Token-C3Odw3UWEQy0b9MP"
		]);
	});

	it("restores once on the ready hook, and leaves the database alone after that", async () => {
		const { hooks } = await load({ journal: [database] });
		await hooks.fire("sequencerEffectManagerReady");
		await hooks.fire("sequencerEffectManagerReady");
		expect(database.update).toHaveBeenCalledTimes(1);
	});

	it("does nothing for players, without Sequencer's database, or when no token was imported", async () => {
		let { hooks } = await load({ journal: [database], isGM: false });
		await hooks.fire("sequencerEffectManagerReady");
		({ hooks } = await load({ journal: [] }));
		await hooks.fire("sequencerEffectManagerReady");
		({ hooks } = await load({ journal: [database], resolves: () => false }));
		await hooks.fire("sequencerEffectManagerReady");
		expect(database.update).not.toHaveBeenCalled();
	});
});
