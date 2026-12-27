import { exports } from "cloudflare:workers";
import { beforeAll, expect, it } from "vitest";

// Sends one tools/call request for greet, the way an MCP client does.
function callGreet(id: number, name: string): Promise<Response> {
	return exports.default.fetch("https://example.com/mcp", {
		method: "POST",
		headers: {
			"Content-Type": "application/json",
			Accept: "application/json, text/event-stream",
			"MCP-Protocol-Version": "2026-07-28",
			"Mcp-Method": "tools/call",
			"Mcp-Name": "greet",
		},
		body: JSON.stringify({
			jsonrpc: "2.0",
			id,
			method: "tools/call",
			params: {
				name: "greet",
				arguments: { name },
				// There is no handshake, so every request says who is calling.
				_meta: {
					"io.modelcontextprotocol/protocolVersion": "2026-07-28",
					"io.modelcontextprotocol/clientInfo": { name: "test", version: "1.0.0" },
					"io.modelcontextprotocol/clientCapabilities": {},
				},
			},
		}),
	});
}

// The first request also loads the Worker, which takes a few seconds. Doing it
// here, with a longer limit, keeps that wait out of the tests below.
beforeAll(async () => {
	await exports.default.fetch("https://example.com/");
}, 30_000);

it("returns 404 for any path other than /mcp", async () => {
	const response = await exports.default.fetch("https://example.com/");
	expect(response.status).toBe(404);
});

it("gives each of 20 concurrent greet calls its own name", async () => {
	// Two digits, so that no name is contained in another (as "1" is in "10").
	const names = Array.from({ length: 20 }, (_, i) => `Person-${String(i + 1).padStart(2, "0")}`);

	// Promise.all starts every request before waiting for any reply.
	const replies = await Promise.all(
		names.map(async (name, id) => {
			const response = await callGreet(id, name);
			expect(response.status).toBe(200);
			return response.json();
		}),
	);

	replies.forEach((reply, id) => {
		expect(reply).toMatchObject({
			id,
			result: { structuredContent: { greeting: `Hello, ${names[id]}! Welcome to Stockroom.` } },
		});
	});
});
