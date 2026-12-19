import type { INodeProperties } from 'n8n-workflow';

const showOnlyForWatchlistProfile = {
	resource: ['watchlistProfile'],
};

const operationForWatchlistProfile: INodeProperties = {
	displayName: 'Operation',
	name: 'operation',
	type: 'options',
	noDataExpression: true,
	displayOptions: { show: showOnlyForWatchlistProfile },
	options: [
		{
			name: 'Get',
			value: 'get',
			action: 'Get a watchlist profile',
			description: 'Get one tracked profile with relationship and follower metadata',
			routing: {
				request: {
					method: 'GET',
					url: '=/customer/watchlist/profiles/{{ toPathSegment($parameter.monitoredProfileId) }}',
				},
			},
		},
		{
			name: 'Get Many',
			value: 'getAll',
			action: 'Get many watchlist profiles',
			description: 'List tracked people and companies',
			routing: {
				request: { method: 'GET', url: '/customer/watchlist/profiles' },
				output: { postReceive: [{ type: 'rootProperty', properties: { property: 'data' } }] },
			},
		},
		{
			name: 'Get Recommendations',
			value: 'getRecommendations',
			action: 'Get watchlist recommendations',
			description: 'List profile recommendations',
			routing: { request: { method: 'GET', url: '/customer/watchlist/recommendations' } },
		},
		{
			name: 'Get Summary',
			value: 'getSummary',
			action: 'Get watchlist summary',
			description: 'Get tracking summary metrics',
			routing: { request: { method: 'GET', url: '/customer/watchlist/summary' } },
		},
	],
	default: 'getAll',
};

const monitoredProfileIdForWatchlistProfile: INodeProperties = {
	displayName: 'Monitored Profile ID',
	name: 'monitoredProfileId',
	type: 'string',
	required: true,
	default: '',
	description: 'The UUID of the tracked profile',
	displayOptions: {
		show: {
			resource: ['watchlistProfile'],
			operation: ['get'],
		},
	},
};

const paginationForWatchlistProfile: INodeProperties[] = [
	{
		displayName: 'Return All',
		name: 'returnAll',
		type: 'boolean',
		displayOptions: { show: { resource: ['watchlistProfile'], operation: ['getAll'] } },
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
			show: { resource: ['watchlistProfile'], operation: ['getAll'], returnAll: [false] },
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
			show: { resource: ['watchlistProfile'], operation: ['getAll'], returnAll: [true] },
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

const filtersGetAllForWatchlistProfile: INodeProperties = {
	displayName: 'Filters',
	name: 'filters',
	type: 'collection',
	placeholder: 'Add Filter',
	default: {},
	displayOptions: {
		show: {
			resource: ['watchlistProfile'],
			operation: ['getAll'],
		},
	},
	options: [
		{
			displayName: 'Entity Type',
			name: 'entityType',
			type: 'options',
			options: [
				{ name: 'Person', value: 'PERSON' },
				{ name: 'Company', value: 'COMPANY' },
			],
			default: 'PERSON',
			description: 'Only return tracked people or tracked companies',
			routing: { request: { qs: { entityType: '={{$value}}' } } },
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
			description: 'Only return tracked profiles of this type',
			routing: { request: { qs: { profileType: '={{$value}}' } } },
		},
		{
			displayName: 'Search',
			name: 'query',
			type: 'string',
			default: '',
			description: 'Search text matched against profile names',
			routing: { request: { qs: { query: '={{$value}}' } } },
		},
		{
			displayName: 'State',
			name: 'state',
			type: 'options',
			options: [
				{ name: 'Active', value: 'ACTIVE' },
				{ name: 'Paused', value: 'PAUSED' },
			],
			default: 'ACTIVE',
			description: 'Only return tracked profiles in this state',
			routing: { request: { qs: { state: '={{$value}}' } } },
		},
	],
};

export const watchlistProfileDescription: INodeProperties[] = [
	operationForWatchlistProfile,
	monitoredProfileIdForWatchlistProfile,
	...paginationForWatchlistProfile,
	filtersGetAllForWatchlistProfile,
];
