import { describe, expect, it, vi } from "vitest";

import { stubGame, stubHooks } from "./helpers.js";

async function load(modules) {
	vi.resetModules();
	const hooks = stubHooks();
	stubGame({ modules });
	await import("../esmodules/token-attacher-fixes.js");
	return hooks;
}

const token = (flags) => ({ flags: flags ? { "token-attacher": flags } : {} });

describe("token-attacher-fixes", () => {
	it.each([
		["a base", { attached: { Token: ["a"] } }],
		["an attached token", { parent: "b" }]
	])("stops auto-rotation when moving %s", async (_label, flags) => {
		const hooks = await load(["token-attacher"]);
		const movement = { autoRotate: true };
		await hooks.fire("preMoveToken", token(flags), movement);
		expect(movement.autoRotate).toBe(false);
	});

	it("leaves other tokens, and worlds without Token Attacher, alone", async () => {
		let hooks = await load(["token-attacher"]);
		const movement = { autoRotate: true };
		await hooks.fire("preMoveToken", token(), movement);
		hooks = await load([]);
		await hooks.fire("preMoveToken", token({ parent: "b" }), movement);
		expect(movement.autoRotate).toBe(true);
	});
});
