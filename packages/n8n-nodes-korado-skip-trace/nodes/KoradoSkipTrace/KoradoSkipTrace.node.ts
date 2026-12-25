import {
	IDataObject,
	IExecuteFunctions,
	INodeExecutionData,
	INodeType,
	INodeTypeDescription,
	NodeConnectionType,
	NodeOperationError,
} from 'n8n-workflow';

const URL = 'https://korado-labs--us-real-estate-skip-trace.apify.actor/skip-trace';

export class KoradoSkipTrace implements INodeType {
	description: INodeTypeDescription = {
		displayName: 'Korado Skip Trace',
		name: 'koradoSkipTrace',
		icon: 'file:korado.svg',
		group: ['transform'],
		version: 1,
		subtitle: '={{$parameter["address"]}}',
		description: 'One US address to owner, LLC principal, and phone when a source returns one. Synchronous HTTP, not a batch run.',
		defaults: { name: 'Korado Skip Trace' },
		inputs: [NodeConnectionType.Main],
		outputs: [NodeConnectionType.Main],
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

	async execute(this: IExecuteFunctions): Promise<INodeExecutionData[][]> {
		const items = this.getInputData();
		const credentials = await this.getCredentials('koradoSkipTraceApi');
		const token = String(credentials.apiToken || '');
		if (!token) {
			throw new NodeOperationError(this.getNode(), 'Add your Apify API token to the Korado Skip Trace credential.');
		}
		const out: INodeExecutionData[] = [];
		for (let i = 0; i < items.length; i++) {
			const address = this.getNodeParameter('address', i) as string;
			const response = await this.helpers.httpRequest({
				method: 'POST',
				url: URL,
				headers: { Authorization: `Bearer ${token}` },
				body: { address },
				json: true,
				timeout: 170000,
			});
			out.push({ json: response as IDataObject, pairedItem: { item: i } });
		}
		return [out];
	}
}
