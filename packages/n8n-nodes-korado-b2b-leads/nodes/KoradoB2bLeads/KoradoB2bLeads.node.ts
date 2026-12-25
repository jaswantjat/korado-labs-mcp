import {
	IDataObject,
	IExecuteFunctions,
	INodeExecutionData,
	INodeType,
	INodeTypeDescription,
	NodeConnectionType,
	NodeOperationError,
} from 'n8n-workflow';

const BASE = 'https://korado-labs--b2b-people-phone-finder.apify.actor';

export class KoradoB2bLeads implements INodeType {
	description: INodeTypeDescription = {
		displayName: 'Korado B2B Leads',
		name: 'koradoB2bLeads',
		icon: 'file:korado.svg',
		group: ['transform'],
		version: 1,
		description: 'Search people or enrich LinkedIn URLs. Synchronous HTTP, at most 25 rows. A miss is not charged.',
		defaults: { name: 'Korado B2B Leads' },
		inputs: [NodeConnectionType.Main],
		outputs: [NodeConnectionType.Main],
		credentials: [{ name: 'koradoB2bApi', required: true }],
		properties: [
			{
				displayName: 'Operation',
				name: 'operation',
				type: 'options',
				default: 'search',
				options: [
					{ name: 'Search', value: 'search', description: 'POST /search' },
					{ name: 'Enrich', value: 'enrich', description: 'POST /enrich' },
				],
			},
			{
				displayName: 'Job Titles',
				name: 'jobTitles',
				type: 'string',
				default: '',
				displayOptions: { show: { operation: ['search'] } },
				description: 'Comma-separated titles. Example: Founder, Head of Sales',
			},
			{
				displayName: 'Company Domains',
				name: 'companyDomains',
				type: 'string',
				default: '',
				displayOptions: { show: { operation: ['search'] } },
				description: 'Comma-separated domains. Example: apify.com',
			},
			{
				displayName: 'Search URL',
				name: 'searchUrl',
				type: 'string',
				default: '',
				displayOptions: { show: { operation: ['search'] } },
				description: 'Optional Apollo or Sales Navigator search URL. Leave blank to use the fields above.',
			},
			{
				displayName: 'Targets',
				name: 'targets',
				type: 'string',
				default: '',
				displayOptions: { show: { operation: ['enrich'] } },
				description: "One per line. A LinkedIn profile URL, or 'First Last, company.com'. At most 25.",
			},
			{
				displayName: 'Include Work Email',
				name: 'includeWorkEmail',
				type: 'boolean',
				default: true,
			},
			{
				displayName: 'Include Mobile Phone',
				name: 'includeMobilePhone',
				type: 'boolean',
				default: false,
			},
			{
				displayName: 'Max Results',
				name: 'maxResults',
				type: 'number',
				typeOptions: { minValue: 1, maxValue: 25 },
				default: 10,
				displayOptions: { show: { operation: ['search'] } },
			},
		],
	};

	async execute(this: IExecuteFunctions): Promise<INodeExecutionData[][]> {
		const credentials = await this.getCredentials('koradoB2bApi');
		const token = String(credentials.apiToken || '');
		if (!token) {
			throw new NodeOperationError(this.getNode(), 'Add your Apify API token to the Korado B2B Leads credential.');
		}
		const operation = this.getNodeParameter('operation', 0) as string;
		const includeWorkEmail = this.getNodeParameter('includeWorkEmail', 0) as boolean;
		const includeMobilePhone = this.getNodeParameter('includeMobilePhone', 0) as boolean;
		const split = (value: string) =>
			value
				.split(/[\n,]/)
				.map((part) => part.trim())
				.filter(Boolean);

		let url = `${BASE}/search`;
		let body: Record<string, unknown>;
		if (operation === 'enrich') {
			const targets = split(this.getNodeParameter('targets', 0) as string).slice(0, 25);
			if (!targets.length) {
				throw new NodeOperationError(this.getNode(), 'Enrich needs at least one target.');
			}
			url = `${BASE}/enrich`;
			body = { targets, includeWorkEmail, includeMobilePhone };
		} else {
			const jobTitles = split(this.getNodeParameter('jobTitles', 0) as string);
			const companyDomains = split(this.getNodeParameter('companyDomains', 0) as string);
			const searchUrl = (this.getNodeParameter('searchUrl', 0) as string).trim();
			body = {
				...(jobTitles.length ? { jobTitles } : {}),
				...(companyDomains.length ? { companyDomains } : {}),
				...(searchUrl ? { searchUrl } : {}),
				includeWorkEmail,
				includeMobilePhone,
				maxResults: this.getNodeParameter('maxResults', 0) as number,
			};
		}
		const response = await this.helpers.httpRequest({
			method: 'POST',
			url,
			headers: { Authorization: `Bearer ${token}` },
			body,
			json: true,
			timeout: 170000,
		});
		const rows = Array.isArray((response as { rows?: unknown }).rows)
			? (response as { rows: IDataObject[] }).rows
			: [response as IDataObject];
		return [rows.map((json) => ({ json }))];
	}
}
