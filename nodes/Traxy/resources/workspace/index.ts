import type { INodeProperties } from 'n8n-workflow';

const showOnlyForWorkspace = {
	resource: ['workspace'],
};

const operationForWorkspace: INodeProperties = {
	displayName: 'Operation',
	name: 'operation',
	type: 'options',
	noDataExpression: true,
	displayOptions: { show: showOnlyForWorkspace },
	options: [
		{
			name: 'Get Access',
			value: 'getAccess',
			action: 'Get workspace access',
			description: 'Get workspace data access and usage for the API key',
			routing: { request: { method: 'GET', url: '/customer/workspace-access' } },
		},
		{
			name: 'Get Integration Status',
			value: 'getIntegrationStatus',
			action: 'Get integration status',
			description: 'Get safe integration status',
			routing: { request: { method: 'GET', url: '/customer/integrations' } },
		},
		{
			name: 'Get Latest Qualification Run',
			value: 'getLatestQualificationRun',
			action: 'Get the latest qualification run',
			description: 'Get the latest qualification run',
			routing: { request: { method: 'GET', url: '/customer/qualification/runs/latest' } },
		},
		{
			name: 'Get Lead Delivery State',
			value: 'getLeadDelivery',
			action: 'Get lead delivery state',
			description: 'Get delivery state for one lead',
			routing: {
				request: {
					method: 'GET',
					url: '/customer/integrations/lead-delivery-state',
					qs: { leadId: '={{$parameter.leadId}}' },
				},
			},
		},
		{
			name: 'Get Sync Status',
			value: 'getSyncStatus',
			action: 'Get sync status',
			description: 'Get synchronization status',
			routing: { request: { method: 'GET', url: '/customer/sync/status' } },
		},
	],
	default: 'getAccess',
};

const leadIdForWorkspace: INodeProperties = {
	displayName: 'Lead ID',
	name: 'leadId',
	type: 'string',
	required: true,
	default: '',
	description: 'The UUID of the lead',
	displayOptions: {
		show: {
			resource: ['workspace'],
			operation: ['getLeadDelivery'],
		},
	},
};

export const workspaceDescription: INodeProperties[] = [operationForWorkspace, leadIdForWorkspace];
