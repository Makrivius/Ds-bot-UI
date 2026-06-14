import './App.css';
import type { IconType } from 'react-icons';
import { TbDashboard, TbMusic } from 'react-icons/tb';

type IconProps = {
  icon: IconType;
  size?: number;
};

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
      className="flex gap-2 px-4 w-full items-center"
      onClick={() => alert(`Navigating to ${link}`)}
    >
      <Icon icon={icon} />
      <span>{name}</span>
    </button>
  );
}

function Icon({ icon: IconComponent, size = 18 }: IconProps) {
  if (!IconComponent) {
    return null;
  }
  return <IconComponent size={size} />;
}

export default function App() {
  return (
    <div className="App flex min-h-dvh">
      <div className="min-w-3/12">
        <Tab icon={TbDashboard} name="Dashboard" link="/dashboard" />
        <Tab icon={TbMusic} name="Panel" link="/panel" />
      </div>
      <div className="flex-1">Item2</div>
    </div>
  );
}
