import { DiscordSDK } from '@discord/embedded-app-sdk';
import { proxyPath } from './proxy';

export interface DiscordAuth {
  access_token: string;
  user: {
    id: string;
    username: string;
    discriminator: string;
    avatar?: string | null;
  };
  guildId: string | null;
  channelId: string | null;
}

export function isRunningInDiscord(): boolean {
  return new URLSearchParams(window.location.search).has('frame_id');
}

let discordSdkInstance: DiscordSDK | null = null;

export async function setupDiscordSdk(): Promise<DiscordAuth> {
  discordSdkInstance = new DiscordSDK(import.meta.env.PUBLIC_DISCORD_CLIENT_ID);

  await discordSdkInstance.ready();

  const { code } = await discordSdkInstance.commands.authorize({
    client_id: import.meta.env.PUBLIC_DISCORD_CLIENT_ID,
    response_type: 'code',
    state: '',
    prompt: 'none',
    scope: ['identify', 'guilds', 'guilds.members.read'],
  });

  const tokenRes = await fetch(proxyPath('/api/discord/token'), {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ code }),
  });
  const { access_token } = await tokenRes.json();

  const auth = await discordSdkInstance.commands.authenticate({ access_token });

  if (!auth) throw new Error('Discord authentication failed');

  return {
    access_token,
    user: auth.user,
    guildId: discordSdkInstance.guildId,
    channelId: discordSdkInstance.channelId,
  };
}
