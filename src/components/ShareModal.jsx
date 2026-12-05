import React, { useRef, useEffect } from 'react';
import { X, Download, CheckCircle2, Sparkles } from 'lucide-react';

export default function ShareModal({ isOpen, onClose, boardTitle, nodes }) {
  const canvasRef = useRef(null);

  const totalCount = nodes.length;
  const completedNodes = nodes.filter((n) => n.completed);
  const completedCount = completedNodes.length;
  const percent =
    totalCount === 0 ? 0 : Math.round((completedCount / totalCount) * 100);

  useEffect(() => {
    if (!isOpen || !canvasRef.current) return;
    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');

    // Card Dimensions (1080x1350 Instagram Portrait Ratio scaled 0.5x for preview)
    const W = 540;
    const H = 675;
    canvas.width = W;
    canvas.height = H;

    // Background
    ctx.fillStyle = '#FFF3B0';
    ctx.fillRect(0, 0, W, H);

    // Subtle Math Grid Lines
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.85)';
    ctx.lineWidth = 1.5;
    for (let x = 0; x < W; x += 27) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, H);
      ctx.stroke();
    }
    for (let y = 0; y < H; y += 27) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(W, y);
      ctx.stroke();
    }

    // Main Neo-Brutalist Card Container
    ctx.fillStyle = '#111111';
    ctx.fillRect(42, 42, W - 76, H - 76);
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(36, 36, W - 76, H - 76);
    ctx.strokeStyle = '#111111';
    ctx.lineWidth = 3;
    ctx.strokeRect(36, 36, W - 76, H - 76);

    // Header Badge
    ctx.fillStyle = '#C8F560';
    ctx.fillRect(60, 60, 155, 34);
    ctx.strokeRect(60, 60, 155, 34);
    ctx.fillStyle = '#111111';
    ctx.font = 'bold 16px "Space Grotesk", sans-serif';
    ctx.fillText('reflow.gylb', 76, 83);

    // Date Stamp
    ctx.font = 'bold 13px "JetBrains Mono", monospace';
    ctx.fillStyle = '#555555';
    ctx.fillText(new Date().toLocaleDateString().toUpperCase(), 360, 83);

    // Sprint Title
    ctx.fillStyle = '#111111';
    ctx.font = 'bold 28px "Space Grotesk", sans-serif';
    ctx.fillText((boardTitle || "Today's Sprint").slice(0, 26), 60, 142);

    // Big Completion Stat Box
    ctx.fillStyle = '#111111';
    ctx.fillRect(64, 168, W - 120, 96);
    ctx.fillStyle = '#C8F560';
    ctx.fillRect(60, 164, W - 120, 96);
    ctx.strokeRect(60, 164, W - 120, 96);

    ctx.fillStyle = '#111111';
    ctx.font = 'bold 42px "JetBrains Mono", monospace';
    ctx.fillText(`${percent}% CLEARED`, 80, 224);

    ctx.font = 'bold 15px "Space Grotesk", sans-serif';
    ctx.fillText(`${completedCount} of ${totalCount} Nodes Done`, 82, 248);

    // Top Completed Nodes List
    ctx.font = 'bold 14px "JetBrains Mono", monospace';
    ctx.fillStyle = '#111111';
    ctx.fillText('COMPLETED BLOCKS:', 60, 300);

    const previewList = (completedNodes.length > 0 ? completedNodes : nodes).slice(0, 5);
    previewList.forEach((item, idx) => {
      const boxY = 316 + idx * 52;
      ctx.fillStyle = item.completed ? '#D8F3DC' : '#F4F1EA';
      ctx.fillRect(60, boxY, W - 120, 40);
      ctx.strokeRect(60, boxY, W - 120, 40);

      ctx.fillStyle = '#111111';
      ctx.font = 'bold 15px "Space Grotesk", sans-serif';
      const prefix = item.completed ? '[✓] ' : '[ ] ';
      ctx.fillText((prefix + item.title).slice(0, 36), 74, boxY + 25);
    });

    // Footer Mission Watermark
    ctx.fillStyle = '#111111';
    ctx.font = 'bold 13px "JetBrains Mono", monospace';
    ctx.fillText('GET YOUR LIFE BACK • REFLOW.GYLB', 60, H - 58);
  }, [isOpen, boardTitle, nodes, completedCount, totalCount, percent, completedNodes]);

  if (!isOpen) return null;

  const handleDownload = () => {
    if (!canvasRef.current) return;
    const link = document.createElement('a');
    link.download = `reflow-gylb-sprint-${Date.now()}.png`;
    link.href = canvasRef.current.toDataURL('image/png');
    link.click();
  };

  return (
    <div
      onClick={onClose}
      className="fixed inset-0 bg-black/60 backdrop-blur-xs z-50 flex items-center justify-center p-4"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="nb-card bg-white rounded-2xl max-w-md w-full p-5 relative"
      >
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-2">
            <Sparkles className="w-5 h-5 text-[#111111]" />
            <h2 className="font-bold text-lg text-[#111111]">
              Share Sprint Flex
            </h2>
          </div>
          <button
            onClick={onClose}
            className="nb-btn p-1.5 rounded-lg bg-[#F4F1EA] cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <p className="text-xs text-[#111111]/75 mb-3">
          Download your neo-brutalist progress card and drop it on your Instagram Story or X.
        </p>

        <div className="border-2 border-[#111111] rounded-xl overflow-hidden bg-[#F4F1EA] flex justify-center">
          <canvas ref={canvasRef} className="w-full max-w-[300px] h-auto" />
        </div>

        <button
          onClick={handleDownload}
          className="nb-btn w-full mt-4 bg-[#C8F560] text-[#111111] font-bold py-2.5 rounded-xl flex items-center justify-center gap-2 cursor-pointer"
        >
          <Download className="w-4 h-4" />
          <span>Download PNG Card</span>
        </button>
      </div>
    </div>
  );
}