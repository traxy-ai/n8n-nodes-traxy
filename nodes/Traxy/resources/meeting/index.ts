import type { INodeProperties } from 'n8n-workflow';

const showOnlyForMeeting = {
	resource: ['meeting'],
};

const operationForMeeting: INodeProperties = {
	displayName: 'Operation',
	name: 'operation',
	type: 'options',
	noDataExpression: true,
	displayOptions: { show: showOnlyForMeeting },
	options: [
		{
			name: 'Get Many',
			value: 'getAll',
			action: 'Get many meetings',
			description: 'List attributed meetings',
			routing: {
				request: { method: 'GET', url: '/customer/meetings' },
				output: { postReceive: [{ type: 'rootProperty', properties: { property: 'data' } }] },
			},
		},
	],
	default: 'getAll',
};

const paginationForMeeting: INodeProperties[] = [
	{
		displayName: 'Return All',
		name: 'returnAll',
		type: 'boolean',
		displayOptions: { show: { resource: ['meeting'], operation: ['getAll'] } },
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
		displayOptions: { show: { resource: ['meeting'], operation: ['getAll'], returnAll: [false] } },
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
		displayOptions: { show: { resource: ['meeting'], operation: ['getAll'], returnAll: [true] } },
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

const filtersGetAllForMeeting: INodeProperties = {
	displayName: 'Filters',
	name: 'filters',
	type: 'collection',
	placeholder: 'Add Filter',
	default: {},
	displayOptions: {
		show: {
			resource: ['meeting'],
			operation: ['getAll'],
		},
	},
	options: [
		{
			displayName: 'Lead ID',
			name: 'leadId',
			type: 'string',
			default: '',
			description: 'Only return meetings attributed to this lead (UUID)',
			routing: { request: { qs: { leadId: '={{$value}}' } } },
		},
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
			description: 'Time range of meetings to return',
			routing: { request: { qs: { range: '={{$value}}' } } },
		},
		{
			displayName: 'Target Type',
			name: 'targetType',
			type: 'options',
			options: [
				{ name: 'Person', value: 'PERSON' },
				{ name: 'Company', value: 'COMPANY' },
			],
			default: 'PERSON',
			description: 'Only return meetings attributed to a person or a company',
			routing: { request: { qs: { targetType: '={{$value}}' } } },
		},
	],
};

export const meetingDescription: INodeProperties[] = [
	operationForMeeting,
	...paginationForMeeting,
	filtersGetAllForMeeting,
];
