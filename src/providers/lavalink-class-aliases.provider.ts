import * as lavalinkClient from 'lavalink-client';
import { createRequire } from 'node:module';
import { Provider } from '@nestjs/common';

import { LAVALINK_MANAGER, LAVALINK_NODE_MANAGER, LAVALINK_UTILS } from '../constants/index.js';

type LavalinkClient = Pick<
	typeof lavalinkClient,
	'LavalinkManager' | 'NodeManager' | 'ManagerUtils'
>;

/**
 * `lavalink-client` ships separate ESM and CJS builds, so each of its classes exists twice.
 * A CommonJS application injects by the CJS copy, which this ESM package never imports itself.
 */
const loadCommonJsBuild = (): LavalinkClient => {
	try {
		return createRequire(import.meta.url)('lavalink-client');
	} catch {
		// Bundled applications have no separate CJS build to resolve.
		return lavalinkClient;
	}
};

const createAliases = (client: LavalinkClient): Provider[] => [
	{ provide: client.LavalinkManager, useExisting: LAVALINK_MANAGER },
	{ provide: client.NodeManager, useExisting: LAVALINK_NODE_MANAGER },
	{ provide: client.ManagerUtils, useExisting: LAVALINK_UTILS }
];

/** Allows injecting Lavalink instances by class type from both ESM and CommonJS applications. */
export const LavalinkClassAliasProviders: Provider[] = [
	...createAliases(lavalinkClient),
	...createAliases(loadCommonJsBuild())
];
