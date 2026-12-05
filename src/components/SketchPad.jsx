import React, { useRef, useState, useEffect, useCallback } from 'react';
import {
  Pen,
  Highlighter,
  Eraser,
  Undo2,
  Trash2,
  Download,
} from 'lucide-react';

const PEN_COLORS = [
  { id: 'ink', label: 'Ink Black', hex: '#111111' },
  { id: 'white', label: 'Chalk White', hex: '#FFFFFF' },
  { id: 'coral', label: 'Coral Red', hex: '#FF6B4A' },
  { id: 'lime', label: 'Neon Lime', hex: '#8CE99A' },
  { id: 'blue', label: 'Electric Blue', hex: '#339AF0' },
  { id: 'yellow', label: 'Highlighter Yellow', hex: '#FFD43B' },
];

export default function SketchPad({
  strokes,
  onSaveStrokes,
  isDark,
  zoom = 1,
}) {
  const canvasRef = useRef(null);
  const [tool, setTool] = useState('pen');
  const [color, setColor] = useState(isDark ? '#FFFFFF' : '#111111');
  const [brushSize, setBrushSize] = useState(4);
  const [isDrawing, setIsDrawing] = useState(false);
  const activeStrokeRef = useRef(null);

  useEffect(() => {
    if (isDark && color === '#111111') setColor('#FFFFFF');
    if (!isDark && color === '#FFFFFF') setColor('#111111');
  }, [isDark]);

  const redrawAll = useCallback(
    (extraStroke = null) => {
      const canvas = canvasRef.current;
      if (!canvas) return;
      const ctx = canvas.getContext('2d');

      ctx.clearRect(0, 0, canvas.width, canvas.height);
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';

      const list = extraStroke ? [...strokes, extraStroke] : strokes;

      list.forEach((stroke) => {
        if (!stroke.points || stroke.points.length === 0) return;
        ctx.save();
        ctx.beginPath();

        if (stroke.tool === 'eraser') {
          ctx.globalCompositeOperation = 'destination-out';
          ctx.lineWidth = stroke.size * 4;
          ctx.strokeStyle = 'rgba(0,0,0,1)';
        } else if (stroke.tool === 'highlighter') {
          ctx.globalCompositeOperation = 'source-over';
          ctx.globalAlpha = 0.35;
          ctx.lineWidth = stroke.size * 4;
          ctx.strokeStyle = stroke.color;
        } else {
          ctx.globalCompositeOperation = 'source-over';
          ctx.globalAlpha = 1;
          ctx.lineWidth = stroke.size;
          ctx.strokeStyle = stroke.color;
        }

        const pts = stroke.points;
        ctx.moveTo(pts[0].x, pts[0].y);
        if (pts.length === 1) {
          ctx.lineTo(pts[0].x + 0.1, pts[0].y + 0.1);
        } else {
          for (let i = 1; i < pts.length; i++) {
            ctx.lineTo(pts[i].x, pts[i].y);
          }
        }
        ctx.stroke();
        ctx.restore();
      });
    },
    [strokes]
  );

  // Set fixed high-res internal canvas buffer once & on window resize
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const syncDimensions = () => {
      canvas.width = 2400;
      canvas.height = 1600;
      redrawAll(activeStrokeRef.current);
    };

    syncDimensions();
    window.addEventListener('resize', syncDimensions);
    return () => window.removeEventListener('resize', syncDimensions);
  }, [redrawAll]);

  useEffect(() => {
    redrawAll();
  }, [strokes, redrawAll]);

  // Convert screen mouse/touch coordinates into unzoomed canvas buffer space
  const getCanvasPoint = (e) => {
    const canvas = canvasRef.current;
    const rect = canvas.getBoundingClientRect();
    const clientX = e.touches ? e.touches[0].clientX : e.clientX;
    const clientY = e.touches ? e.touches[0].clientY : e.clientY;
    return {
      x: (clientX - rect.left) / zoom,
      y: (clientY - rect.top) / zoom,
    };
  };

  const handlePointerDown = (e) => {
    e.stopPropagation();
    const pt = getCanvasPoint(e);
    setIsDrawing(true);
    const newStroke = {
      tool,
      color,
      size: brushSize,
      points: [pt],
    };
    activeStrokeRef.current = newStroke;
    redrawAll(newStroke);
  };

  const handlePointerMove = (e) => {
    if (!isDrawing || !activeStrokeRef.current) return;
    e.stopPropagation();
    const pt = getCanvasPoint(e);
    activeStrokeRef.current.points.push(pt);
    redrawAll(activeStrokeRef.current);
  };

  const handlePointerUp = () => {
    if (!isDrawing || !activeStrokeRef.current) return;
    setIsDrawing(false);
    const finished = activeStrokeRef.current;
    activeStrokeRef.current = null;
    onSaveStrokes([...strokes, finished]);
  };

  const handleUndo = () => {
    if (strokes.length === 0) return;
    onSaveStrokes(strokes.slice(0, -1));
  };

  const handleClear = () => {
    onSaveStrokes([]);
  };

  const handleExportSketch = () => {
    if (!canvasRef.current) return;
    const link = document.createElement('a');
    link.download = `reflow-sketch-${Date.now()}.png`;
    link.href = canvasRef.current.toDataURL('image/png');
    link.click();
  };

  return (
    <div className="relative w-full h-full overflow-hidden">
      {/* Zoomable Freehand Surface */}
      <div
        style={{
          transform: `scale(${zoom})`,
          transformOrigin: '0 0',
          width: '2400px',
          height: '1600px',
        }}
      >
        <canvas
          ref={canvasRef}
          onMouseDown={handlePointerDown}
          onMouseMove={handlePointerMove}
          onMouseUp={handlePointerUp}
          onMouseLeave={handlePointerUp}
          onTouchStart={handlePointerDown}
          onTouchMove={handlePointerMove}
          onTouchEnd={handlePointerUp}
          className="cursor-crosshair touch-none block"
        />
      </div>

      {/* Floating Left Pen & Brush Toolbar */}
      <aside
        onClick={(e) => e.stopPropagation()}
        className="absolute left-4 top-6 z-30 bg-white nb-card rounded-2xl p-2 flex flex-col items-center gap-2"
      >
        <button
          type="button"
          title="Pen"
          onClick={() => setTool('pen')}
          className={`nb-btn w-10 h-10 rounded-xl flex items-center justify-center cursor-pointer ${
            tool === 'pen' ? 'bg-[#C8F560]' : 'bg-[#F4F1EA]'
          }`}
        >
          <Pen className="w-4 h-4 stroke-[2.5]" />
        </button>

        <button
          type="button"
          title="Highlighter"
          onClick={() => setTool('highlighter')}
          className={`nb-btn w-10 h-10 rounded-xl flex items-center justify-center cursor-pointer ${
            tool === 'highlighter' ? 'bg-[#FFD43B]' : 'bg-[#F4F1EA]'
          }`}
        >
          <Highlighter className="w-4 h-4 stroke-[2.5]" />
        </button>

        <button
          type="button"
          title="Eraser"
          onClick={() => setTool('eraser')}
          className={`nb-btn w-10 h-10 rounded-xl flex items-center justify-center cursor-pointer ${
            tool === 'eraser' ? 'bg-[#FF6B4A]' : 'bg-[#F4F1EA]'
          }`}
        >
          <Eraser className="w-4 h-4 stroke-[2.5]" />
        </button>

        <div className="w-6 h-[2px] bg-[#111111]/20 my-0.5" />

        {[2, 4, 8].map((sz) => (
          <button
            key={sz}
            type="button"
            title={`Size ${sz}px`}
            onClick={() => setBrushSize(sz)}
            className={`w-8 h-8 rounded-lg border border-[#111111] flex items-center justify-center cursor-pointer ${
              brushSize === sz ? 'bg-[#111111]' : 'bg-white'
            }`}
          >
            <span
              style={{ width: sz + 3, height: sz + 3 }}
              className={`rounded-full ${
                brushSize === sz ? 'bg-[#C8F560]' : 'bg-[#111111]'
              }`}
            />
          </button>
        ))}

        <div className="w-6 h-[2px] bg-[#111111]/20 my-0.5" />

        <div className="flex flex-col gap-1.5 py-1">
          {PEN_COLORS.map((c) => (
            <button
              key={c.id}
              type="button"
              title={c.label}
              onClick={() => {
                setColor(c.hex);
                if (tool === 'eraser') setTool('pen');
              }}
              style={{ backgroundColor: c.hex }}
              className={`w-6 h-6 rounded-full border-2 border-[#111111] cursor-pointer transition-transform hover:scale-110 ${
                color === c.hex && tool !== 'eraser'
                  ? 'ring-2 ring-[#FF6B4A] scale-110'
                  : ''
              }`}
            />
          ))}
        </div>

        <div className="w-6 h-[2px] bg-[#111111]/20 my-0.5" />

        <button
          type="button"
          title="Undo Stroke"
          onClick={handleUndo}
          className="nb-btn w-10 h-10 rounded-xl bg-[#F4F1EA] flex items-center justify-center cursor-pointer"
        >
          <Undo2 className="w-4 h-4 stroke-[2.5]" />
        </button>

        <button
          type="button"
          title="Export Sketch PNG"
          onClick={handleExportSketch}
          className="nb-btn w-10 h-10 rounded-xl bg-[#D0EBFF] flex items-center justify-center cursor-pointer"
        >
          <Download className="w-4 h-4 stroke-[2.5]" />
        </button>

        <button
          type="button"
          title="Clear Page Ink"
          onClick={handleClear}
          className="nb-btn w-10 h-10 rounded-xl bg-white hover:bg-red-100 flex items-center justify-center cursor-pointer"
        >
          <Trash2 className="w-4 h-4 stroke-[2.5]" />
        </button>
      </aside>
    </div>
  );
}