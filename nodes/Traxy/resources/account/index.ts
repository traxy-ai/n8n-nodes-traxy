import type { INodeProperties } from 'n8n-workflow';

const showOnlyForAccount = {
	resource: ['account'],
};

const operationForAccount: INodeProperties = {
	displayName: 'Operation',
	name: 'operation',
	type: 'options',
	noDataExpression: true,
	displayOptions: { show: showOnlyForAccount },
	options: [
		{
			name: 'Get',
			value: 'get',
			action: 'Get an account',
			description: 'Get one company account summary with its top visible leads',
			routing: {
				request: {
					method: 'GET',
					url: '=/customer/account-reports/{{ toPathSegment($parameter.accountId) }}',
				},
			},
		},
		{
			name: 'Get Many',
			value: 'getAll',
			action: 'Get many accounts',
			description: 'List company-level account summaries derived from visible active leads',
			routing: {
				request: { method: 'GET', url: '/customer/account-reports' },
				output: { postReceive: [{ type: 'rootProperty', properties: { property: 'data' } }] },
			},
		},
	],
	default: 'getAll',
};

const accountIdForAccount: INodeProperties = {
	displayName: 'Account ID',
	name: 'accountId',
	type: 'string',
	required: true,
	default: '',
	description: 'The company UUID, or a legacy encoded company key',
	displayOptions: {
		show: {
			resource: ['account'],
			operation: ['get'],
		},
	},
};

const paginationForAccount: INodeProperties[] = [
	{
		displayName: 'Return All',
		name: 'returnAll',
		type: 'boolean',
		displayOptions: { show: { resource: ['account'], operation: ['getAll'] } },
		default: false,
		description: 'Whether to return all results or only up to a given limit',
		routing: {
			send: {
				paginate: '={{ $value }}',
			},
			operations: {
				pagination: {
					type: 'generic',
					properties: {
						continue: '={{ !!$response.body?.page?.nextCursor }}',
						request: {
							qs: {
								cursor: '={{ $response.body?.page?.nextCursor }}',
							},
						},
					},
				},
			},
		},
	},
	{
		displayName: 'Limit',
		name: 'limit',
		type: 'number',
		displayOptions: { show: { resource: ['account'], operation: ['getAll'], returnAll: [false] } },
		typeOptions: {
			minValue: 1,
		},
		default: 50,
		description: 'Max number of results to return',
		routing: {
			send: {
				type: 'query',
				property: 'limit',
				value: '={{ Math.min($value, 100) }}',
			},
			output: {
				maxResults: '={{$value}}',
			},
		},
	},
	{
		displayName: 'Limit',
		name: 'limitPerPage',
		type: 'hidden',
		displayOptions: { show: { resource: ['account'], operation: ['getAll'], returnAll: [true] } },
		default: 100,
		routing: {
			send: {
				type: 'query',
				property: 'limit',
				value: '100',
			},
		},
	},
];

const filtersGetAllForAccount: INodeProperties = {
	displayName: 'Filters',
	name: 'filters',
	type: 'collection',
	placeholder: 'Add Filter',
	default: {},
	displayOptions: {
		show: {
			resource: ['account'],
			operation: ['getAll'],
		},
	},
	options: [
		{
			displayName: 'Company Name',
			name: 'companyName',
			type: 'string',
			default: '',
			description: 'Only return the account with this company name',
			routing: { request: { qs: { companyName: '={{$value}}' } } },
		},
		{
			displayName: 'Date From',
			name: 'dateFrom',
			type: 'dateTime',
			default: '',
			description: 'Only return accounts with activity on or after this date',
			routing: { request: { qs: { dateFrom: '={{$value}}' } } },
		},
		{
			displayName: 'Date To',
			name: 'dateTo',
			type: 'dateTime',
			default: '',
			description: 'Only return accounts with activity on or before this date',
			routing: { request: { qs: { dateTo: '={{$value}}' } } },
		},
		{
			displayName: 'Minimum ICP Match Percent',
			name: 'minIcpMatchPercent',
			type: 'number',
			default: 0,
			description: 'Only return accounts with at least this average ICP match percent',
			routing: { request: { qs: { minIcpMatchPercent: '={{$value}}' } } },
		},
		{
			displayName: 'Search',
			name: 'query',
			type: 'string',
			default: '',
			description: 'Search text matched against account fields',
			routing: { request: { qs: { query: '={{$value}}' } } },
		},
	],
};

export const accountDescription: INodeProperties[] = [
	operationForAccount,
	accountIdForAccount,
	...paginationForAccount,
	filtersGetAllForAccount,
];
