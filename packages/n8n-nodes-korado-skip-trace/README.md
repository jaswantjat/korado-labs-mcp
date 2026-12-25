# n8n-nodes-korado-skip-trace

Synchronous US property and LLC skip trace. One item is one HTTP call to `POST https://korado-labs--us-real-estate-skip-trace.apify.actor/skip-trace`. It does not start a batch run and it does not poll a dataset.

A parcel or a contact is charged only when that field comes back. An address the geocoder cannot match is not charged.

## Install

In n8n: Settings, Community nodes, install `n8n-nodes-korado-skip-trace`.

Create a credential named Korado Skip Trace API and paste your Apify token.

The Address field accepts an expression, so a Google Sheet column maps straight onto it.

Other skip-trace nodes on npm start an Apify batch run and wait. This one returns on the same HTTP call.
