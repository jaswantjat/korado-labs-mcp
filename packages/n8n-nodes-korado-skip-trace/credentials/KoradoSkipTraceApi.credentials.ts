import { ICredentialType, INodeProperties } from 'n8n-workflow';

export class KoradoSkipTraceApi implements ICredentialType {
	name = 'koradoSkipTraceApi';
	displayName = 'Korado Skip Trace API';
	documentationUrl = 'https://apify.com/korado_labs/us-real-estate-skip-trace';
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
