# n8n-nodes-korado-b2b-leads

Synchronous B2B search and enrichment. It calls the standby server, not a batch run.

- Search: `POST https://korado-labs--b2b-people-phone-finder.apify.actor/search`
- Enrich: `POST https://korado-labs--b2b-people-phone-finder.apify.actor/enrich`

At most 25 rows per call. A miss is not charged. Mobile is off unless you turn it on, because a mobile costs more than a work email.

## Install

Settings, Community nodes, install `n8n-nodes-korado-b2b-leads`.

Credential: Korado B2B Leads API. Paste your Apify token.

Enrich targets are one per line: a LinkedIn profile URL, or `First Last, company.com`.
