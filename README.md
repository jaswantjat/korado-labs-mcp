# korado-labs-mcp

Stdio MCP server for four Korado Labs tools. The token is yours. It is not baked into this package.

```bash
npx -y korado-labs-mcp
```

Set `APIFY_TOKEN` first. Claude Desktop, Cursor, and Smithery pass it as the `apifyToken` config, which the start command maps to `APIFY_TOKEN`.

| Tool | What it calls | How it runs |
|---|---|---|
| `search_b2b_leads` | `POST https://korado-labs--b2b-people-phone-finder.apify.actor/search` | Synchronous. At most 25 rows. |
| `enrich_b2b_contact` | `POST https://korado-labs--b2b-people-phone-finder.apify.actor/enrich` | Synchronous. At most 25 people. |
| `skip_trace_us_property_llc` | `POST https://korado-labs--us-real-estate-skip-trace.apify.actor/skip-trace` | Synchronous. One address. A parcel or a contact is charged only when it is returned. |
| `spy_competitor_ads` | `POST https://api.apify.com/v2/acts/korado_labs~meta-google-tiktok-ad-spy/run-sync-get-dataset-items` | Batch. That Actor has no standby server. The call waits up to 300 seconds. |

The n8n community nodes live in this same repo:

- `packages/n8n-nodes-korado-skip-trace` calls `POST /skip-trace` once per address.
- `packages/n8n-nodes-korado-b2b-leads` calls `POST /search` and `POST /enrich`.

## Claude Desktop

```json
{
  "mcpServers": {
    "korado-labs": {
      "command": "npx",
      "args": ["-y", "korado-labs-mcp"],
      "env": { "APIFY_TOKEN": "apify_api_..." }
    }
  }
}
```

## Publish

`smithery.yaml`, `glama.json`, and `Dockerfile` are at the repository root.

1. `npm run build`
2. `npm publish --access public` from this directory, and the same from each package under `packages/`.
3. [Smithery](https://smithery.ai/new) connects this repo and reads `smithery.yaml`.
4. [Glama](https://glama.ai/mcp/servers) takes this repo and reads `glama.json` plus the Dockerfile.
