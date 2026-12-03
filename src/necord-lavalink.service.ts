import {
	ChatInputCommandInteraction,
	Client,
	GuildMember,
	Message,
	TextChannel,
	VoiceChannel
} from 'discord.js';
import { LavalinkManager, Player } from 'lavalink-client';
import { Inject, Injectable } from '@nestjs/common';

import { LAVALINK_MANAGER } from './constants/index.js';

@Injectable()
export class NecordLavalinkService {
	public constructor(
		private readonly client: Client,
		@Inject(LAVALINK_MANAGER) private readonly lavalinkManager: LavalinkManager
	) {}

	public lavalinkUtils = this.lavalinkManager.utils;

	public extractInfoForPlayer(base: Message | ChatInputCommandInteraction) {
		const guildId = base.guildId;
		const textChannelId = base.channelId;
		let voiceChannelId: string | null = null;

		if (base instanceof Message) {
			voiceChannelId = base.member?.voice.channelId ?? null;
		} else if (base instanceof ChatInputCommandInteraction) {
			voiceChannelId = (base.member as GuildMember)?.voice.channelId ?? null;
		}

		return { guildId, voiceChannelId, textChannelId };
	}

	public async extractPlayerData(player: Player) {
		return {
			guild: await this.client.guilds.fetch(player.guildId),
			voiceChannel: (await this.client.channels.fetch(
				player.voiceChannelId!
			)) as VoiceChannel,
			textChannel: (await this.client.channels.fetch(player.textChannelId!)) as TextChannel
		};
	}
}
