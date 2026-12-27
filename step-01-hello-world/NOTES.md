# Step 01 notes: Hello World: A Minimal Remote MCP Server on Cloudflare

Live server: https://learn-mcp-step-01.khaled-h-build.workers.dev/mcp
Route: Semester edition
Hours: in class 3 to 4 · at home 0 · total 3 to 4

## What I built and how to run it

A remote MCP server on Cloudflare Workers with two tools. `greet` takes a name and returns a greeting. `get_time` takes an optional timezone, such as `Asia/Karachi`, and returns the current time there, or in UTC if none is given. It has no sign-in, and it holds no private data.

Run these in this folder:

| Command | What it does |
| --- | --- |
| `npm install` | Installs the packages. Needed once |
| `npm run dev` | Runs the server on this computer, at `http://localhost:5173/mcp` |
| `npm run typecheck` | Checks the TypeScript for mistakes |
| `npm test` | Runs the tests, including the one that sends 20 `greet` calls at once |
| `npm run deploy` | Puts the server online. Sign in first with `npx cf auth login` |

To try the tools by hand, keep `npm run dev` running, start the MCP Inspector in a second terminal with `npx @modelcontextprotocol/inspector@2.21.0`, and connect it to `http://localhost:5173/mcp` with the `streamable-http` transport.

## My decisions

- turn off cloudflare's logs and traces to reduce server cost
- khaled-h-build is simpler (the name I chose for my `workers.dev` address)

## Practice

Practice: 1 C, 2 C, 3 C, 4 A, 5 A, 6 A, 7 D, 8 A, 9 B, 10 D, 11 A, 12 C, 13 B, 14 B, 15 D

## Reflection

- What I learned: i learned how to build mcp servers, deploy them as cloudflare worker, concept of stateless and the impact of description of a tool how claude picks a tool. MCP server hosts the applications that can be called as plugin to claude and chatgpt. The Inspector works for localhost as it connects with our code but not on cloud/chatgpt.
- What was hard, and how I got past it: Difficult part was reading code, using mcp inspector and cloud concepts. i past the hard part by reading the concepts on typescript, mcp inspector thru the ongoing sessions.
- What I will learn next on my own: I will add a 3rd tool and retest in claude and chatgpt
