import { McpServer } from "@modelcontextprotocol/server";
import { createMcpHandler } from "agents/mcp/server";
import { z } from "zod";

// Both tools only read, and neither calls an outside service. Clients can use
// these hints to decide whether to ask the user before a call.
const readOnly = { readOnlyHint: true, openWorldHint: false };

// Runs once per request, so no two requests ever share a server.
function createServer(): McpServer {
	const server = new McpServer({ name: "learn-mcp-step-01", version: "1.0.0" });

	server.registerTool(
		"greet",
		{
			title: "Greet someone",
			description:
				"Return a friendly greeting for one person. Use it when the user asks to greet or say hello to someone by name.",
			inputSchema: z.object({
				name: z
					.string()
					.trim()
					.min(1)
					.max(100)
					.describe("The name of the person to greet, for example 'Sara'."),
			}),
			outputSchema: z.object({ greeting: z.string() }),
			annotations: readOnly,
		},
		async ({ name }) => {
			const greeting = `Hello, ${name}! Welcome to Stockroom.`;
			return {
				content: [{ type: "text", text: greeting }],
				structuredContent: { greeting },
			};
		},
	);

	server.registerTool(
		"get_time",
		{
			title: "Get the current time",
			description:
				"Return the current date and time in one timezone. Use it when the user asks what time or date it is, here or in another place. Without a timezone it answers in UTC.",
			inputSchema: z.object({
				timezone: z
					.string()
					.trim()
					.min(1)
					.max(64)
					.optional()
					.describe("An IANA timezone name, for example 'Asia/Karachi'. Defaults to 'UTC'."),
			}),
			outputSchema: z.object({
				timezone: z.string(),
				localTime: z.string().describe("The date and time in that timezone, ready to read."),
				utcTime: z.string().describe("The same moment in UTC, in ISO 8601 format."),
			}),
			annotations: readOnly,
		},
		async ({ timezone = "UTC" }) => {
			const now = new Date();
			let localTime: string;
			try {
				localTime = new Intl.DateTimeFormat("en-GB", {
					dateStyle: "full",
					timeStyle: "medium",
					timeZone: timezone,
				}).format(now);
			} catch {
				// Intl throws on an unknown timezone. Saying what to send instead lets
				// the model correct itself and call the tool again.
				return {
					isError: true,
					content: [
						{
							type: "text",
							text: `Unknown timezone "${timezone}". Use an IANA name such as "Asia/Karachi" or "Europe/London".`,
						},
					],
				};
			}
			return {
				content: [{ type: "text", text: `${localTime} (${timezone})` }],
				structuredContent: { timezone, localTime, utcTime: now.toISOString() },
			};
		},
	);

	return server;
}

// Created once, when the Worker starts. That is safe because it holds only the
// factory above and no data about any request. It answers on /mcp by default.
const mcpHandler = createMcpHandler(createServer);

export default {
	fetch(request, env, ctx) {
		return mcpHandler(request, env, ctx);
	},
} satisfies ExportedHandler;
