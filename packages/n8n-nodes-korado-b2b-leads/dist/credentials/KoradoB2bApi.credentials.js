"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.KoradoB2bApi = void 0;
class KoradoB2bApi {
    constructor() {
        this.name = 'koradoB2bApi';
        this.displayName = 'Korado B2B Leads API';
        this.documentationUrl = 'https://apify.com/korado_labs/b2b-people-phone-finder';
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
exports.KoradoB2bApi = KoradoB2bApi;
