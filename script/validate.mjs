#!/usr/bin/env node
/**
 * Validate the module before it is packed: the manifest and its scripts, and every adventure's documents, roll
 * tables, links, folders, tokens, images and baked-in Sequencer effects.
 *
 * Run by `npm run build` before anything is staged, so a release cannot ship a link to a document that is not in
 * the adventure, a token whose actor was left behind, a table that rolls nothing, or the exporting user's id.
 *
 * Links and images in foundry-ironsworn, Starforged Custom Compendiums and Starsmith, and core Foundry icons, are
 * checked against those projects when they are checked out next to this one, and skipped when they are not (as in
 * CI).
 */

import fs from "node:fs";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

import { ADVENTURE_EFFECTS, keyToUuid } from "../esmodules/effect-data.js";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");

export const MODULE_ID = "rise-and-shining-star";

/** Sibling checkouts holding the packs and files this module links to, by the package id the links use. */
const EXTERNAL_PACKS = {
	"foundry-ironsworn": "../foundry-ironsworn/json-packs",
	"starforged-custom-oracles": "../starforged-custom-compendiums/json-packs",
	"starsmith-expanded-oracles": "../starsmith-compendiums/json-packs"
};

/** Where image paths outside this module resolve, by path prefix. */
const EXTERNAL_FILES = {
	"systems/foundry-ironsworn/": "../foundry-ironsworn/system/",
	"modules/starforged-custom-oracles/": "../starforged-custom-compendiums/",
	"modules/starsmith-expanded-oracles/": "../starsmith-compendiums/",
	"icons/": "../../foundrynode-14/public/icons/"
};

/** The adventure collections that hold world documents, by the document type their UUIDs name. */
export const COLLECTIONS = {
	Actor: "actors",
	Item: "items",
	JournalEntry: "journal",
	RollTable: "tables",
	Scene: "scenes",
	Macro: "macros",
	Playlist: "playlists",
	Cards: "cards",
	Combat: "combats",
	Folder: "folders"
};

/** Embedded collections, so links to a journal page or a token resolve too. */
const EMBEDDED = ["items", "effects", "pages", "results", "tokens", "notes", "sounds", "cards"];

/** Matches `@UUID[...]` and `@Compendium[...]` enricher links, capturing the target. */
const LINK = /@(?:UUID|Compendium)\[([^\]]+)\]/g;

