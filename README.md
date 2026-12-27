# Korado Labs MCP Server — B2B Leads, US Property Skip Trace & Competitor Ad Spy

[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)
[![MCP](https://img.shields.io/badge/MCP-stdio-blue)](https://modelcontextprotocol.io)
[![npm](https://img.shields.io/npm/v/korado-labs-mcp)](https://www.npmjs.com/package/korado-labs-mcp)
[![Glama](https://glama.ai/mcp/servers/jaswantjat/korado-labs-mcp/badge)](https://glama.ai/mcp/servers/jaswantjat/korado-labs-mcp)

A **Model Context Protocol (MCP) server** and **n8n community nodes** for AI agents (Claude Desktop, Cursor, Claude Code, Windsurf, and any MCP client) to run **B2B lead search**, **contact and phone enrichment**, **US real estate and LLC skip tracing**, and **Meta, Google, and TikTok competitor ad spy** via Apify.

Your `APIFY_TOKEN` stays local. It is never baked into this package.

---

## Available MCP Tools

| Tool | Use case | Endpoint / execution |
| :--- | :--- | :--- |
| `search_b2b_leads` | Search B2B contacts and decision-makers by role, company, or industry. | Synchronous `POST /search`. Max 25 rows. A miss is not charged. |
| `enrich_b2b_contact` | Enrich B2B leads with verified work email and carrier-checked mobile. | Synchronous `POST /enrich`. Max 25 people. A miss is not charged. |
| `skip_trace_us_property_llc` | Skip trace a US property address, including LLC-owned parcels, for owner contact info. | Synchronous `POST /skip-trace`. One address per call. Charged only when a parcel or contact is returned. |
| `spy_competitor_ads` | Pull active competitor ads across Meta (Facebook/Instagram), Google, and TikTok. | Batch `run-sync-get-dataset-items`. Waits up to 300 seconds. |

---

## Example prompts for AI agents

- **B2B prospecting:** "Find 15 SaaS VP of Sales contacts in Austin, TX using search_b2b_leads, then enrich their phone numbers with enrich_b2b_contact."
- **Real estate skip tracing:** "Skip trace the LLC owner for 123 Main St, Miami, FL 33101 using skip_trace_us_property_llc."
- **Ad intelligence:** "Use spy_competitor_ads to find active Meta, Google, and TikTok ads for [Competitor Name] and summarize their top hooks."

---

## Quick setup

### Prerequisites

- Node.js 18+
- An [Apify API token](https://console.apify.com/account/integrations)

### Claude Desktop

Add to `claude_desktop_config.json`:

```json
{
  "mcpServers": {
    "korado-labs": {
      "command": "npx",
      "args": ["-y", "korado-labs-mcp"],
      "env": {
        "APIFY_TOKEN": "apify_api_YOUR_TOKEN_HERE"
      }
    }
  }
}
```

### Cursor

Add the same block to `~/.cursor/mcp.json` (or `.cursor/mcp.json` in your project root).

### Claude Code

```bash
claude mcp add korado-labs -e APIFY_TOKEN=apify_api_YOUR_TOKEN_HERE -- npx -y korado-labs-mcp
```

### Docker

```bash
docker build -t korado-labs-mcp .
docker run -i --rm -e APIFY_TOKEN=apify_api_YOUR_TOKEN_HERE korado-labs-mcp
```

---

## n8n community nodes

This repository also includes standalone n8n nodes under `packages/`:

- [`n8n-nodes-korado-skip-trace`](https://www.npmjs.com/package/n8n-nodes-korado-skip-trace) — US real estate and LLC skip tracing via `POST /skip-trace`.
- [`n8n-nodes-korado-b2b-leads`](https://www.npmjs.com/package/n8n-nodes-korado-b2b-leads) — B2B lead search and contact enrichment via `POST /search` and `POST /enrich`.

---

## License

MIT © [jaswantjat](https://github.com/jaswantjat)
