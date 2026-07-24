import { DiscordSDK } from '@discord/embedded-app-sdk';

export const discordSdk = new DiscordSDK(
  import.meta.env.PUBLIC_DISCORD_CLIENT_ID,
);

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

export async function setupDiscordSdk(): Promise<DiscordAuth> {
  await discordSdk.ready();

  const { code } = await discordSdk.commands.authorize({
    client_id: import.meta.env.PUBLIC_DISCORD_CLIENT_ID,
    response_type: 'code',
    state: '',
    prompt: 'none',
    scope: ['identify', 'guilds', 'guilds.members.read'],
  });

  const tokenRes = await fetch('/api/discord/json', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ code }),
  });
  const { access_token } = await tokenRes.json();

  const auth = await discordSdk.commands.authenticate({ access_token });

  if (!auth) throw new Error('Discord authentication failed');

  return {
    access_token,
    user: auth.user,
    guildId: discordSdk.guildId,
    channelId: discordSdk.channelId,
  };
}
