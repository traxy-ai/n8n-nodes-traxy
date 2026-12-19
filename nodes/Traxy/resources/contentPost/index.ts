import type { INodeProperties } from 'n8n-workflow';

const showOnlyForContentPost = {
	resource: ['contentPost'],
};

const operationForContentPost: INodeProperties = {
	displayName: 'Operation',
	name: 'operation',
	type: 'options',
	noDataExpression: true,
	displayOptions: { show: showOnlyForContentPost },
	options: [
		{
			name: 'Get Many',
			value: 'getAll',
			action: 'Get many content feed posts',
			description: 'List content feed posts, including post URL and content text',
			routing: {
				request: { method: 'GET', url: '/customer/content-feed' },
				output: { postReceive: [{ type: 'rootProperty', properties: { property: 'data' } }] },
			},
		},
	],
	default: 'getAll',
};

const paginationForContentPost: INodeProperties[] = [
	{
		displayName: 'Return All',
		name: 'returnAll',
		type: 'boolean',
		displayOptions: { show: { resource: ['contentPost'], operation: ['getAll'] } },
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
		displayOptions: {
			show: { resource: ['contentPost'], operation: ['getAll'], returnAll: [false] },
		},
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
		displayOptions: {
			show: { resource: ['contentPost'], operation: ['getAll'], returnAll: [true] },
		},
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

const filtersGetAllForContentPost: INodeProperties = {
	displayName: 'Filters',
	name: 'filters',
	type: 'collection',
	placeholder: 'Add Filter',
	default: {},
	displayOptions: {
		show: {
			resource: ['contentPost'],
			operation: ['getAll'],
		},
	},
	options: [
		{
			displayName: 'Date From',
			name: 'dateFrom',
			type: 'dateTime',
			default: '',
			description: 'Only return posts published on or after this date',
			routing: { request: { qs: { dateFrom: '={{$value}}' } } },
		},
		{
			displayName: 'Date To',
			name: 'dateTo',
			type: 'dateTime',
			default: '',
			description: 'Only return posts published on or before this date',
			routing: { request: { qs: { dateTo: '={{$value}}' } } },
		},
		{
			displayName: 'Monitored Profile ID',
			name: 'monitoredProfileId',
			type: 'string',
			default: '',
			description: 'Only return posts from this tracked profile (UUID)',
			routing: { request: { qs: { monitoredProfileId: '={{$value}}' } } },
		},
		{
			displayName: 'Profile Type',
			name: 'profileType',
			type: 'options',
			options: [
				{ name: 'Competitor', value: 'COMPETITOR' },
				{ name: 'Custom', value: 'CUSTOM' },
				{ name: 'Customer', value: 'CUSTOMER' },
				{ name: 'Influencer', value: 'INFLUENCER' },
				{ name: 'Investor', value: 'INVESTOR' },
				{ name: 'Partner', value: 'PARTNER' },
				{ name: 'Target Account', value: 'TARGET_ACCOUNT' },
				{ name: 'Teammate', value: 'TEAMMATE' },
			],
			default: 'TEAMMATE',
			description: 'Only return posts from tracked profiles of this type',
			routing: { request: { qs: { profileType: '={{$value}}' } } },
		},
		{
			displayName: 'Search',
			name: 'query',
			type: 'string',
			default: '',
			description: 'Search text matched against post content',
			routing: { request: { qs: { query: '={{$value}}' } } },
		},
		{
			displayName: 'Status',
			name: 'status',
			type: 'options',
			options: [
				{ name: 'Any', value: 'any' },
				{ name: 'Qualified', value: 'qualified' },
				{ name: 'Unqualified', value: 'unqualified' },
			],
			default: 'any',
			description: 'Filter posts by whether they produced qualified leads',
			routing: { request: { qs: { status: '={{$value}}' } } },
		},
	],
};

export const contentPostDescription: INodeProperties[] = [
	operationForContentPost,
	...paginationForContentPost,
	filtersGetAllForContentPost,
];
