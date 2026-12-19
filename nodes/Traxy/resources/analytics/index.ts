import type { INodeProperties } from 'n8n-workflow';

const showOnlyForAnalytics = {
	resource: ['analytics'],
};

const operationForAnalytics: INodeProperties = {
	displayName: 'Operation',
	name: 'operation',
	type: 'options',
	noDataExpression: true,
	displayOptions: { show: showOnlyForAnalytics },
	options: [
		{
			name: 'Get Dashboard',
			value: 'getDashboard',
			action: 'Get the analytics dashboard',
			description: 'Get aggregate performance metrics',
			routing: { request: { method: 'GET', url: '/customer/analytics/dashboard' } },
		},
		{
			name: 'Get Many Posts',
			value: 'getPosts',
			action: 'Get many post analytics',
			description: 'List post analytics, including post URL and content text',
			routing: {
				request: { method: 'GET', url: '/customer/analytics/posts' },
				output: { postReceive: [{ type: 'rootProperty', properties: { property: 'data' } }] },
			},
		},
		{
			name: 'Get Meeting Counts',
			value: 'getMeetingCounts',
			action: 'Get meetings booked counts',
			description: 'Get meetings booked attribution counts',
			routing: { request: { method: 'GET', url: '/customer/analytics/meetings' } },
		},
		{
			name: 'Get Post Qualified Leads',
			value: 'getPostQualifiedLeads',
			action: 'Get qualified leads for a post',
			description: 'List qualified leads for one post',
			routing: {
				request: {
					method: 'GET',
					url: '=/customer/analytics/posts/{{ toPathSegment($parameter.postId) }}/qualified-leads',
				},
				output: { postReceive: [{ type: 'rootProperty', properties: { property: 'data' } }] },
			},
		},
		{
			name: 'Get Post Summary',
			value: 'getPostSummary',
			action: 'Get a post summary',
			description: 'Get one post summary, including post URL and content text',
			routing: {
				request: {
					method: 'GET',
					url: '=/customer/analytics/posts/{{ toPathSegment($parameter.postId) }}/summary',
				},
			},
		},
	],
	default: 'getDashboard',
};

const postIdForAnalytics: INodeProperties = {
	displayName: 'Post ID',
	name: 'postId',
	type: 'string',
	required: true,
	default: '',
	description: 'The UUID of the post',
	displayOptions: {
		show: {
			resource: ['analytics'],
			operation: ['getPostSummary', 'getPostQualifiedLeads'],
		},
	},
};

const paginationForAnalytics: INodeProperties[] = [
	{
		displayName: 'Return All',
		name: 'returnAll',
		type: 'boolean',
		displayOptions: {
			show: { resource: ['analytics'], operation: ['getPosts', 'getPostQualifiedLeads'] },
		},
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
			show: {
				resource: ['analytics'],
				operation: ['getPosts', 'getPostQualifiedLeads'],
				returnAll: [false],
			},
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
			show: {
				resource: ['analytics'],
				operation: ['getPosts', 'getPostQualifiedLeads'],
				returnAll: [true],
			},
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

const filtersGetDashboardForAnalytics: INodeProperties = {
	displayName: 'Options',
	name: 'options',
	type: 'collection',
	placeholder: 'Add Option',
	default: {},
	displayOptions: {
		show: {
			resource: ['analytics'],
			operation: ['getDashboard'],
		},
	},
	options: [
		{
			displayName: 'Range',
			name: 'range',
			type: 'options',
			options: [
				{ name: 'Last 7 Days', value: '7d' },
				{ name: 'Last 30 Days', value: '30d' },
				{ name: 'Last 90 Days', value: '90d' },
			],
			default: '7d',
			description: 'Time range for the dashboard',
			routing: { request: { qs: { range: '={{$value}}' } } },
		},
	],
};

const filtersGetPostsForAnalytics: INodeProperties = {
	displayName: 'Filters',
	name: 'filters',
	type: 'collection',
	placeholder: 'Add Filter',
	default: {},
	displayOptions: {
		show: {
			resource: ['analytics'],
			operation: ['getPosts'],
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

const filtersGetMeetingCountsForAnalytics: INodeProperties = {
	displayName: 'Options',
	name: 'options',
	type: 'collection',
	placeholder: 'Add Option',
	default: {},
	displayOptions: {
		show: {
			resource: ['analytics'],
			operation: ['getMeetingCounts'],
		},
	},
	options: [
		{
			displayName: 'Range',
			name: 'range',
			type: 'options',
			options: [
				{ name: 'Last 7 Days', value: '7d' },
				{ name: 'Last 30 Days', value: '30d' },
				{ name: 'Last 90 Days', value: '90d' },
				{ name: 'All Time', value: 'all' },
			],
			default: '7d',
			description: 'Time range for the counts',
			routing: { request: { qs: { range: '={{$value}}' } } },
		},
	],
};

export const analyticsDescription: INodeProperties[] = [
	operationForAnalytics,
	postIdForAnalytics,
	...paginationForAnalytics,
	filtersGetDashboardForAnalytics,
	filtersGetPostsForAnalytics,
	filtersGetMeetingCountsForAnalytics,
];
