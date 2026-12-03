import * as esmClient from 'lavalink-client';
import { createRequire } from 'node:module';
import { Test } from '@nestjs/testing';

import { LavalinkClassAliasProviders } from '../../src/providers/lavalink-class-aliases.provider.js';
import { LAVALINK_MANAGER, LAVALINK_NODE_MANAGER, LAVALINK_UTILS } from '../../src/index.js';

const cjsClient: typeof esmClient = createRequire(import.meta.url)('lavalink-client');

describe('LavalinkClassAliasProviders', () => {
	it.each([
		['ESM', esmClient],
		['CommonJS', cjsClient]
	])('should resolve instances by the %s classes', async (_, client) => {
		const manager = {};
		const nodeManager = {};
		const utils = {};

		const moduleRef = await Test.createTestingModule({
			providers: [
				{ provide: LAVALINK_MANAGER, useValue: manager },
				{ provide: LAVALINK_NODE_MANAGER, useValue: nodeManager },
				{ provide: LAVALINK_UTILS, useValue: utils },
				...LavalinkClassAliasProviders
			]
		}).compile();

		expect(moduleRef.get(client.LavalinkManager)).toBe(manager);
		expect(moduleRef.get(client.NodeManager)).toBe(nodeManager);
		expect(moduleRef.get(client.ManagerUtils)).toBe(utils);

		await moduleRef.close();
	});

	it('should cover two distinct copies of the classes', () => {
		expect(cjsClient.NodeManager).not.toBe(esmClient.NodeManager);
	});
});
