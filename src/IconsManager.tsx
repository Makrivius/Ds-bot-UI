import type { IconType } from 'react-icons';

type IconProps = {
  icon: IconType;
  size?: number;
  className?: string;
};

function Icon({
  icon: IconComponent,
  size = 18,
  className = 'text-white',
}: IconProps) {
  if (!IconComponent) {
    return null;
  }

  return <IconComponent size={size} className={className} />;
}

export default Icon;
