import type { ICredentialType, INodeProperties } from 'n8n-workflow';

export class SenderscopeOAuth2Api implements ICredentialType {
	name = 'senderscopeOAuth2Api';
	displayName = 'Senderscope OAuth2 API';
	documentationUrl = 'https://github.com/senderscope/n8n-nodes-senderscope#authentication';
	icon = { light: 'file:senderscope.svg', dark: 'file:senderscope.svg' } as const;
	extends = ['oAuth2Api'];
	properties: INodeProperties[] = [
		{
			displayName: 'Use Dynamic Client Registration',
			name: 'useDynamicClientRegistration',
			type: 'hidden',
			default: true,
		},
		{
			displayName: 'Server URL',
			name: 'serverUrl',
			type: 'hidden',
			default: 'https://senderscope.app/v1',
		},
		{
			displayName: 'Resource URL',
			name: 'resourceUrl',
			type: 'hidden',
			default: 'https://senderscope.app/v1',
		},
	];
}
