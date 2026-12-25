import { ICredentialType, INodeProperties } from 'n8n-workflow';

export class KoradoB2bApi implements ICredentialType {
	name = 'koradoB2bApi';
	displayName = 'Korado B2B Leads API';
	documentationUrl = 'https://apify.com/korado_labs/b2b-people-phone-finder';
	properties: INodeProperties[] = [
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
