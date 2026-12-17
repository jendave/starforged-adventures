import { describe, expect, it } from "vitest";

import { ADVENTURE_EFFECTS, countEffects, keyToUuid, prepareEffects } from "../esmodules/effect-data.js";

const EFFECTS = {
	"Scene-s1-Token-a": [["e1", { creatorUserId: null, file: "beam" }]],
	"Scene-s1-Token-b": [
		["e2", { creatorUserId: null }],
		["e3", { creatorUserId: null }]
	]
};

describe("keyToUuid", () => {
	it("turns Sequencer's dash encoding back into a UUID", () => {
		expect(keyToUuid("Scene-s1-Token-a")).toBe("Scene.s1.Token.a");
	});
});

describe("prepareEffects", () => {
	it("keeps the effects of documents in this world, credited to the restoring user", () => {
		const prepared = prepareEffects(EFFECTS, "gm", (uuid) => uuid === "Scene.s1.Token.a");
		expect(prepared).toEqual({ "Scene-s1-Token-a": [["e1", { creatorUserId: "gm", file: "beam" }]] });
	});

	it("leaves the source data alone", () => {
		prepareEffects(EFFECTS, "gm", () => true);
		expect(EFFECTS["Scene-s1-Token-a"][0][1].creatorUserId).toBeNull();
	});
});

describe("countEffects", () => {
	it("counts every effect across documents", () => {
		expect(countEffects(EFFECTS)).toBe(3);
	});
});

describe("ADVENTURE_EFFECTS", () => {
	it("carries no user id from the authoring world", () => {
		const creators = Object.values(ADVENTURE_EFFECTS)
			.flatMap((effects) => Object.values(effects).flat())
			.map(([, data]) => data.creatorUserId);
		expect(creators.length).toBeGreaterThan(0);
		expect(creators.every((id) => id === null)).toBe(true);
	});
});
