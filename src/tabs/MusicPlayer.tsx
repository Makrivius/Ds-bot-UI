import { TbDots } from 'react-icons/tb';
import Icon from '../IconsManager';
import Marquee from '../components/Marquee';

export default function MusicPlayer() {
  return (
    <div className="MusicPlayer p-6 flex gap-4 h-full">
      {/* Left — player side, 60% */}
      <div className="basis-4/5 flex flex-col gap-4">
        <div className="flex items-center justify-between px-4 py-3 border border-gray-700 rounded-xl">
          <div className="text-sm font-medium">#Channel</div>
          <button className="text-gray-400">
            <Icon icon={TbDots} />
          </button>
        </div>

        <div className="flex-1 flex flex-col gap-4 min-h-0">
          <div className="flex-1 flex items-center justify-center border border-gray-700 rounded-xl p-6 min-h-0">
            <Marquee text="min-w-0 is the key — by default flex items have min-width auto which means they expand to fit their content." />
          </div>
          <div className="border border-gray-700 rounded-xl px-4 py-3">
            Controls go here
          </div>
        </div>
      </div>

      {/* Right — queue side, remaining 40% */}
      <div className="basis-1/5 flex flex-col border border-gray-700 rounded-xl p-4 gap-3">
        <div className="flex justify-between items-center">
          <h1 className="font-bold">Up Next</h1>
          <span className="text-xs text-gray-400">12 Tracks</span>
        </div>
      </div>
    </div>
  );
}
