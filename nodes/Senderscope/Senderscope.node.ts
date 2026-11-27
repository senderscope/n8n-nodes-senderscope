import type {
	IExecuteFunctions,
	INodeExecutionData,
	INodeType,
	INodeTypeDescription,
} from 'n8n-workflow';
import { NodeConnectionTypes } from 'n8n-workflow';
import { executeOperations, type Operation, type ResourceRoute } from './transport';
import operations from './operations.json';
import routes from './routes.json';

export class Senderscope implements INodeType {
	description: INodeTypeDescription = {
		displayName: 'Senderscope',
		name: 'senderscope',
		icon: {
			light: 'file:senderscope.svg',
			dark: 'file:senderscope.svg',
		},
		group: ['transform'],
		version: 1,
		subtitle: '={{$parameter["resource"] + ": " + $parameter["operation"]}}',
		description:
			'Reverse email lookup, email finder and email verifier: see who owns a work email, find work emails and check deliverability',
		defaults: {
			name: 'Senderscope',
		},
		inputs: [NodeConnectionTypes.Main],
		outputs: [NodeConnectionTypes.Main],
		usableAsTool: true,
		credentials: [
			{
				name: 'senderscopeOAuth2Api',
				required: true,
			},
		],
		properties: [
			{
				displayName: 'Resource',
				name: 'resource',
				type: 'options',
				noDataExpression: true,
				options: [
					{
						name: 'Account',
						value: 'account',
					},
					{
						name: 'Email',
						value: 'email',
					},
					{
						name: 'Lookup',
						value: 'lookup',
					},
				],
				default: 'email',
			},
			{
				displayName: 'Operation',
				name: 'operation',
				type: 'options',
				noDataExpression: true,
				options: [
					{
						name: 'Get',
						value: 'get_account',
						description: 'Read your Senderscope plan and the credits you have left',
						action: 'Get account in senderscope',
					},
				],
				default: 'get_account',
				displayOptions: {
					show: {
						resource: ['account'],
					},
				},
			},
			{
				displayName: 'Operation',
				name: 'operation',
				type: 'options',
				noDataExpression: true,
				options: [
					{
						name: 'Find by LinkedIn',
						value: 'find_email_by_linkedin',
						description:
							'Find a work email from a LinkedIn profile URL. One credit only when an email is found.',
						action: 'Find a work email by linkedin URL in senderscope',
					},
					{
						name: 'Find by Name',
						value: 'find_email',
						description:
							'Find a work email from a full name and company domain. One credit only when an email is found.',
						action: 'Find a work email by name in senderscope',
					},
					{
						name: 'Reverse Lookup',
						value: 'lookup_email',
						description:
							'See who owns a work email: name, title, company, LinkedIn and deliverability. One credit only when found.',
						action: 'Reverse lookup an email in senderscope',
					},
					{
						name: 'Verify',
						value: 'verify_email',
						description:
							'Check whether an email is deliverable, accept-all or risky, with SPF and DMARC. One credit per result.',
						action: 'Verify an email in senderscope',
					},
				],
				default: 'lookup_email',
				displayOptions: {
					show: {
						resource: ['email'],
					},
				},
			},
			{
				displayName: 'Operation',
				name: 'operation',
				type: 'options',
				noDataExpression: true,
				options: [
					{
						name: 'Get',
						value: 'get_lookup',
						description: 'Read the full saved result of a past lookup. Free.',
						action: 'Get a lookup in senderscope',
					},
					{
						name: 'Get Many',
						value: 'list_lookups',
						description: 'List your most recent lookups from any source. Free.',
						action: 'Get many lookups in senderscope',
					},
				],
				default: 'list_lookups',
				displayOptions: {
					show: {
						resource: ['lookup'],
					},
				},
			},
			{
				displayName: 'Email',
				name: 'lookup_email__email',
				type: 'string',
				default: '',
				required: true,
				placeholder: 'name@email.com',
				description: 'The work email to look up',
				displayOptions: {
					show: {
						operation: ['lookup_email'],
						resource: ['email'],
					},
				},
			},
			{
				displayName: 'Full Name',
				name: 'find_email__name',
				type: 'string',
				default: '',
				required: true,
				placeholder: 'Jane Doe',
				description: "The person's first and last name",
				displayOptions: {
					show: {
						operation: ['find_email'],
						resource: ['email'],
					},
				},
			},
			{
				displayName: 'Company Domain',
				name: 'find_email__domain',
				type: 'string',
				default: '',
				required: true,
				placeholder: 'acme.com',
				description: 'The company website or domain',
				displayOptions: {
					show: {
						operation: ['find_email'],
						resource: ['email'],
					},
				},
			},
			{
				displayName: 'LinkedIn Profile URL',
				name: 'find_email_by_linkedin__linkedin',
				type: 'string',
				default: '',
				required: true,
				placeholder: 'https://www.linkedin.com/in/jane-doe',
				description: "The person's LinkedIn profile address",
				displayOptions: {
					show: {
						operation: ['find_email_by_linkedin'],
						resource: ['email'],
					},
				},
			},
			{
				displayName: 'Email',
				name: 'verify_email__email',
				type: 'string',
				default: '',
				required: true,
				placeholder: 'name@email.com',
				description: 'The email address to check',
				displayOptions: {
					show: {
						operation: ['verify_email'],
						resource: ['email'],
					},
				},
			},
			{
				displayName: 'Lookup ID',
				name: 'get_lookup__id',
				type: 'string',
				default: '',
				required: true,
				description: 'The lookup ID from Get Many or from a lookup result',
				displayOptions: {
					show: {
						operation: ['get_lookup'],
						resource: ['lookup'],
					},
				},
			},
			{
				displayName: 'Options',
				name: 'options_list_lookups',
				type: 'collection',
				placeholder: 'Add option',
				default: {},
				displayOptions: {
					show: {
						operation: ['list_lookups'],
						resource: ['lookup'],
					},
				},
				options: [
					{
						displayName: 'Limit',
						name: 'limit',
						type: 'number',
						default: 50,
						typeOptions: {
							minValue: 1,
							maxValue: 50,
							numberPrecision: 0,
						},
						description: 'Max number of results to return',
					},
				],
			},
		],
	};

	async execute(this: IExecuteFunctions): Promise<INodeExecutionData[][]> {
		return executeOperations(
			this,
			'https://senderscope.app',
			'senderscopeOAuth2Api',
			operations as unknown as Operation[],
			routes as Record<string, ResourceRoute>,
		);
	}
}
