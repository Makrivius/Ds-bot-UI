import { TbDots } from 'react-icons/tb';
import Icon from '../IconsManager';
import Marquee from '../components/Marquee';

export default function MusicPlayer() {
  return (
    <div className="MusicPlayer p-6 grid grid-cols-[3fr_1fr] gap-4 h-full min-w-0">
      {/* Left — player side */}
      <div className="min-w-0 flex flex-col gap-4">
        <div className="flex items-center justify-between px-4 py-3 border border-gray-700 rounded-xl min-w-0">
          <div className="text-sm font-medium truncate">#Channel</div>
          <button className="text-gray-400 shrink-0">
            <Icon icon={TbDots} />
          </button>
        </div>

        <div className="flex-1 flex flex-col gap-4 min-h-0">
          <div className="flex-1 flex items-center justify-center border border-gray-700 rounded-xl p-6 min-h-0 min-w-0">
            <Marquee text="min-w-0 is the key — by default flex items have min-width auto which means they expand to fit their content." />
          </div>
          <div className="border border-gray-700 rounded-xl px-4 py-3">
            Controls go here
          </div>
        </div>
      </div>

      {/* Right — queue side */}
      <div className="min-w-0 flex flex-col border border-gray-700 rounded-xl p-4 gap-3 overflow-hidden">
        <div className="flex justify-between items-center min-w-0">
          <h1 className="font-bold truncate">Up Next</h1>
          <span className="text-xs text-gray-400 shrink-0">12 Tracks</span>
        </div>
      </div>
    </div>
  );
}
