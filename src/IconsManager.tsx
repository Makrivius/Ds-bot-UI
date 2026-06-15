import type { IconType } from 'react-icons';

type IconProps = {
  icon: IconType;
  size?: number;
  color?: string;
};

function Icon({
  icon: IconComponent,
  size = 18,
  color = 'text-white',
}: IconProps) {
  if (!IconComponent) {
    return null;
  }
  return <IconComponent size={size} color={color} />;
}

export default Icon;
