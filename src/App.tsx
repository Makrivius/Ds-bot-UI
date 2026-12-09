import './App.css';
import { TbLayoutDashboard, TbMusic } from 'react-icons/tb';
import type { IconType } from 'react-icons';
import Dashboard from './tabs/Dashboard';
import Icon from './IconsManager';
import MusicPlayer from './tabs/MusicPlayer';
import { useIsCompact } from './hooks/useIsCompact';

function Tab({
  icon,
  name,
  link,
}: {
  icon: IconType;
  name: string;
  link: string;
}) {
  return (
    <button
      className="flex gap-2 p-2 w-full items-center"
      onClick={() => alert(`Navigating to ${link}`)}
    >
      <Icon icon={icon} />
      <span>{name}</span>
    </button>
  );
}

export default function App({
  guildId,
  userId,
}: {
  guildId: string;
  userId?: string;
}) {
  const [containerRef, isCompact] = useIsCompact(420);

  if (isCompact) {
    return (
      <div ref={containerRef} className="h-dvh">
        <MusicPlayer guildId={guildId} userId={userId} isCompact />
      </div>
    );
  }

  return (
    <div ref={containerRef} className="flex h-dvh">
      <div className="min-w-fit border-r border-gray-700 p-2 flex flex-col gap-1">
        <Tab icon={TbLayoutDashboard} name="Dashboard" link="/dashboard" />
        <Tab icon={TbMusic} name="Music Player" link="/panel" />
      </div>
      <div className="flex-1 min-w-0">
        <MusicPlayer guildId={guildId} userId={userId} isCompact={false} />
      </div>
    </div>
  );
}
