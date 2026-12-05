import React, { useState } from 'react';
import { X, Coffee, Heart, Copy, Check, GraduationCap } from 'lucide-react';

export default function SupportModal({ isOpen, onClose }) {
  const [copied, setCopied] = useState(false);

  if (!isOpen) return null;

  // Replace with your real UPI ID or Razorpay.me / BuyMeACoffee link anytime
  const upiId = 'yourname@okaxis';

  const handleCopyUpi = () => {
    navigator.clipboard.writeText(upiId);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div
      onClick={onClose}
      className="fixed inset-0 bg-black/60 backdrop-blur-xs z-50 flex items-center justify-center p-4"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="nb-card bg-[#FFF3B0] rounded-2xl max-w-md w-full p-5 relative text-[#111111]"
      >
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-2">
            <div className="p-1.5 bg-[#FF6B4A] border-2 border-[#111111] rounded-lg">
              <Coffee className="w-4 h-4 text-[#111111]" />
            </div>
            <h2 className="font-bold text-lg">Fuel reflow.gylb</h2>
          </div>
          <button
            onClick={onClose}
            className="nb-btn p-1.5 rounded-lg bg-white cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Good Cause / Mission Box */}
        <div className="bg-white border-2 border-[#111111] rounded-xl p-3.5 shadow-[3px_3px_0px_#111111] mb-4">
          <div className="flex items-center gap-1.5 text-xs font-mono-tech font-bold uppercase text-emerald-700 mb-1">
            <GraduationCap className="w-4 h-4" />
            <span>The Student Access Pledge</span>
          </div>
          <p className="text-xs leading-relaxed text-[#111111]/85">
            <strong>reflow.gylb</strong> is built to replace endless, anxiety-inducing to-do lists with calm visual momentum. The core canvas stays <strong>100% free forever</strong> for students—and <strong>10% of all creator tips</strong> go directly toward funding study resources and internet access for students in need.
          </p>
        </div>

        {/* Direct Tip / UPI Box */}
        <div className="bg-[#C8F560] border-2 border-[#111111] rounded-xl p-3.5 shadow-[3px_3px_0px_#111111]">
          <span className="text-xs font-mono-tech font-bold uppercase block mb-1">
            Tip via Google Pay / UPI
          </span>
          <div className="flex items-center justify-between bg-white border-2 border-[#111111] rounded-lg px-3 py-2">
            <code className="font-mono-tech text-sm font-bold">{upiId}</code>
            <button
              onClick={handleCopyUpi}
              className="nb-btn bg-[#FFD43B] px-2.5 py-1 rounded text-xs font-bold flex items-center gap-1 cursor-pointer"
            >
              {copied ? (
                <>
                  <Check className="w-3.5 h-3.5" />
                  <span>Copied</span>
                </>
              ) : (
                <>
                  <Copy className="w-3.5 h-3.5" />
                  <span>Copy UPI</span>
                </>
              )}
            </button>
          </div>
        </div>

        <p className="mt-4 text-center text-xs font-mono-tech flex items-center justify-center gap-1 text-[#111111]/75">
          Built with <Heart className="w-3.5 h-3.5 fill-[#FF6B4A] text-[#111111]" /> to help you get your life back.
        </p>
      </div>
    </div>
  );
}