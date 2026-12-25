#!/usr/bin/env node
import { ADS_URL, ENRICH_URL, SEARCH_URL, SKIP_URL, bearer } from "./endpoints.js";
const token = process.env.APIFY_TOKEN || process.env.APIFY_API_TOKEN || "";
const tools = [
    {
        name: "search_b2b_leads",
        description: "Find people by title, seniority, location, industry, headcount, domain, or an Apollo or Sales Navigator URL. Verified work email and mobile are optional. At most 25 rows. A miss is not charged.",
        inputSchema: {
            type: "object",
            properties: {
                searchUrl: { type: "string" },
                jobTitles: { type: "array", items: { type: "string" } },
                seniority: { type: "array", items: { type: "string" } },
                countries: { type: "array", items: { type: "string" } },
                industries: { type: "array", items: { type: "string" } },
                companyHeadcount: { type: "array", items: { type: "string" } },
                companyDomains: { type: "array", items: { type: "string" } },
                includeWorkEmail: { type: "boolean" },
                includeMobilePhone: { type: "boolean" },
                maxResults: { type: "integer", minimum: 1, maximum: 25 },
            },
        },
    },
    {
        name: "enrich_b2b_contact",
        description: "Verified work email and carrier-checked mobile for up to 25 people. Each target is a LinkedIn profile URL or 'First Last, company.com'. A miss is not charged.",
        inputSchema: {
            type: "object",
            required: ["targets"],
            properties: {
                targets: { type: "array", items: { type: "string" }, minItems: 1, maxItems: 25 },
                includeWorkEmail: { type: "boolean" },
                includeMobilePhone: { type: "boolean" },
            },
        },
    },
    {
        name: "skip_trace_us_property_llc",
        description: "One US property address. Returns the tax-roll owner and, for an LLC, the person on the state registry when one is published. A phone is returned only when a source has one. Charged only for a parcel or a contact that is actually returned.",
        inputSchema: {
            type: "object",
            required: ["address"],
            properties: { address: { type: "string", minLength: 5 } },
        },
    },
    {
        name: "spy_competitor_ads",
        description: "Meta, Google, and TikTok ads for one or more brands. This Actor has no standby server, so the call waits on a batch run (up to 300 seconds), unlike the other three tools.",
        inputSchema: {
            type: "object",
            required: ["brands"],
            properties: {
                brands: { type: "array", items: { type: "string" }, minItems: 1 },
                platforms: { type: "array", items: { type: "string", enum: ["meta", "google", "tiktok"] } },
                maxAdsPerPlatform: { type: "integer", minimum: 1, maximum: 50 },
                tiktokCountry: { type: "string" },
            },
        },
    },
];
async function post(url, body) {
    if (!token)
        throw new Error("Set APIFY_TOKEN to your Apify API token. Nothing was called.");
    const response = await fetch(url, {
        method: "POST",
        headers: bearer(token),
        body: JSON.stringify(body),
    });
    const text = await response.text();
    if (!response.ok)
        throw new Error(`HTTP ${response.status}: ${text.slice(0, 500)}`);
    try {
        return text ? JSON.parse(text) : null;
    }
    catch {
        return text;
    }
}
function send(message) {
    const json = JSON.stringify(message);
    process.stdout.write(`Content-Length: ${Buffer.byteLength(json)}\r\n\r\n${json}`);
}
async function handle(message) {
    const id = message.id ?? null;
    const method = String(message.method || "");
    const ok = (result) => ({ jsonrpc: "2.0", id, result });
    const fail = (code, text) => ({ jsonrpc: "2.0", id, error: { code, message: text } });
    if (id === null && method !== "initialize")
        return null;
    if (method === "initialize") {
        const params = (message.params || {});
        return ok({
            protocolVersion: params.protocolVersion || "2025-06-18",
            capabilities: { tools: {} },
            serverInfo: { name: "korado-labs-mcp", version: "0.1.0" },
        });
    }
    if (method === "ping")
        return ok({});
    if (method === "tools/list")
        return ok({ tools });
    if (method === "tools/call") {
        const params = (message.params || {});
        const name = String(params.name || "");
        const args = (params.arguments || {});
        try {
            let data;
            if (name === "search_b2b_leads")
                data = await post(SEARCH_URL, args);
            else if (name === "enrich_b2b_contact")
                data = await post(ENRICH_URL, args);
            else if (name === "skip_trace_us_property_llc")
                data = await post(SKIP_URL, { address: args.address });
            else if (name === "spy_competitor_ads") {
                data = await post(ADS_URL, {
                    brands: args.brands,
                    platforms: args.platforms ?? ["meta", "google", "tiktok"],
                    maxAdsPerPlatform: args.maxAdsPerPlatform ?? 5,
                    tiktokCountry: args.tiktokCountry,
                });
            }
            else
                return fail(-32602, "Unknown tool.");
            return ok({ content: [{ type: "text", text: JSON.stringify(data) }] });
        }
        catch (error) {
            const text = error instanceof Error ? error.message : "Call failed.";
            return ok({ isError: true, content: [{ type: "text", text }] });
        }
    }
    return fail(-32601, "Method not found");
}
let buffer = Buffer.alloc(0);
process.stdin.on("data", (chunk) => {
    buffer = Buffer.concat([buffer, chunk]);
    void drain();
});
let working = false;
async function drain() {
    if (working)
        return;
    working = true;
    try {
        while (true) {
            const headerEnd = buffer.indexOf("\r\n\r\n");
            if (headerEnd === -1)
                break;
            const header = buffer.subarray(0, headerEnd).toString("utf8");
            const match = /Content-Length:\s*(\d+)/i.exec(header);
            if (!match) {
                buffer = Buffer.alloc(0);
                break;
            }
            const length = Number(match[1]);
            const start = headerEnd + 4;
            if (buffer.length < start + length)
                break;
            const raw = buffer.subarray(start, start + length).toString("utf8");
            buffer = buffer.subarray(start + length);
            const response = await handle(JSON.parse(raw));
            if (response)
                send(response);
        }
    }
    finally {
        working = false;
    }
}
