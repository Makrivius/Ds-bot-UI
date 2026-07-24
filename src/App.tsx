import './App.css';
import { TbLayoutDashboard, TbMusic } from 'react-icons/tb';
import type { IconType } from 'react-icons';
import Dashboard from './tabs/Dashboard';
import Icon from './IconsManager';
import MusicPlayer from './tabs/MusicPlayer';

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

export default function App({ guildId }: { guildId: string }) {
  return (
    <div className="flex h-dvh">
      {/* Sidebar — fixed width, never grows */}
      <div className="min-w-fit border-r border-gray-700 p-2 flex flex-col gap-1">
        <Tab icon={TbLayoutDashboard} name="Dashboard" link="/dashboard" />
        <Tab icon={TbMusic} name="Music Player" link="/panel" />
      </div>

      {/* Content — fills remaining space exactly */}
      <div className="flex-1">
        <MusicPlayer guildId={guildId} />
      </div>
    </div>
  );
}
