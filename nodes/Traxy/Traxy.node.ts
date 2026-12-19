import { NodeConnectionTypes, type INodeType, type INodeTypeDescription } from 'n8n-workflow';
import { leadDescription } from './resources/lead';
import { signalDescription } from './resources/signal';
import { accountDescription } from './resources/account';
import { watchlistProfileDescription } from './resources/watchlistProfile';
import { icpDescription } from './resources/icp';
import { analyticsDescription } from './resources/analytics';
import { meetingDescription } from './resources/meeting';
import { contentPostDescription } from './resources/contentPost';
import { workspaceDescription } from './resources/workspace';

export class Traxy implements INodeType {
	description: INodeTypeDescription = {
		displayName: 'traxy',
		name: 'traxy',
		icon: { light: 'file:../../icons/traxy.svg', dark: 'file:../../icons/traxy.dark.svg' },
		group: ['transform'],
		version: 1,
		subtitle: '={{$parameter["operation"] + ": " + $parameter["resource"]}}',
		description: 'Read leads, signals, accounts, analytics, and tracking data from the traxy API',
		defaults: {
			name: 'traxy',
		},
		usableAsTool: true,
		inputs: [NodeConnectionTypes.Main],
		outputs: [NodeConnectionTypes.Main],
		credentials: [
			{
				name: 'traxyApi',
				required: true,
			},
		],
		requestDefaults: {
			baseURL: 'https://api.traxy.ai/api/v1',
			headers: {
				Accept: 'application/json',
			},
		},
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
						name: 'Analytics',
						value: 'analytics',
					},
					{
						name: 'Content Post',
						value: 'contentPost',
					},
					{
						name: 'ICP',
						value: 'icp',
					},
					{
						name: 'Lead',
						value: 'lead',
					},
					{
						name: 'Meeting',
						value: 'meeting',
					},
					{
						name: 'Signal',
						value: 'signal',
					},
					{
						name: 'Watchlist Profile',
						value: 'watchlistProfile',
					},
					{
						name: 'Workspace',
						value: 'workspace',
					},
				],
				default: 'lead',
			},
			...leadDescription,
			...signalDescription,
			...accountDescription,
			...watchlistProfileDescription,
			...icpDescription,
			...analyticsDescription,
			...meetingDescription,
			...contentPostDescription,
			...workspaceDescription,
		],
	};
}
