export const DISCORD_CLIENT_ID = import.meta.env.PUBLIC_DISCORD_CLIENT_ID;

export const DEV_GUILD_ID = import.meta.env.DEV
  ? import.meta.env.PUBLIC_DEV_GUILD_ID
  : undefined;

export const DEV_USER_ID = import.meta.env.DEV
  ? import.meta.env.PUBLIC_DEV_USER_ID
  : undefined;

export const inDiscord = new URLSearchParams(location.search).has('frame_id');

export const WS_URL = `${location.protocol === 'https:' ? 'wss' : 'ws'}://${location.host}${inDiscord ? '/.proxy' : ''}/ws`;
