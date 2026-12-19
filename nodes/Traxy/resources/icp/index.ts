import type { INodeProperties } from 'n8n-workflow';

const showOnlyForIcp = {
	resource: ['icp'],
};

const operationForIcp: INodeProperties = {
	displayName: 'Operation',
	name: 'operation',
	type: 'options',
	noDataExpression: true,
	displayOptions: { show: showOnlyForIcp },
	options: [
		{
			name: 'Get Active',
			value: 'get',
			action: 'Get the active ICP',
			description: 'Get the active ideal customer profile configuration',
			routing: { request: { method: 'GET', url: '/customer/icp' } },
		},
	],
	default: 'get',
};

export const icpDescription: INodeProperties[] = [operationForIcp];
