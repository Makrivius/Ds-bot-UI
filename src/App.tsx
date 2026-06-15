import './App.css';
import { TbLayoutDashboard, TbMusic } from 'react-icons/tb';
import type { IconType } from 'react-icons';
import Dashboard from './tabs/Dashboard';
import Icon from './IconsManager';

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

export default function App() {
  return (
    <div className="App flex min-h-dvh">
      <div className="min-w-3/12">
        <Tab icon={TbLayoutDashboard} name="Dashboard" link="/dashboard" />
        <Tab icon={TbMusic} name="Music Player" link="/panel" />
      </div>
      <div className="flex-1 pl-4">
        <Dashboard />
      </div>
    </div>
  );
}
