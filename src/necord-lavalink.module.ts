import {
	Global,
	Inject,
	Logger,
	Module,
	OnApplicationShutdown,
	OnModuleInit
} from '@nestjs/common';
import { BotClientOptions, LavalinkManager, NodeManager } from 'lavalink-client';
import { Client } from 'discord.js';

import {
	ConfigurableModuleClass,
	LAVALINK_MODULE_OPTIONS
} from './necord-lavalink.module-definition.js';
import { NecordLavalinkModuleOptions } from './necord-lavalink-options.interface.js';
import { LAVALINK_MANAGER, LAVALINK_NODE_MANAGER } from './constants/index.js';
import { NecordLavalinkService } from './necord-lavalink.service.js';
import { LavalinkListenersModule } from './listeners/index.js';
import * as ProvidersMap from './providers/index.js';
import * as ServicesMap from './services/index.js';

const Services = Object.values(ServicesMap);
const Providers = Object.values(ProvidersMap).flat();

@Global()
@Module({
	imports: [LavalinkListenersModule],
	providers: [NecordLavalinkService, ...Services, ...Providers],
	exports: [NecordLavalinkService, ...Services, ...Providers, LAVALINK_MODULE_OPTIONS]
})
export class NecordLavalinkModule
	extends ConfigurableModuleClass
	implements OnApplicationShutdown, OnModuleInit
{
	private readonly logger = new Logger(NecordLavalinkModule.name);

	public constructor(
		private readonly client: Client,
		@Inject(LAVALINK_MANAGER) private readonly lavalinkManager: LavalinkManager,
		@Inject(LAVALINK_NODE_MANAGER) private readonly nodeManager: NodeManager,
		@Inject(LAVALINK_MODULE_OPTIONS)
		private readonly options: NecordLavalinkModuleOptions
	) {
		super();

		this.options.gracefulShutdown = {
			destroyPlayers: this.options.gracefulShutdown?.destroyPlayers ?? true,
			destroyNodes: this.options.gracefulShutdown?.destroyNodes ?? true
		};
	}

	public onModuleInit() {
		return this.client
			.once('clientReady', async () => {
				await this.lavalinkManager.init(this.getClientOptions());

				this.logger.log('Lavalink Manager Initialized');
			})
			.on('raw', data => this.lavalinkManager.sendRawData(data));
	}

	public onApplicationShutdown() {
		if (this.options.gracefulShutdown) {
			this.logger.log('Shutting down Necord Lavalink Module');

			if (
				this.options.autoResume &&
				(this.options.gracefulShutdown.destroyPlayers ||
					this.options.gracefulShutdown.destroyNodes)
			) {
				this.logger.warn(
					'Using autoResume and onApplicationShutdown with destructive shutdown options (destroyPlayers or destroyNodes) can cause issues to resume players'
				);
			}
		}

		if (this.options.gracefulShutdown?.destroyPlayers) {
			this.logger.log('Destroying all players');
			this.lavalinkManager.players.forEach(player => player.destroy('ApplicationShutdown'));
		}

		if (this.options.gracefulShutdown?.destroyNodes) {
			this.logger.log('Destroying all nodes');
			this.nodeManager.nodes.forEach(node => node.destroy('ApplicationShutdown'));
		}
	}

	private getClientOptions(): BotClientOptions {
		return (
			this.options.client ?? {
				id: this.client.user!.id,
				username: this.client.user!.username
			}
		);
	}
}
