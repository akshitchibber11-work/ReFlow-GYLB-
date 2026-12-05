import React, { useRef, useEffect } from 'react';
import { X, Download, Sparkles } from 'lucide-react';

export default function ShareModal({
  isOpen,
  onClose,
  boardTitle,
  nodes,
  focusedSeconds = 0,
  timerName = '',
}) {
  const canvasRef = useRef(null);

  const totalCount = nodes.length;
  const completedNodes = nodes.filter((n) => n.completed);
  const completedCount = completedNodes.length;
  const percent =
    totalCount === 0 ? 0 : Math.round((completedCount / totalCount) * 100);

  const hasTimerActivity = focusedSeconds > 0;
  const minsFocused = Math.floor(focusedSeconds / 60);
  const secsFocused = focusedSeconds % 60;
  const formattedFocus =
    minsFocused > 0
      ? `${minsFocused}m ${secsFocused}s`
      : `${secsFocused}s`;

  useEffect(() => {
    if (!isOpen || !canvasRef.current) return;
    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');

    const W = 540;
    const H = 675;
    canvas.width = W;
    canvas.height = H;

    // Background
    ctx.fillStyle = '#FFF3B0';
    ctx.fillRect(0, 0, W, H);

    // Math Grid Lines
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
    ctx.fillRect(60, 58, 155, 34);
    ctx.strokeRect(60, 58, 155, 34);
    ctx.fillStyle = '#111111';
    ctx.font = 'bold 16px "Space Grotesk", sans-serif';
    ctx.fillText('reflow.gylb', 76, 81);

    // Date Stamp
    ctx.font = 'bold 13px "JetBrains Mono", monospace';
    ctx.fillStyle = '#555555';
    ctx.fillText(new Date().toLocaleDateString().toUpperCase(), 360, 81);

    // Sprint Title
    ctx.fillStyle = '#111111';
    ctx.font = 'bold 26px "Space Grotesk", sans-serif';
    ctx.fillText((boardTitle || "Today's Sprint").slice(0, 26), 60, 134);

    // Big Completion Stat Box
    ctx.fillStyle = '#111111';
    ctx.fillRect(64, 156, W - 120, 86);
    ctx.fillStyle = '#C8F560';
    ctx.fillRect(60, 152, W - 120, 86);
    ctx.strokeRect(60, 152, W - 120, 86);

    ctx.fillStyle = '#111111';
    ctx.font = 'bold 38px "JetBrains Mono", monospace';
    ctx.fillText(`${percent}% CLEARED`, 80, 204);

    ctx.font = 'bold 14px "Space Grotesk", sans-serif';
    ctx.fillText(`${completedCount} of ${totalCount} Nodes Done`, 82, 226);

    let listStartY = 278;

    // Optional TIME CONCENTRATED Section (Shown when user has used the timer)
    if (hasTimerActivity) {
      ctx.fillStyle = '#111111';
      ctx.fillRect(64, 256, W - 120, 62);
      ctx.fillStyle = '#FFD43B';
      ctx.fillRect(60, 252, W - 120, 62);
      ctx.strokeRect(60, 252, W - 120, 62);

      ctx.fillStyle = '#111111';
      ctx.font = 'bold 12px "JetBrains Mono", monospace';
      ctx.fillText(
        `TIME CONCENTRATED • ${(timerName || 'FOCUS SPRINT').toUpperCase().slice(0, 20)}`,
        76,
        274
      );
      ctx.font = 'bold 22px "JetBrains Mono", monospace';
      ctx.fillText(formattedFocus, 76, 302);

      listStartY = 346;
    }

    // Completed Nodes List
    ctx.font = 'bold 13px "JetBrains Mono", monospace';
    ctx.fillStyle = '#111111';
    ctx.fillText('COMPLETED BLOCKS:', 60, listStartY);

    const maxItems = hasTimerActivity ? 4 : 5;
    const previewList = (
      completedNodes.length > 0 ? completedNodes : nodes
    ).slice(0, maxItems);

    previewList.forEach((item, idx) => {
      const boxY = listStartY + 14 + idx * 48;
      ctx.fillStyle = item.completed ? '#D8F3DC' : '#F4F1EA';
      ctx.fillRect(60, boxY, W - 120, 38);
      ctx.strokeRect(60, boxY, W - 120, 38);

      ctx.fillStyle = '#111111';
      ctx.font = 'bold 14px "Space Grotesk", sans-serif';
      const prefix = item.completed ? '[✓] ' : '[ ] ';
      ctx.fillText((prefix + item.title).slice(0, 36), 74, boxY + 24);
    });

    // Footer Watermark
    ctx.fillStyle = '#111111';
    ctx.font = 'bold 13px "JetBrains Mono", monospace';
    ctx.fillText('GET YOUR LIFE BACK • REFLOW.GYLB', 60, H - 56);
  }, [
    isOpen,
    boardTitle,
    nodes,
    completedCount,
    totalCount,
    percent,
    completedNodes,
    hasTimerActivity,
    formattedFocus,
    timerName,
  ]);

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