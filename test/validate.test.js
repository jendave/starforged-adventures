import { describe, expect, it } from "vitest";

import {
	checkEffects,
	checkFolders,
	checkLinks,
	checkPersonalIds,
	checkScene,
	checkTable,
	filePaths,
	formatRanges,
	linkTargets,
	validate
} from "../script/validate.mjs";

const text = (low, high) => ({ _id: `${low}`, type: "text", range: [low, high], description: "x" });

describe("formatRanges", () => {
	it("collapses runs", () => {
		expect(formatRanges([7, 1, 2, 3, 9, 10])).toBe("1-3,7,9-10");
	});
});

describe("checkTable", () => {
	it("accepts a table covering its formula once", () => {
		expect(checkTable({ formula: "1d6", results: [text(1, 3), text(4, 6)] })).toEqual([]);
	});

	it("reports gaps, overlaps, results outside the formula and a bad formula", () => {
		const table = { formula: "1d10", results: [text(1, 4), text(4, 6), text(9, 12)] };
		expect(checkTable(table)).toEqual([
			"no result for 7-8",
			"more than one result for 4",
			"results outside 1d10: 11-12"
		]);
		expect(checkTable({ formula: "", results: [text(1, 6)] })).toEqual(['formula "" is not NdM']);
	});

	it("reports pre-v13 results and document results without a UUID", () => {
		const results = [
			{ _id: "a", type: 0, text: "x", range: [1, 1] },
			{ _id: "b", type: "document", range: [2, 2] }
		];
		const table = { formula: "1d2", results };
		expect(checkTable(table)).toEqual([
			"result a has type 0",
			"result a uses pre-v13 fields",
			"document result b has no documentUuid"
		]);
	});
});

describe("checkPersonalIds", () => {
	it("finds user ids anywhere in an adventure", () => {
		const adventure = {
			ownership: { default: 0 },
			actors: [
				{
					_id: "a1",
					ownership: { default: 0, u1: 3 },
					items: [{ _id: "i1", _stats: { lastModifiedBy: "u1" } }]
				}
			],
			scenes: [{ _id: "s1", tokens: [{ _id: "t1", delta: { ownership: null } }] }]
		};
		expect(checkPersonalIds(adventure)).toEqual([
			'actors[a1] ownership names user u1; keep only "default"',
			"actors[a1].items[i1] _stats.lastModifiedBy is u1"
		]);
	});
});

describe("links", () => {
	const adventure = {
		actors: [{ _id: "a1" }],
		journal: [
			{ _id: "j1", pages: [{ _id: "p1", text: { content: "@UUID[Actor.a1]{A} @UUID[RollTable.gone]{B}" } }] }
		],
		tables: [{ _id: "t1", results: [{ type: "document", documentUuid: "Compendium.sys.pack.RollTable.r1" }] }]
	};

	it("finds enricher links and document results", () => {
		expect(linkTargets(adventure)).toEqual(["Actor.a1", "RollTable.gone", "Compendium.sys.pack.RollTable.r1"]);
	});

	it("reports links to documents the adventure does not bring", () => {
		expect(checkLinks(adventure).problems).toEqual(["links to RollTable.gone, which is not in the adventure"]);
	});

	it("checks links into other packages when their packs are available", () => {
		const { problems, checked } = checkLinks(adventure, new Map([["sys", new Set(["other"])]]));
		expect(checked).toBe(3);
		expect(problems).toContain("links to Compendium.sys.pack.RollTable.r1, which does not exist");
	});
});

describe("checkFolders", () => {
	it("reports missing folders and folders of the wrong type", () => {
		const adventure = {
			folders: [{ _id: "f1", name: "Tables", type: "RollTable" }],
			actors: [{ name: "A", folder: "f1" }],
			items: [{ name: "I", folder: "gone" }]
		};
		expect(checkFolders(adventure)).toEqual([
			"Actor A is in RollTable folder Tables",
			"Item I is in folder gone, which is not in the adventure"
		]);
	});
});

describe("checkScene", () => {
	const adventure = { actors: [{ _id: "a1" }], journal: [{ _id: "j1", name: "J", pages: [{ _id: "p1" }] }] };

	it("accepts actorless tokens and matching Token Attacher links", () => {
		const scene = {
			journal: "j1",
			notes: [{ _id: "n1", entryId: "j1", pageId: "p1" }],
			tokens: [
				{ _id: "base", actorId: "a1", flags: { "token-attacher": { attached: { Token: ["child"] } } } },
				{ _id: "child", actorId: null, actorLink: false, flags: { "token-attacher": { parent: "base" } } }
			]
		};
		expect(checkScene(scene, adventure)).toEqual([]);
	});

	it("reports tokens whose actor was left behind, broken attachments and notes", () => {
		const scene = {
			notes: [{ _id: "n1", entryId: "j1", pageId: "gone" }],
			tokens: [
				{ _id: "t1", name: "Marker", actorId: "gone", actorLink: true, flags: {} },
				{ _id: "t2", name: "Child", flags: { "token-attacher": { parent: "t1" } } }
			]
		};
		expect(checkScene(scene, adventure)).toEqual([
			"token Marker (t1) uses actor gone, which is not in the adventure",
			"token Child is attached to t1, which does not list it",
			"note n1 opens page gone, which is not in J"
		]);
	});
});

describe("checkEffects", () => {
	const adventure = { scenes: [{ _id: "s1", tokens: [{ _id: "t1" }] }] };

	it("accepts effects on the adventure's tokens with no user id", () => {
		const data = { creatorUserId: null, sceneId: "s1", source: "Scene.s1.Token.t1" };
		const effects = { "Scene-s1-Token-t1": [["e1", data]] };
		expect(checkEffects(effects, adventure)).toEqual([]);
	});

	it("reports user ids and tokens that are not in the adventure", () => {
		const effects = { "Scene-s1-Token-gone": [["e1", { creatorUserId: "u1", target: "Scene.s1.Token.gone" }]] };
		expect(checkEffects(effects, adventure)).toEqual([
			"Scene-s1-Token-gone is not a token in the adventure's scenes",
			"effect e1 has creatorUserId u1; set it to null",
			"effect e1 target Scene.s1.Token.gone is not a token in the adventure's scenes"
		]);
	});
});

describe("filePaths", () => {
	it("finds image fields and images in HTML, but not web addresses", () => {
		const doc = {
			img: "modules/m/a.webp",
			texture: { src: "icons/b.svg" },
			pages: [{ text: { content: '<p><img src="modules/m/c.webp" alt=""><img src="https://x/y.png"></p>' } }]
		};
		expect(filePaths(doc).sort()).toEqual(["icons/b.svg", "modules/m/a.webp", "modules/m/c.webp"]);
	});
});

describe("the module", () => {
	it("passes validation", () => {
		expect(validate().errors).toEqual([]);
	});
});
