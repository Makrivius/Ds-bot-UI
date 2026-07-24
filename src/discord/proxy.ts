import { isRunningInDiscord } from './discordSdk';

export function proxyPath(path: string): string {
  const normalized = path.startsWith('/') ? path : `/${path}`;
  return isRunningInDiscord() ? `/.proxy${normalized}` : normalized;
}
