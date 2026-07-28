import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App';
import { isRunningInDiscord, setupDiscordSdk } from './discord/discordSdk';
import { isDev } from './utils/debug';
import { DISCORD_CLIENT_ID } from './config';

const rootEl = document.getElementById('root');

async function bootstrap() {
  if (!rootEl) return;
  const root = ReactDOM.createRoot(rootEl);

  let guildId: string | undefined =
    (window as any).__DEV_GUILD_ID__ ??
    new URLSearchParams(window.location.search).get('guildId') ??
    undefined;
  let userId: string | undefined =
    (window as any).__DEV_USER_ID__ ??
    new URLSearchParams(window.location.search).get('userId') ??
    undefined;

  if (isDev) console.log('MY CLIENT ID IS:', DISCORD_CLIENT_ID);
  if (isRunningInDiscord()) {
    try {
      const auth = await setupDiscordSdk();
      if (!auth.guildId) throw new Error('No guild returned from Discord');
      guildId = auth.guildId;
      userId = auth.user.id;
    } catch (error) {
      console.error('Discord SDK setup failed', error);
      root.render(
        <div style={{ color: 'white', padding: 16 }}>
          Failed to authenticate with Discord.
        </div>,
      );
      return;
    }
  }

  if (!guildId) {
    root.render(
      <div style={{ color: 'white', padding: 16 }}>
        No guildId set. In a plain browser tab, open devtools console and run:
        <code>
          window.__DEV_GUILD_ID__ = 'your-guild-id'; location.reload();
        </code>
      </div>,
    );
    return;
  }

  root.render(
    <React.StrictMode>
      <App guildId={guildId} userId={userId} />
    </React.StrictMode>,
  );
}

bootstrap();
