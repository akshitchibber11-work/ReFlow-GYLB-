import React from 'react';
import {
  Share2,
  Coffee,
  Workflow,
  PenTool,
  Plus,
  HelpCircle,
  Sparkles,
} from 'lucide-react';

export default function TopBar({
  pages,
  activePageId,
  onSelectPage,
  onAddPage,
  mode,
  setMode,
  onOpenShare,
  onOpenSupport,
  onOpenTutorial,
}) {
  return (
    <header className="h-14 bg-white border-b-[2.5px] border-[#111111] px-3 sm:px-4 flex items-center justify-between z-30 relative gap-2">
      {/* Left: Brand + Page Tabs */}
      <div className="flex items-center gap-2 overflow-x-auto no-scrollbar">
        <div className="bg-[#C8F560] border-2 border-[#111111] px-2.5 py-1 rounded-md shadow-[2px_2px_0px_#111111] flex items-center gap-1.5 shrink-0">
          <Sparkles className="w-4 h-4 text-[#111111]" />
          <span className="font-bold tracking-tight text-sm text-[#111111]">
            reflow.gylb
          </span>
        </div>

        {/* Multi-Page Switcher */}
        <div className="flex items-center gap-1 ml-1">
          {pages.map((p) => (
            <button
              key={p.id}
              type="button"
              onClick={() => onSelectPage(p.id)}
              className={`px-2.5 py-1 rounded-md text-xs font-bold border-2 border-[#111111] cursor-pointer transition-all shrink-0 ${
                p.id === activePageId
                  ? 'bg-[#111111] text-[#C8F560] shadow-[2px_2px_0px_#C8F560]'
                  : 'bg-[#F4F1EA] text-[#111111] hover:bg-[#FFF3B0]'
              }`}
            >
              {p.title}
            </button>
          ))}

          <button
            type="button"
            onClick={onAddPage}
            title="New Notebook Page"
            className="w-7 h-7 rounded-md border-2 border-[#111111] bg-white hover:bg-[#C8F560] flex items-center justify-center cursor-pointer shrink-0"
          >
            <Plus className="w-3.5 h-3.5 stroke-[2.5]" />
          </button>
        </div>
      </div>

      {/* Center: Mode Switcher (Flow Nodes vs Draw Note Page) */}
      <div className="flex items-center bg-[#F4F1EA] border-2 border-[#111111] rounded-lg p-0.5 shrink-0">
        <button
          type="button"
          onClick={() => setMode('nodes')}
          className={`px-2.5 py-1 rounded-md text-xs font-bold flex items-center gap-1.5 cursor-pointer transition-colors ${
            mode === 'nodes'
              ? 'bg-[#C8F560] border border-[#111111] text-[#111111]'
              : 'text-[#111111]/70 hover:text-[#111111]'
          }`}
        >
          <Workflow className="w-3.5 h-3.5" />
          <span>Nodes</span>
        </button>

        <button
          type="button"
          onClick={() => setMode('draw')}
          className={`px-2.5 py-1 rounded-md text-xs font-bold flex items-center gap-1.5 cursor-pointer transition-colors ${
            mode === 'draw'
              ? 'bg-[#FFD43B] border border-[#111111] text-[#111111]'
              : 'text-[#111111]/70 hover:text-[#111111]'
          }`}
        >
          <PenTool className="w-3.5 h-3.5" />
          <span>Draw Page</span>
        </button>
      </div>

      {/* Right: Tutorial, Share Flex & Support */}
      <div className="flex items-center gap-2 shrink-0">
        <button
          type="button"
          onClick={onOpenTutorial}
          title="Replay Quick Tour"
          className="nb-btn bg-[#F4F1EA] text-[#111111] p-1.5 rounded-md cursor-pointer"
        >
          <HelpCircle className="w-4 h-4" />
        </button>

        <button
          type="button"
          onClick={onOpenShare}
          className="nb-btn bg-[#FFD43B] text-[#111111] font-bold text-xs px-2.5 py-1.5 rounded-md flex items-center gap-1.5 cursor-pointer"
        >
          <Share2 className="w-3.5 h-3.5" />
          <span className="hidden sm:inline">Share Flex</span>
        </button>

        <button
          type="button"
          onClick={onOpenSupport}
          className="nb-btn bg-[#FF6B4A] text-[#111111] font-bold text-xs px-2.5 py-1.5 rounded-md flex items-center gap-1.5 cursor-pointer"
        >
          <Coffee className="w-3.5 h-3.5" />
          <span className="hidden sm:inline">Support</span>
        </button>
      </div>
    </header>
  );
}