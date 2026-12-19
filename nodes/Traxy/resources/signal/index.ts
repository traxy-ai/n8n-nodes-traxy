import type { INodeProperties } from 'n8n-workflow';

const showOnlyForSignal = {
	resource: ['signal'],
};

const operationForSignal: INodeProperties = {
	displayName: 'Operation',
	name: 'operation',
	type: 'options',
	noDataExpression: true,
	displayOptions: { show: showOnlyForSignal },
	options: [
		{
			name: 'Get Many',
			value: 'getAll',
			action: 'Get many signals',
			description: 'List visible lead signals with lead, post, and tracked-profile context',
			routing: {
				request: { method: 'GET', url: '/customer/leads/signals' },
				output: { postReceive: [{ type: 'rootProperty', properties: { property: 'data' } }] },
			},
		},
	],
	default: 'getAll',
};

const paginationForSignal: INodeProperties[] = [
	{
		displayName: 'Return All',
		name: 'returnAll',
		type: 'boolean',
		displayOptions: { show: { resource: ['signal'], operation: ['getAll'] } },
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
		displayOptions: { show: { resource: ['signal'], operation: ['getAll'], returnAll: [false] } },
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
		displayOptions: { show: { resource: ['signal'], operation: ['getAll'], returnAll: [true] } },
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

const filtersGetAllForSignal: INodeProperties = {
	displayName: 'Filters',
	name: 'filters',
	type: 'collection',
	placeholder: 'Add Filter',
	default: {},
	displayOptions: {
		show: {
			resource: ['signal'],
			operation: ['getAll'],
		},
	},
	options: [
		{
			displayName: 'Company Names',
			name: 'companyNames',
			type: 'string',
			default: '',
			description: 'Comma-separated company names to filter by',
			routing: { request: { qs: { companyNames: '={{$value}}' } } },
		},
		{
			displayName: 'Date From',
			name: 'dateFrom',
			type: 'dateTime',
			default: '',
			description: 'Only return signals on or after this date',
			routing: { request: { qs: { dateFrom: '={{$value}}' } } },
		},
		{
			displayName: 'Date To',
			name: 'dateTo',
			type: 'dateTime',
			default: '',
			description: 'Only return signals on or before this date',
			routing: { request: { qs: { dateTo: '={{$value}}' } } },
		},
		{
			displayName: 'Disposition',
			name: 'disposition',
			type: 'options',
			options: [
				{ name: 'Active', value: 'ACTIVE' },
				{ name: 'Client', value: 'CLIENT' },
				{ name: 'Bad Lead', value: 'BAD_LEAD' },
			],
			default: 'ACTIVE',
			description: 'Only return signals for leads with this disposition',
			routing: { request: { qs: { disposition: '={{$value}}' } } },
		},
		{
			displayName: 'Engagement Type',
			name: 'engagementType',
			type: 'options',
			options: [
				{ name: 'Like', value: 'LIKE' },
				{ name: 'Comment', value: 'COMMENT' },
				{ name: 'Repost', value: 'REPOST' },
				{ name: 'Post Author', value: 'POST_AUTHOR' },
			],
			default: 'LIKE',
			description: 'Only return signals of this engagement type',
			routing: { request: { qs: { engagementType: '={{$value}}' } } },
		},
		{
			displayName: 'Lead ID',
			name: 'leadId',
			type: 'string',
			default: '',
			description: 'Only return signals for this lead (UUID)',
			routing: { request: { qs: { leadId: '={{$value}}' } } },
		},
		{
			displayName: 'Minimum ICP Match Percent',
			name: 'minIcpMatchPercent',
			type: 'number',
			default: 0,
			description: 'Only return signals for leads with at least this ICP match percent',
			routing: { request: { qs: { minIcpMatchPercent: '={{$value}}' } } },
		},
		{
			displayName: 'Monitored Profile ID',
			name: 'monitoredProfileId',
			type: 'string',
			default: '',
			description: 'Only return signals tied to this tracked profile (UUID)',
			routing: { request: { qs: { monitoredProfileId: '={{$value}}' } } },
		},
		{
			displayName: 'Origin',
			name: 'origin',
			type: 'options',
			options: [
				{ name: 'All', value: 'all' },
				{ name: 'Agent', value: 'agent' },
				{ name: 'Watchlist', value: 'watchlist' },
			],
			default: 'all',
			description: 'Whether signals came from agent discovery, the watchlist, or both',
			routing: { request: { qs: { origin: '={{$value}}' } } },
		},
		{
			displayName: 'Post ID',
			name: 'postId',
			type: 'string',
			default: '',
			description: 'Only return signals tied to this post (UUID)',
			routing: { request: { qs: { postId: '={{$value}}' } } },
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
			description: 'Only return signals from tracked profiles of this type',
			routing: { request: { qs: { profileType: '={{$value}}' } } },
		},
		{
			displayName: 'Search',
			name: 'query',
			type: 'string',
			default: '',
			description: 'Search text matched against signal fields',
			routing: { request: { qs: { query: '={{$value}}' } } },
		},
	],
};

export const signalDescription: INodeProperties[] = [
	operationForSignal,
	...paginationForSignal,
	filtersGetAllForSignal,
];
