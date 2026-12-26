#!/usr/bin/env node
import { ADS_URL, ENRICH_URL, SEARCH_URL, SKIP_URL, bearer } from "./endpoints.js";
const token = process.env.APIFY_TOKEN || process.env.APIFY_API_TOKEN || "";
const tools = [
    {
        name: "search_b2b_leads",
        description: "Search B2B people and decision-makers by job title, seniority, country, industry, company headcount, company domain, or an Apollo / Sales Navigator search URL. Returns up to 25 rows per call. Verified work email and carrier-checked mobile are optional add-ons. A miss is not charged. Use this to find new contacts. Do not use it to enrich people you already have — use enrich_b2b_contact for that.",
        inputSchema: {
            type: "object",
            properties: {
                searchUrl: { type: "string", description: "Optional Apollo or Sales Navigator search URL. When set, filters below are ignored." },
                jobTitles: { type: "array", items: { type: "string" }, description: "Job titles to match, e.g. 'VP of Sales', 'Head of Growth'." },
                seniority: { type: "array", items: { type: "string" }, description: "Seniority bands, e.g. 'c_suite', 'vp', 'director', 'manager'." },
                countries: { type: "array", items: { type: "string" }, description: "Country names or ISO codes to restrict the search." },
                industries: { type: "array", items: { type: "string" }, description: "Industry names, e.g. 'SaaS', 'Real Estate'." },
                companyHeadcount: { type: "array", items: { type: "string" }, description: "Company size bands, e.g. '1-10', '11-50', '51-200'." },
                companyDomains: { type: "array", items: { type: "string" }, description: "Company domains to restrict to, e.g. 'acme.com'." },
                includeWorkEmail: { type: "boolean", description: "When true, also return a verified work email. Extra cost per hit." },
                includeMobilePhone: { type: "boolean", description: "When true, also return a carrier-checked mobile. Extra cost per hit." },
                maxResults: { type: "integer", minimum: 1, maximum: 25, description: "Max rows to return. Hard cap is 25. Default 25." },
            },
        },
    },
    {
        name: "enrich_b2b_contact",
        description: "Enrich people you already have with a verified work email and a carrier-checked mobile. Each target is a LinkedIn profile URL or 'First Last, company.com'. Max 25 people per call. A miss is not charged. Use this after search_b2b_leads, or on a list you already own. Do not use it to discover new people.",
        inputSchema: {
            type: "object",
            required: ["targets"],
            properties: {
                targets: { type: "array", items: { type: "string" }, minItems: 1, maxItems: 25, description: "1 to 25 targets. Each is a LinkedIn profile URL or 'First Last, company.com'." },
                includeWorkEmail: { type: "boolean", description: "Return a verified work email. Default true." },
                includeMobilePhone: { type: "boolean", description: "Return a carrier-checked mobile. Default true." },
            },
        },
    },
    {
        name: "skip_trace_us_property_llc",
        description: "Skip trace one US property address. Returns the tax-roll owner and, when the owner is an LLC, the person on the state registry if one is published. A phone is returned only when a source has one. One address per call. Charged only for a parcel or a contact that is actually returned. Do not use this for B2B people search — use search_b2b_leads or enrich_b2b_contact.",
        inputSchema: {
            type: "object",
            required: ["address"],
            properties: {
                address: { type: "string", minLength: 5, description: "Full US street address including city and state, e.g. '123 Main St, Miami, FL 33101'. One address per call." },
            },
        },
    },
    {
        name: "spy_competitor_ads",
        description: "Pull active competitor ads across Meta (Facebook/Instagram), Google, and TikTok for one or more brand names. This Actor has no standby server, so the call waits on a batch run for up to 300 seconds, unlike the other three tools which return immediately. Max 50 ads per platform. Use this for ad intelligence, not for lead enrichment.",
        inputSchema: {
            type: "object",
            required: ["brands"],
            properties: {
                brands: { type: "array", items: { type: "string" }, minItems: 1, description: "Brand or company names to spy on, e.g. ['Nike', 'Adidas']." },
                platforms: { type: "array", items: { type: "string", enum: ["meta", "google", "tiktok"] }, description: "Platforms to query. Default is all three: meta, google, tiktok." },
                maxAdsPerPlatform: { type: "integer", minimum: 1, maximum: 50, description: "Max ads to return per platform. Hard cap is 50. Default 5." },
                tiktokCountry: { type: "string", description: "ISO country code for the TikTok ad library, e.g. 'US'. Ignored for Meta and Google." },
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
            serverInfo: { name: "korado-labs-mcp", version: "0.1.3" },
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
