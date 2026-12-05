import React, { useState } from 'react';
import {
  Sparkles,
  ArrowRight,
  Check,
  Workflow,
  PenTool,
  Flame,
  Share2,
} from 'lucide-react';

const STEPS = [
  {
    badge: 'STEP 01 / 04',
    title: 'Welcome to reflow.gylb',
    desc: 'Stop drowning in endless to-do lists. Map out only today’s critical blocks, connect your workflow, and visually clear your board.',
    icon: Sparkles,
    accent: '#C8F560',
  },
  {
    badge: 'STEP 02 / 04',
    title: 'Chain & Complete Task Nodes',
    desc: 'Click (+) on the left to add blocks, double-click titles to edit, drag wires between ports, and check off tasks for instant dopamine.',
    icon: Workflow,
    accent: '#FFD43B',
  },
  {
    badge: 'STEP 03 / 04',
    title: 'Switch to Sketch Notebook Pages',
    desc: 'Need to draw formulas, diagrams, or rough mind-maps? Toggle "Draw Page" in the top bar or create multiple pages in your notebook.',
    icon: PenTool,
    accent: '#D0EBFF',
  },
  {
    badge: 'STEP 04 / 04',
    title: 'Lock In & Flex Your Progress',
    desc: 'Use the built-in sprint timer on the right, customize your pastel or dark blueprint grid below, and export a PNG card when you finish.',
    icon: Share2,
    accent: '#FF6B4A',
  },
];

export default function OnboardingModal({ isOpen, onComplete }) {
  const [stepIndex, setStepIndex] = useState(0);

  if (!isOpen) return null;

  const current = STEPS[stepIndex];
  const Icon = current.icon;
  const isLast = stepIndex === STEPS.length - 1;

  const handleNext = () => {
    if (isLast) {
      setStepIndex(0);
      onComplete();
    } else {
      setStepIndex((prev) => prev + 1);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/65 backdrop-blur-xs z-50 flex items-center justify-center p-4">
      <div className="nb-card bg-white rounded-2xl max-w-md w-full p-6 text-[#111111] relative">
        {/* Top Step Pill */}
        <div className="flex items-center justify-between mb-4">
          <span
            style={{ backgroundColor: current.accent }}
            className="text-xs font-mono-tech font-bold px-2.5 py-1 border-2 border-[#111111] rounded-md"
          >
            {current.badge}
          </span>

          <button
            type="button"
            onClick={onComplete}
            className="text-xs font-mono-tech underline text-[#111111]/60 hover:text-[#111111] cursor-pointer"
          >
            Skip Tour
          </button>
        </div>

        {/* Visual Icon Box */}
        <div
          style={{ backgroundColor: current.accent }}
          className="w-14 h-14 rounded-2xl border-[2.5px] border-[#111111] shadow-[4px_4px_0px_#111111] flex items-center justify-center mb-4"
        >
          <Icon className="w-7 h-7 text-[#111111]" />
        </div>

        <h2 className="font-bold text-2xl leading-tight mb-2">
          {current.title}
        </h2>
        <p className="text-sm text-[#111111]/80 leading-relaxed mb-6">
          {current.desc}
        </p>

        {/* Step Dots + Next Button */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-1.5">
            {STEPS.map((_, idx) => (
              <span
                key={idx}
                className={`h-2.5 rounded-full border border-[#111111] transition-all ${
                  idx === stepIndex ? 'w-7 bg-[#111111]' : 'w-2.5 bg-[#F4F1EA]'
                }`}
              />
            ))}
          </div>

          <button
            type="button"
            onClick={handleNext}
            className="nb-btn bg-[#C8F560] px-4 py-2 rounded-xl font-bold text-sm flex items-center gap-1.5 cursor-pointer"
          >
            {isLast ? (
              <>
                <Check className="w-4 h-4 stroke-[2.5]" />
                <span>Start Building</span>
              </>
            ) : (
              <>
                <span>Next</span>
                <ArrowRight className="w-4 h-4 stroke-[2.5]" />
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}