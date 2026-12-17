/**
 * Stand-ins for the parts of Foundry the module's hooks touch: `Hooks`, `game`, `fromUuidSync` and `Sequencer`.
 */

import { vi } from "vitest";

/**
 * Install a `Hooks` global that records handlers so a test can fire them.
 * @returns {{fire: (name: string, ...args: unknown[]) => Promise<unknown[]>, handlers: Map<string, Function[]>}}
 */
export function stubHooks() {
	const handlers = new Map();
	const add = (name, fn) => handlers.set(name, [...(handlers.get(name) ?? []), fn]);
	vi.stubGlobal("Hooks", { on: vi.fn(add), once: vi.fn(add) });
	const fire = (name, ...args) => Promise.all((handlers.get(name) ?? []).map((fn) => fn(...args)));
	return { fire, handlers };
}

/**
 * Install a `game` global with the given active modules, a GM user, settings and journal entries.
 * @param {object} [options]
 * @param {string[]} [options.modules]          Ids of the active modules.
 * @param {object[]} [options.journal]          Journal entries, found by `getName`.
 * @param {boolean} [options.isGM]
 * @param {boolean} [options.canvasReady]
 */
export function stubGame({ modules = [], journal = [], isGM = true, canvasReady = true } = {}) {
	const settings = new Map();
	const game = {
		modules: new Map(modules.map((id) => [id, { id, active: true }])),
		user: { id: "gm-user", isGM },
		journal: { getName: (name) => journal.find((entry) => entry.name === name) },
		canvas: { ready: canvasReady },
		settings: {
			register: vi.fn((namespace, key, config) => settings.set(`${namespace}.${key}`, config.default)),
			get: (namespace, key) => settings.get(`${namespace}.${key}`),
			set: vi.fn(async (namespace, key, value) => settings.set(`${namespace}.${key}`, value))
		}
	};
	vi.stubGlobal("game", game);
	vi.stubGlobal("foundry", {
		utils: {
			isEmpty: (value) => Object.keys(value ?? {}).length === 0,
			deepClone: (value) => structuredClone(value)
		}
	});
	return game;
}