/** Matches a relative import or export in an ES module. */
const IMPORT = /^\s*(?:import|export)\s[^"']*?from\s+["'](\.[^"']+)["']/gm;

/**
 * Collapse sorted numbers into "1-3,7" for messages.
 * @param {number[]} numbers
 * @returns {string}
 */
export function formatRanges(numbers) {
	const parts = [];
	let start = null;
	let previous = null;
	for (const n of [...numbers].sort((a, b) => a - b)) {
		if (start !== null && n === previous + 1) {
			previous = n;
			continue;
		}
		if (start !== null) parts.push(start === previous ? `${start}` : `${start}-${previous}`);
		start = previous = n;
	}
	if (start !== null) parts.push(start === previous ? `${start}` : `${start}-${previous}`);
	return parts.join(",");
}

/**
 * Check a roll table's formula covers every face exactly once, and that its results are in the v13 format.
 * @param {object} table   The RollTable source.
 * @returns {string[]} Problems found, empty if none.
 */
export function checkTable(table) {
	const problems = [];
	const results = table.results ?? [];
	if (!results.length) return ["has no results"];

	const formula = /^\s*(\d*)d(\d+)\s*$/.exec(table.formula ?? "");
	if (!formula) problems.push(`formula ${JSON.stringify(table.formula ?? "")} is not NdM`);

	const coverage = new Map();
	for (const result of results) {
		if (!["text", "document"].includes(result.type)) problems.push(`result ${result._id} has type ${result.type}`);
		if ("text" in result || "documentId" in result || "documentCollection" in result) {
			problems.push(`result ${result._id} uses pre-v13 fields`);
		}
		if (result.type === "document" && !result.documentUuid) {
			problems.push(`document result ${result._id} has no documentUuid`);
		}
		const [low, high] = result.range ?? [];
		if (!Number.isInteger(low) || !Number.isInteger(high) || low > high) {
			problems.push(`result ${result._id} has range ${JSON.stringify(result.range)}`);
			continue;
		}
		for (let n = low; n <= high; n++) coverage.set(n, (coverage.get(n) ?? 0) + 1);
	}

	if (formula) {
		const low = Number(formula[1] || 1);
		const high = low * Number(formula[2]);
		const missing = [];
		const doubled = [];
		for (let n = low; n <= high; n++) {
			const hits = coverage.get(n) ?? 0;
			if (hits === 0) missing.push(n);
			if (hits > 1) doubled.push(n);
		}
		const outside = [...coverage.keys()].filter((n) => n < low || n > high);
		if (missing.length) problems.push(`no result for ${formatRanges(missing)}`);
		if (doubled.length) problems.push(`more than one result for ${formatRanges(doubled)}`);
		if (outside.length) problems.push(`results outside ${table.formula}: ${formatRanges(outside)}`);
	}
	return problems;
}

/**
 * Check a document carries no user ids from the world it was exported from, anywhere in it: `ownership` may only
 * hold `default`, and `_stats.lastModifiedBy` must be empty.
 * @param {object} doc
 * @returns {string[]}
 */
export function checkPersonalIds(doc) {
	const problems = [];
	const visit = (node, where) => {
		if (Array.isArray(node)) {
			node.forEach((child, i) => visit(child, `${where}[${child?._id ?? i}]`));
			return;
		}
		if (!node || typeof node !== "object") return;
		if (node.ownership && typeof node.ownership === "object") {
			const users = Object.keys(node.ownership).filter((key) => key !== "default");
			if (users.length) problems.push(`${where} ownership names user ${users.join(", ")}; keep only "default"`);
		}
		const editor = node._stats?.lastModifiedBy;
		if (editor) problems.push(`${where} _stats.lastModifiedBy is ${editor}`);
		for (const [key, value] of Object.entries(node)) {
			if (key !== "ownership" && key !== "_stats") visit(value, where ? `${where}.${key}` : key);
		}
	};
	visit(doc, "");
	return problems.map((problem) => problem.replace(/^ /, "adventure "));
}

/**
 * Every link target in a document: enricher links in its text and the UUIDs of document results.
 * @param {object} doc
 * @returns {string[]}
 */
export function linkTargets(doc) {
	const targets = Array.from(JSON.stringify(doc).matchAll(LINK), ([, target]) => target);
	const visit = (node) => {
		if (!node || typeof node !== "object") return;
		if (node.type === "document" && typeof node.documentUuid === "string") targets.push(node.documentUuid);
		Object.values(node).forEach(visit);
	};
	visit(doc);
	return targets;
}

/**
 * Every file path a document points at: `img`, `src` and texture fields, and `<img src>` in its HTML.
 * @param {object} doc
 * @returns {string[]}
 */
export function filePaths(doc) {
	const paths = new Set();
	const visit = (node) => {
		if (!node || typeof node !== "object") return;
		for (const [key, value] of Object.entries(node)) {
			if (typeof value === "string") {
				if (["img", "src", "thumb", "background"].includes(key) && value) paths.add(value);
				for (const [, src] of value.matchAll(/<img[^>]*\ssrc="([^"]+)"/g)) paths.add(src);
			} else visit(value);
		}
	};
	visit(doc);
	return [...paths].filter((p) => !/^(https?:|data:)/.test(p));
}

/**
 * The ids of an adventure's documents and their embedded documents, by document type.
 * @param {object} adventure
 * @returns {Map<string, Set<string>>}
 */
export function adventureIds(adventure) {
	const ids = new Map();
	for (const [type, key] of Object.entries(COLLECTIONS)) {
		const set = new Set();
		for (const doc of adventure[key] ?? []) {
			set.add(doc._id);
			for (const embedded of EMBEDDED) for (const child of doc[embedded] ?? []) set.add(child._id);
		}
		ids.set(type, set);
	}
	return ids;
}

/**
 * Check the links in an adventure that point at its own documents. A bare `Type.id` link resolves in the world the
 * adventure is imported into, so the document has to be one the adventure brings along.
 * @param {object} adventure
 * @param {Map<string, Set<string>>} external   Ids in other packages' packs, by package id.
 * @returns {{problems: string[], checked: number}}
 */
export function checkLinks(adventure, external = new Map()) {
	const problems = [];
	const ids = adventureIds(adventure);
	let checked = 0;
	for (const target of linkTargets(adventure)) {
		const parts = target.split(".");
		const id = parts.at(-1);
		if (parts[0] === "Compendium" || parts.length === 3) {
			const packageId = parts[0] === "Compendium" ? parts[1] : parts[0];
			const known = external.get(packageId);
			if (packageId === MODULE_ID) {
				problems.push(`links to ${target} in its own pack; link the imported document`);
			}
			if (!known) continue;
			checked++;
			if (!known.has(id)) problems.push(`links to ${target}, which does not exist`);
			continue;
		}
		checked++;
		if (!ids.get(parts[0])?.has(id)) problems.push(`links to ${target}, which is not in the adventure`);
	}
	return { problems, checked };
}

/**
 * Check every document is in a folder the adventure brings, of the right type.
 * @param {object} adventure
 * @returns {string[]}
 */
export function checkFolders(adventure) {
	const problems = [];
	const folders = new Map((adventure.folders ?? []).map((folder) => [folder._id, folder]));
	for (const [type, key] of Object.entries(COLLECTIONS)) {
		for (const doc of adventure[key] ?? []) {
			if (!doc.folder) continue;
			const folder = folders.get(doc.folder);
			const expected = type === "Folder" ? doc.type : type;
			if (!folder) problems.push(`${type} ${doc.name} is in folder ${doc.folder}, which is not in the adventure`);
			else if (folder.type !== expected) {
				problems.push(`${type} ${doc.name} is in ${folder.type} folder ${folder.name}`);
			}
		}
	}
	return problems;
}

/**
 * Check a scene's tokens, notes and Token Attacher links point at documents in the adventure.
 * @param {object} scene
 * @param {object} adventure
 * @returns {string[]}
 */
export function checkScene(scene, adventure) {
	const problems = [];
	const actors = new Set((adventure.actors ?? []).map((actor) => actor._id));
	const journal = new Map((adventure.journal ?? []).map((entry) => [entry._id, entry]));
	const tokens = new Map((scene.tokens ?? []).map((token) => [token._id, token]));

	if (scene.journal && !journal.has(scene.journal)) problems.push(`journal ${scene.journal} is not in the adventure`);
	for (const token of tokens.values()) {
		if (token.actorId && !actors.has(token.actorId)) {
			const name = `${token.name} (${token._id})`;
			problems.push(`token ${name} uses actor ${token.actorId}, which is not in the adventure`);
		}
		if (token.actorLink && !token.actorId) problems.push(`token ${token.name} (${token._id}) links to no actor`);

		const attacher = token.flags?.["token-attacher"];
		const siblings = tokens.get(attacher?.parent)?.flags?.["token-attacher"]?.attached?.Token ?? [];
		if (attacher?.parent && !siblings.includes(token._id)) {
			problems.push(`token ${token.name} is attached to ${attacher.parent}, which does not list it`);
		}
		for (const child of attacher?.attached?.Token ?? []) {
			if (tokens.get(child)?.flags?.["token-attacher"]?.parent !== token._id) {
				problems.push(`token ${token.name} lists attached token ${child}, which is not attached to it`);
			}
		}
	}
	for (const note of scene.notes ?? []) {
		const entry = journal.get(note.entryId);
		if (!entry) problems.push(`note ${note._id} opens journal ${note.entryId}, which is not in the adventure`);
		else if (note.pageId && !entry.pages.some((page) => page._id === note.pageId)) {
			problems.push(`note ${note._id} opens page ${note.pageId}, which is not in ${entry.name}`);
		}
	}
	return problems;
}

/**
 * Check an adventure's baked-in Sequencer effects point at tokens in its scenes and carry no user id.
 * @param {Record<string, Array>} effects   Effect data keyed by dash-encoded document UUID.
 * @param {object} adventure
 * @returns {string[]}
 */
export function checkEffects(effects, adventure) {
	const problems = [];
	const tokens = new Set();
	for (const scene of adventure.scenes ?? []) {
		tokens.add(`Scene.${scene._id}`);
		for (const token of scene.tokens ?? []) tokens.add(`Scene.${scene._id}.Token.${token._id}`);
	}
	for (const [key, entries] of Object.entries(effects)) {
		if (!tokens.has(keyToUuid(key))) problems.push(`${key} is not a token in the adventure's scenes`);
		for (const [id, data] of entries) {
			const creator = data.creatorUserId;
			if (creator) problems.push(`effect ${id} has creatorUserId ${creator}; set it to null`);
			for (const field of ["source", "target"]) {
				const uuid = data[field];
				if (typeof uuid === "string" && uuid.startsWith("Scene.") && !tokens.has(uuid)) {
					problems.push(`effect ${id} ${field} ${uuid} is not a token in the adventure's scenes`);
				}
			}
			if (data.sceneId && !tokens.has(`Scene.${data.sceneId}`)) {
				problems.push(`effect ${id} is on scene ${data.sceneId}, which is not in the adventure`);
			}
		}
	}
	return problems;
}

/**
 * Read every JSON document in a pack source directory.
 * @param {string} dir
 * @returns {{file: string, doc: object}[]}
 */
export function readPack(dir) {
	return fs
		.readdirSync(dir, { recursive: true })
		.filter((name) => name.endsWith(".json"))
		.sort()
		.map((name) => {
			const file = path.join(dir, name);
			return { file, doc: JSON.parse(fs.readFileSync(file, "utf8")) };
		});
}

/**
 * The ids of every document and embedded document in a sibling checkout's packs.
 * @param {string} dir
 * @returns {Set<string>}
 */
function externalIds(dir) {
	const ids = new Set();
	for (const pack of fs.readdirSync(dir, { withFileTypes: true }).filter((entry) => entry.isDirectory())) {
		for (const { doc } of readPack(path.join(dir, pack.name))) {
			ids.add(doc._id);
			for (const embedded of EMBEDDED) for (const child of doc[embedded] ?? []) ids.add(child._id);
		}
	}
	return ids;
}

/**
 * Check the relative imports of an ES module, and of what it imports, resolve.
 * @param {string} file
 * @param {Set<string>} [seen]
 * @returns {string[]}
 */
function checkImports(file, seen = new Set()) {
	if (seen.has(file)) return [];
	seen.add(file);
	const problems = [];
	for (const [, specifier] of fs.readFileSync(file, "utf8").matchAll(IMPORT)) {
		const target = path.resolve(path.dirname(file), specifier);
		if (!fs.existsSync(target)) problems.push(`imports ${specifier}, which does not exist`);
		else problems.push(...checkImports(target, seen));
	}
	return problems;
}

/**
 * Validate the whole module.
 * @param {string} [root]   The project directory.
 * @returns {{errors: string[], summary: string}}
 */
export function validate(root = ROOT) {
	const errors = [];
	const relative = (file) => path.relative(root, file);

	const manifest = JSON.parse(fs.readFileSync(path.join(root, "module.json"), "utf8"));
	if (manifest.id !== MODULE_ID) errors.push(`module.json: id is ${manifest.id}, expected ${MODULE_ID}`);
	if (!manifest.relationships?.systems?.some((system) => system.id === "foundry-ironsworn")) {
		errors.push("module.json: relationships.systems does not name foundry-ironsworn");
	}
	for (const file of [...(manifest.esmodules ?? []), ...(manifest.styles ?? [])]) {
		const full = path.join(root, file);
		if (!fs.existsSync(full)) errors.push(`module.json: ${file} does not exist`);
		else if (file.endsWith(".js")) for (const problem of checkImports(full)) errors.push(`${file}: ${problem}`);
	}

	const packDirs = new Map();
	for (const pack of manifest.packs ?? []) {
		const dir = path.join(root, "json-packs", path.basename(pack.path));
		if (pack.type !== "Adventure") errors.push(`module.json: pack ${pack.name} is not an Adventure pack`);
		if (!fs.existsSync(dir)) errors.push(`module.json: pack ${pack.name} has no source in ${relative(dir)}`);
		else packDirs.set(pack.name, dir);
	}
	for (const entry of fs.readdirSync(path.join(root, "json-packs"), { withFileTypes: true })) {
		if (entry.isDirectory() && ![...packDirs.values()].some((dir) => path.basename(dir) === entry.name)) {
			errors.push(`json-packs/${entry.name} is not a pack in module.json`);
		}
	}

	const external = new Map();
	for (const [id, dir] of Object.entries(EXTERNAL_PACKS)) {
		const full = path.resolve(root, dir);
		if (fs.existsSync(full)) external.set(id, externalIds(full));
	}

	const ownPrefix = `modules/${MODULE_ID}/`;
	const usedAssets = new Set();
	const adventures = new Map();
	let tables = 0;
	let links = 0;
	let files = 0;

	for (const dir of packDirs.values()) {
		for (const { file, doc } of readPack(dir)) {
			const where = relative(file);
			const report = (problems, prefix = "") => problems.forEach((p) => errors.push(`${where}: ${prefix}${p}`));
			if (doc._key !== `!adventures!${doc._id}`) report([`_key is ${doc._key}, expected !adventures!${doc._id}`]);
			if (adventures.has(doc._id)) report([`_id ${doc._id} is used twice`]);
			adventures.set(doc._id, doc);

			report(checkPersonalIds(doc));
			report(checkFolders(doc));
			for (const table of doc.tables ?? []) {
				tables++;
				report(checkTable(table), `table ${table.name}: `);
			}
			for (const scene of doc.scenes ?? []) report(checkScene(scene, doc), `scene ${scene.name}: `);
			const { problems, checked } = checkLinks(doc, external);
			links += checked;
			report(problems);

			for (const [key, collection] of Object.entries(COLLECTIONS)) {
				const seen = new Set();
				for (const child of doc[collection] ?? []) {
					if (seen.has(child._id)) report([`${key} _id ${child._id} is used twice`]);
					seen.add(child._id);
				}
			}

			for (const src of filePaths(doc)) {
				if (src.startsWith(ownPrefix)) {
					files++;
					usedAssets.add(src.slice(ownPrefix.length));
					if (!fs.existsSync(path.join(root, src.slice(ownPrefix.length)))) report([`${src} does not exist`]);
					continue;
				}
				const prefix = Object.keys(EXTERNAL_FILES).find((p) => src.startsWith(p));
				if (!prefix) {
					report([`${src} is not in this module, the system, a required module or core`]);
					continue;
				}
				const base = path.resolve(root, EXTERNAL_FILES[prefix]);
				if (!fs.existsSync(base)) continue;
				files++;
				if (!fs.existsSync(path.join(base, src.slice(prefix.length)))) report([`${src} does not exist`]);
			}
		}
	}

	for (const [id, effects] of Object.entries(ADVENTURE_EFFECTS)) {
		const adventure = adventures.get(id);
		if (!adventure) errors.push(`esmodules/effect-data.js: no adventure has the id ${id}`);
		else errors.push(...checkEffects(effects, adventure).map((problem) => `${adventure.name} effects: ${problem}`));
	}

	// Anything in assets/ ships in every release, so it has to be used.
	const assetsDir = path.join(root, "assets");
	const sources = [...packDirs.values()].flatMap((dir) => readPack(dir).map(({ file }) => file));
	const text = [path.join(root, "module.json"), ...sources].map((file) => fs.readFileSync(file, "utf8")).join("\n");
	for (const name of fs.existsSync(assetsDir) ? fs.readdirSync(assetsDir) : []) {
		if (name.startsWith(".")) continue;
		if (!usedAssets.has(`assets/${name}`) && !text.includes(`assets/${name}`)) {
			errors.push(`assets/${name} is not used by any adventure; remove it`);
		}
	}

	const checkedExternal = external.size ? `, including ${[...external.keys()].join(", ")}` : "";
	const counts = `${adventures.size} adventures, ${tables} tables, ${links} links, ${files} files`;
	const summary = `${counts} checked${checkedExternal}`;
	return { errors, summary };
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
	const { errors, summary } = validate();
	if (errors.length) {
		for (const line of errors) console.error(`error: ${line}`);
		console.error(`Validation failed with ${errors.length} error(s) (${summary}).`);
		process.exit(1);
	}
	console.log(`Validation passed (${summary}).`);
}
