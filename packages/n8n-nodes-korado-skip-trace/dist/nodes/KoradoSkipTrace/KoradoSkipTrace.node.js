"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.KoradoSkipTrace = void 0;
const n8n_workflow_1 = require("n8n-workflow");
const URL = 'https://korado-labs--us-real-estate-skip-trace.apify.actor/skip-trace';
class KoradoSkipTrace {
    constructor() {
        this.description = {
            displayName: 'Korado Skip Trace',
            name: 'koradoSkipTrace',
            icon: 'file:korado.svg',
            group: ['transform'],
            version: 1,
            subtitle: '={{$parameter["address"]}}',
            description: 'One US address to owner, LLC principal, and phone when a source returns one. Synchronous HTTP, not a batch run.',
            defaults: { name: 'Korado Skip Trace' },
            inputs: ["main" /* NodeConnectionType.Main */],
            outputs: ["main" /* NodeConnectionType.Main */],
            credentials: [{ name: 'koradoSkipTraceApi', required: true }],
            properties: [
                {
                    displayName: 'Address',
                    name: 'address',
                    type: 'string',
                    default: '',
                    required: true,
                    placeholder: '712 S Oregon Ave, Tampa, FL 33606',
                    description: 'US street address: number street, city, ST ZIP. One address per item.',
                },
            ],
        };
    }
    async execute() {
        const items = this.getInputData();
        const credentials = await this.getCredentials('koradoSkipTraceApi');
        const token = String(credentials.apiToken || '');
        if (!token) {
            throw new n8n_workflow_1.NodeOperationError(this.getNode(), 'Add your Apify API token to the Korado Skip Trace credential.');
        }
        const out = [];
        for (let i = 0; i < items.length; i++) {
            const address = this.getNodeParameter('address', i);
            const response = await this.helpers.httpRequest({
                method: 'POST',
                url: URL,
                headers: { Authorization: `Bearer ${token}` },
                body: { address },
                json: true,
                timeout: 170000,
            });
            out.push({ json: response, pairedItem: { item: i } });
        }
        return [out];
    }
}
exports.KoradoSkipTrace = KoradoSkipTrace;
