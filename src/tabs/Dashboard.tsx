import type { IconType } from 'react-icons';
import Icon from '../IconsManager';
import {
  TbWifi,
  TbActivity,
  TbClock,
  TbUsers,
  TbCommand,
} from 'react-icons/tb';

function StatusCard({
  icon,
  title,
  value,
  iconColor,
  badge,
  badgeColor,
}: {
  icon: IconType;
  title: string;
  value: string;
  iconColor: string;
  badge?: string;
  badgeColor?: string;
}) {
  return (
    <div className="flex-1 bg-gray-900 rounded-xl p-4 border border-gray-700">
      <div className="flex items-center justify-between mb-3">
        <Icon icon={icon} color={iconColor} size={20} />
        <div className="flex items-center gap-2">
          {badge && (
            <span
              className="text-xs px-2 py-0.5 rounded-full font-medium"
              style={{ backgroundColor: badgeColor + '22', color: badgeColor }}
            >
              {badge}
            </span>
          )}
        </div>
      </div>
      <p className="text-xs text-gray-400 tracking-wide">{title}</p>
      <p className="text-2xl font-bold text-white">{value}</p>
    </div>
  );
}

export default function Dashboard() {
  return (
    <div className="Dashboard p-6">
      <h1 className="text-2xl font-bold mb-1">System Overview</h1>
      <p className="text-xs text-gray-400 mb-6">Welcome to the Dashboard!</p>

      <div className="flex gap-4">
        <StatusCard
          icon={TbWifi}
          title="Status"
          value="Online"
          iconColor="#22c55e"
          badge="Live"
          badgeColor="#22c55e"
        />
        <StatusCard
          icon={TbActivity}
          title="Gateway Ping"
          value="42 ms"
          iconColor="#60a5fa"
          badge="2ms"
          badgeColor="#60a5fa"
        />
        <StatusCard
          icon={TbClock}
          title="Uptime"
          value="14d 6h 22m"
          iconColor="#a78bfa"
        />
        <StatusCard
          icon={TbCommand}
          title="Total Commands"
          value="1.4M"
          iconColor="#f59e0b"
        />
      </div>
    </div>
  );
}
