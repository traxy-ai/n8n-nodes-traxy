import type { INodeProperties } from 'n8n-workflow';

const showOnlyForLead = {
	resource: ['lead'],
};

const operationForLead: INodeProperties = {
	displayName: 'Operation',
	name: 'operation',
	type: 'options',
	noDataExpression: true,
	displayOptions: { show: showOnlyForLead },
	options: [
		{
			name: 'Get',
			value: 'get',
			action: 'Get a lead',
			description: 'Get one API-visible lead by ID',
			routing: {
				request: { method: 'GET', url: '=/customer/leads/{{ toPathSegment($parameter.leadId) }}' },
				output: { postReceive: [{ type: 'rootProperty', properties: { property: 'data' } }] },
			},
		},
		{
			name: 'Get Counts',
			value: 'getCounts',
			action: 'Get lead counts',
			description: 'Get API-visible lead counts',
			routing: { request: { method: 'GET', url: '/customer/leads/counts' } },
		},
		{
			name: 'Get Engagements',
			value: 'getEngagements',
			action: 'Get lead engagements',
			description: 'List engagement summaries for one lead',
			routing: {
				request: {
					method: 'GET',
					url: '=/customer/leads/{{ toPathSegment($parameter.leadId) }}/engagements',
				},
				output: { postReceive: [{ type: 'rootProperty', properties: { property: 'data' } }] },
			},
		},
		{
			name: 'Get Many',
			value: 'getAll',
			action: 'Get many leads',
			description: 'List API-visible leads in the workspace',
			routing: {
				request: { method: 'GET', url: '/customer/leads' },
				output: { postReceive: [{ type: 'rootProperty', properties: { property: 'data' } }] },
			},
		},
		{
			name: 'Get Stats',
			value: 'getStats',
			action: 'Get lead stats',
			description: 'Get aggregate lead statistics',
			routing: { request: { method: 'GET', url: '/customer/leads/stats' } },
		},
	],
	default: 'getAll',
};

const leadIdForLead: INodeProperties = {
	displayName: 'Lead ID',
	name: 'leadId',
	type: 'string',
	required: true,
	default: '',
	description: 'The UUID of the lead',
	displayOptions: {
		show: {
			resource: ['lead'],
			operation: ['get', 'getEngagements'],
		},
	},
};

const paginationForLead: INodeProperties[] = [
	{
		displayName: 'Return All',
		name: 'returnAll',
		type: 'boolean',
		displayOptions: { show: { resource: ['lead'], operation: ['getAll', 'getEngagements'] } },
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
			show: { resource: ['lead'], operation: ['getAll', 'getEngagements'], returnAll: [false] },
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
			show: { resource: ['lead'], operation: ['getAll', 'getEngagements'], returnAll: [true] },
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

const filtersGetAllForLead: INodeProperties = {
	displayName: 'Filters',
	name: 'filters',
	type: 'collection',
	placeholder: 'Add Filter',
	default: {},
	displayOptions: {
		show: {
			resource: ['lead'],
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
			description: 'Only return leads found on or after this date',
			routing: { request: { qs: { dateFrom: '={{$value}}' } } },
		},
		{
			displayName: 'Date To',
			name: 'dateTo',
			type: 'dateTime',
			default: '',
			description: 'Only return leads found on or before this date',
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
			description: 'Only return leads with this disposition',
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
			description: 'Only return leads with this engagement type',
			routing: { request: { qs: { engagementType: '={{$value}}' } } },
		},
		{
			displayName: 'Maximum ICP Match Percent',
			name: 'maxIcpMatchPercent',
			type: 'number',
			default: 0,
			description: 'Only return leads with at most this ICP match percent (0 to 100)',
			routing: { request: { qs: { maxIcpMatchPercent: '={{$value}}' } } },
		},
		{
			displayName: 'Minimum ICP Match Percent',
			name: 'minIcpMatchPercent',
			type: 'number',
			default: 0,
			description: 'Only return leads with at least this ICP match percent (0 to 100)',
			routing: { request: { qs: { minIcpMatchPercent: '={{$value}}' } } },
		},
		{
			displayName: 'Monitored Profile ID',
			name: 'monitoredProfileId',
			type: 'string',
			default: '',
			description: 'Only return leads tied to this tracked profile (UUID)',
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
			description: 'Whether leads came from agent discovery, the watchlist, or both',
			routing: { request: { qs: { origin: '={{$value}}' } } },
		},
		{
			displayName: 'Owner ID',
			name: 'ownerId',
			type: 'string',
			default: '',
			description: 'Only return leads assigned to this workspace member (UUID)',
			routing: { request: { qs: { ownerId: '={{$value}}' } } },
		},
		{
			displayName: 'Post ID',
			name: 'postId',
			type: 'string',
			default: '',
			description: 'Only return leads tied to this post (UUID)',
			routing: { request: { qs: { postId: '={{$value}}' } } },
		},
		{
			displayName: 'Search',
			name: 'query',
			type: 'string',
			default: '',
			description: 'Search text matched against lead fields',
			routing: { request: { qs: { query: '={{$value}}' } } },
		},
		{
			displayName: 'Tier',
			name: 'tier',
			type: 'options',
			options: [
				{ name: 'Unqualified', value: 'UNQUALIFIED' },
				{ name: 'Nurture', value: 'NURTURE' },
				{ name: 'Qualified', value: 'QUALIFIED' },
				{ name: 'Priority', value: 'PRIORITY' },
			],
			default: 'UNQUALIFIED',
			description: 'Only return leads in this tier',
			routing: { request: { qs: { tier: '={{$value}}' } } },
		},
	],
};

const filtersGetEngagementsForLead: INodeProperties = {
	displayName: 'Filters',
	name: 'filters',
	type: 'collection',
	placeholder: 'Add Filter',
	default: {},
	displayOptions: {
		show: {
			resource: ['lead'],
			operation: ['getEngagements'],
		},
	},
	options: [
		{
			displayName: 'Date From',
			name: 'dateFrom',
			type: 'dateTime',
			default: '',
			description: 'Only return engagements on or after this date',
			routing: { request: { qs: { dateFrom: '={{$value}}' } } },
		},
		{
			displayName: 'Date To',
			name: 'dateTo',
			type: 'dateTime',
			default: '',
			description: 'Only return engagements on or before this date',
			routing: { request: { qs: { dateTo: '={{$value}}' } } },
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
			description: 'Only return engagements of this type',
			routing: { request: { qs: { engagementType: '={{$value}}' } } },
		},
		{
			displayName: 'Monitored Profile ID',
			name: 'monitoredProfileId',
			type: 'string',
			default: '',
			description: 'Only return engagements with this tracked profile (UUID)',
			routing: { request: { qs: { monitoredProfileId: '={{$value}}' } } },
		},
		{
			displayName: 'Post ID',
			name: 'postId',
			type: 'string',
			default: '',
			description: 'Only return engagements on this post (UUID)',
			routing: { request: { qs: { postId: '={{$value}}' } } },
		},
	],
};

export const leadDescription: INodeProperties[] = [
	operationForLead,
	leadIdForLead,
	...paginationForLead,
	filtersGetAllForLead,
	filtersGetEngagementsForLead,
];
