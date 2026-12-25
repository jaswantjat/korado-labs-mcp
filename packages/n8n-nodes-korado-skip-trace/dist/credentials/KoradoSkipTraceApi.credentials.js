"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.KoradoSkipTraceApi = void 0;
class KoradoSkipTraceApi {
    constructor() {
        this.name = 'koradoSkipTraceApi';
        this.displayName = 'Korado Skip Trace API';
        this.documentationUrl = 'https://apify.com/korado_labs/us-real-estate-skip-trace';
        this.properties = [
            {
                displayName: 'Apify API Token',
                name: 'apiToken',
                type: 'string',
                typeOptions: { password: true },
                default: '',
                required: true,
                description: 'Your Apify token. The run is billed to this account.',
            },
        ];
    }
}
exports.KoradoSkipTraceApi = KoradoSkipTraceApi;
