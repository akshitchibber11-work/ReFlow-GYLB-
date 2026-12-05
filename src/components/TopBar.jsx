import React from 'react';
import { Share2, Coffee, Cloud, HardDrive, Sparkles } from 'lucide-react';

export default function TopBar({
  boardTitle,
  setBoardTitle,
  syncStatus,
  onOpenShare,
  onOpenSupport,
}) {
  return (
    <header className="h-14 bg-white border-b-[2.5px] border-[#111111] px-4 flex items-center justify-between z-30 relative">
      {/* Left: Brand Identity */}
      <div className="flex items-center gap-3">
        <div className="bg-[#C8F560] border-2 border-[#111111] px-2.5 py-1 rounded-md shadow-[2px_2px_0px_#111111] flex items-center gap-1.5">
          <Sparkles className="w-4 h-4 text-[#111111]" />
          <span className="font-bold tracking-tight text-sm text-[#111111]">
            reflow.gylb
          </span>
        </div>

        <span className="hidden sm:inline-block text-xs font-mono-tech uppercase px-2 py-0.5 bg-[#F4F1EA] border border-[#111111] rounded">
          Get Your Life Back
        </span>
      </div>

      {/* Center: Editable Sprint / Board Title */}
      <input
        type="text"
        value={boardTitle}
        onChange={(e) => setBoardTitle(e.target.value)}
        placeholder="Today's Sprint Title..."
        className="hidden md:block text-center font-bold text-base bg-transparent border-b-2 border-transparent focus:border-[#111111] focus:outline-none px-3 py-1 w-72 text-[#111111]"
      />

      {/* Right: Sync Badge, Share Card & Support */}
      <div className="flex items-center gap-2.5">
        <div
          title={syncStatus === 'cloud' ? 'Synced to Supabase' : 'Saved Locally'}
          className="hidden sm:flex items-center gap-1.5 text-xs font-mono-tech px-2.5 py-1.5 bg-[#F4F1EA] border-2 border-[#111111] rounded-md"
        >
          {syncStatus === 'cloud' ? (
            <>
              <Cloud className="w-3.5 h-3.5 text-emerald-600" />
              <span>CLOUD</span>
            </>
          ) : (
            <>
              <HardDrive className="w-3.5 h-3.5 text-[#111111]" />
              <span>LOCAL</span>
            </>
          )}
        </div>

        <button
          onClick={onOpenShare}
          className="nb-btn bg-[#FFD43B] text-[#111111] font-bold text-xs sm:text-sm px-3 py-1.5 rounded-md flex items-center gap-1.5 cursor-pointer"
        >
          <Share2 className="w-4 h-4" />
          <span>Share Flex</span>
        </button>

        <button
          onClick={onOpenSupport}
          className="nb-btn bg-[#FF6B4A] text-[#111111] font-bold text-xs sm:text-sm px-3 py-1.5 rounded-md flex items-center gap-1.5 cursor-pointer"
        >
          <Coffee className="w-4 h-4" />
          <span className="hidden sm:inline">Support</span>
        </button>
      </div>
    </header>
  );
}