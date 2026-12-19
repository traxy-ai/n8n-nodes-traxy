import type {
	IAuthenticateGeneric,
	ICredentialTestRequest,
	ICredentialType,
	INodeProperties,
	Icon,
} from 'n8n-workflow';

export class TraxyApi implements ICredentialType {
	name = 'traxyApi';

	// The brand is written in lowercase: traxy.
	// eslint-disable-next-line n8n-nodes-base/cred-class-field-display-name-miscased
	displayName = 'traxy API';

	icon: Icon = { light: 'file:../icons/traxy.svg', dark: 'file:../icons/traxy.dark.svg' };

	documentationUrl = 'https://docs.traxy.ai/api-reference/quickstart';

	properties: INodeProperties[] = [
		{
			displayName: 'API Key',
			name: 'apiKey',
			type: 'string',
			typeOptions: { password: true },
			default: '',
			description:
				'Workspace API key created in traxy under Integrations > API. A key reads only the workspace it was created in.',
		},
	];

	authenticate: IAuthenticateGeneric = {
		type: 'generic',
		properties: {
			headers: {
				Authorization: '=Bearer {{$credentials.apiKey}}',
			},
		},
	};

	test: ICredentialTestRequest = {
		request: {
			baseURL: 'https://api.traxy.ai/api/v1',
			url: '/customer/workspace-access',
			method: 'GET',
		},
	};
}
