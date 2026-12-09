import { isRunningInDiscord, setupDiscordSdk } from '../discord/discordSdk';

type Session = { token: string; guildId: string };

export async function load(): Promise<Session> {
  if (!isRunningInDiscord())
    return { token: 'dev', guildId: import.meta.env.DEV_DISCORD_GUILD_ID };

  const auth = await setupDiscordSdk();
  if (!auth.guildId) throw new Error('Activity must be launched in a server!');
  return { token: auth.access_token, guildId: auth.guildId };
}

let cached: Promise<Session> | null = null;
export const getSession = () => (cached ??= load());
