import React, { useState, useEffect, useRef } from 'react';
import {
  Plus,
  Link2,
  RotateCcw,
  Grid,
  Play,
  Pause,
  RefreshCw,
  Flame,
  Sparkles,
  ZoomIn,
  ZoomOut,
  AlertOctagon,
  ImagePlus,
  Trash2,
  Maximize2,
} from 'lucide-react';
import { CANVAS_THEMES } from '../data/themes';
import { playTimerAlarmSound } from '../lib/sound';
import WireLayer from './WireLayer';
import TaskNode from './TaskNode';
import SketchPad from './SketchPad';

const MAX_STICKERS = 5;

function compressImageFile(file, maxDim = 420) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = reject;
    reader.onload = (e) => {
      const img = new Image();
      img.onerror = reject;
      img.onload = () => {
        const canvas = document.createElement('canvas');
        let { width, height } = img;
        if (width > maxDim || height > maxDim) {
          if (width > height) {
            height = Math.round((height * maxDim) / width);
            width = maxDim;
          } else {
            width = Math.round((width * maxDim) / height);
            height = maxDim;
          }
        }
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        ctx.drawImage(img, 0, 0, width, height);
        resolve(canvas.toDataURL('image/webp', 0.82));
      };
      img.src = e.target.result;
    };
    reader.readAsDataURL(file);
  });
}

export default function CanvasBoard({
  mode,
  pageTitle,
  onRenamePage,
  nodes,
  edges,
  stickers = [],
  onAddSticker,
  onUpdateSticker,
  onDeleteSticker,
  strokes,
  onSaveStrokes,
  themeId,
  setThemeId,
  showGrid,
  setShowGrid,
  onAddNode,
  onUpdateNode,
  onDeleteNode,
  onToggleComplete,
  onConnectNodes,
  onDeleteEdge,
  onResetBoard,
  timerName,
  setTimerName,
  focusedSeconds,
  onAddFocusedSecond,
}) {
  const [selectedNodeId, setSelectedNodeId] = useState(null);
  const [selectedStickerId, setSelectedStickerId] = useState(null);
  const [draftWire, setDraftWire] = useState(null);
  const draftWireRef = useRef(null);
  const [draggingState, setDraggingState] = useState(null);
  const [zoom, setZoom] = useState(1);

  const canvasRef = useRef(null);
  const fileInputRef = useRef(null);

  const [timerMinutes, setTimerMinutes] = useState(25);
  const [secondsLeft, setSecondsLeft] = useState(25 * 60);
  const [isRunning, setIsRunning] = useState(false);
  const [showRedExplosion, setShowRedExplosion] = useState(false);

  const currentTheme =
    CANVAS_THEMES.find((t) => t.id === themeId) || CANVAS_THEMES[0];

  const totalCount = nodes.length;
  const completedCount = nodes.filter((n) => n.completed).length;
  const progressPercent =
    totalCount === 0 ? 0 : Math.round((completedCount / totalCount) * 100);

  // Sync ref with state so mouseup always knows the active wire
  const updateDraftWire = (val) => {
    draftWireRef.current = val;
    setDraftWire(val);
  };

  // Global release listener (runs AFTER bubble phase so TaskNode onMouseUp connects first!)
  useEffect(() => {
    const releaseAll = () => {
      setDraggingState(null);
      updateDraftWire(null);
    };
    window.addEventListener('mouseup', releaseAll);
    window.addEventListener('touchend', releaseAll);
    window.addEventListener('blur', releaseAll);
    return () => {
      window.removeEventListener('mouseup', releaseAll);
      window.removeEventListener('touchend', releaseAll);
      window.removeEventListener('blur', releaseAll);
    };
  }, []);

  const getMilestonePopupText = () => {
    if (mode === 'draw')
      return 'Sketch mode active. Draw formulas, diagrams, or mind-maps.';
    if (totalCount === 0) return 'Click (+) on the left to add your first node.';
    if (progressPercent === 0) return 'Lock in. Knock out node #1.';
    if (progressPercent < 50) return 'Momentum started. Keep chaining blocks.';
    if (progressPercent < 100) return 'Past halfway! Finish strong.';
    return 'BOARD CLEARED! You got your life back.';
  };

  useEffect(() => {
    if (!isRunning) return;
    const interval = setInterval(() => {
      onAddFocusedSecond();
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          setIsRunning(false);
          playTimerAlarmSound();
          setShowRedExplosion(true);
          setTimeout(() => {
            setShowRedExplosion(false);
          }, 3000);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(interval);
  }, [isRunning, onAddFocusedSecond]);

  const selectPresetTimer = (mins) => {
    setIsRunning(false);
    setShowRedExplosion(false);
    setTimerMinutes(mins);
    setSecondsLeft(mins * 60);
  };

  const handleZoomOut = () =>
    setZoom((z) => Math.max(0.5, Number((z - 0.1).toFixed(2))));
  const handleZoomIn = () =>
    setZoom((z) => Math.min(1.5, Number((z + 0.1).toFixed(2))));
  const handleZoomReset = () => setZoom(1);

  const formattedTime = `${String(Math.floor(secondsLeft / 60)).padStart(
    2,
    '0'
  )}:${String(secondsLeft % 60).padStart(2, '0')}`;

  const toCanvasCoords = (clientX, clientY) => {
    const rect = canvasRef.current?.getBoundingClientRect() || {
      left: 0,
      top: 0,
    };
    return {
      x: (clientX - rect.left) / zoom,
      y: (clientY - rect.top) / zoom,
    };
  };

  const handleStartNodeDrag = (e, nodeId) => {
    e.stopPropagation();
    const targetNode = nodes.find((n) => n.id === nodeId);
    if (!targetNode) return;
    setSelectedNodeId(nodeId);
    setSelectedStickerId(null);
    setDraggingState({
      type: 'node',
      id: nodeId,
      startClientX: e.clientX,
      startClientY: e.clientY,
      origX: targetNode.x,
      origY: targetNode.y,
    });
  };

  const handleStartStickerDrag = (e, stickerId) => {
    e.stopPropagation();
    const target = stickers.find((s) => s.id === stickerId);
    if (!target) return;
    const clientX = e.touches ? e.touches[0].clientX : e.clientX;
    const clientY = e.touches ? e.touches[0].clientY : e.clientY;
    setSelectedStickerId(stickerId);
    setSelectedNodeId(null);
    setDraggingState({
      type: 'sticker',
      id: stickerId,
      startClientX: clientX,
      startClientY: clientY,
      origX: target.x,
      origY: target.y,
    });
  };

  const handleStartStickerResize = (e, stickerId) => {
    e.stopPropagation();
    const target = stickers.find((s) => s.id === stickerId);
    if (!target) return;
    const clientX = e.touches ? e.touches[0].clientX : e.clientX;
    const clientY = e.touches ? e.touches[0].clientY : e.clientY;
    setSelectedStickerId(stickerId);
    setDraggingState({
      type: 'resize-sticker',
      id: stickerId,
      startClientX: clientX,
      startClientY: clientY,
      origSize: target.size || 110,
    });
  };

  const handleStickerWheel = (e, stickerId) => {
    e.stopPropagation();
    const target = stickers.find((s) => s.id === stickerId);
    if (!target) return;
    setSelectedStickerId(stickerId);
    const delta = e.deltaY < 0 ? 12 : -12;
    const nextSize = Math.min(280, Math.max(52, (target.size || 110) + delta));
    onUpdateSticker(stickerId, { size: nextSize });
  };

  const handleStartWireDrag = (e, fromNodeId) => {
    const pt = toCanvasCoords(e.clientX, e.clientY);
    setSelectedNodeId(fromNodeId);
    updateDraftWire({
      fromId: fromNodeId,
      cursorX: pt.x,
      cursorY: pt.y,
    });
  };

  const handleFinishWireDrag = (toNodeId) => {
    const active = draftWireRef.current;
    if (active && active.fromId && active.fromId !== toNodeId) {
      onConnectNodes(active.fromId, toNodeId);
    }
    updateDraftWire(null);
  };

  const handlePointerMove = (e) => {
    const clientX = e.touches ? e.touches[0].clientX : e.clientX;
    const clientY = e.touches ? e.touches[0].clientY : e.clientY;

    if (draftWireRef.current) {
      const pt = toCanvasCoords(clientX, clientY);
      updateDraftWire({
        ...draftWireRef.current,
        cursorX: pt.x,
        cursorY: pt.y,
      });
      return;
    }

    if (!draggingState) return;
    const dx = (clientX - draggingState.startClientX) / zoom;
    const dy = (clientY - draggingState.startClientY) / zoom;

    if (draggingState.type === 'node') {
      onUpdateNode(draggingState.id, {
        x: Math.max(16, draggingState.origX + dx),
        y: Math.max(16, draggingState.origY + dy),
      });
    } else if (draggingState.type === 'sticker') {
      onUpdateSticker(draggingState.id, {
        x: Math.max(16, draggingState.origX + dx),
        y: Math.max(16, draggingState.origY + dy),
      });
    } else if (draggingState.type === 'resize-sticker') {
      const nextSize = Math.min(
        280,
        Math.max(52, Math.round(draggingState.origSize + dx))
      );
      onUpdateSticker(draggingState.id, { size: nextSize });
    }
  };

  const handleImageUpload = async (e) => {
    const files = Array.from(e.target.files || []);
    if (files.length === 0) return;

    const remainingSlots = MAX_STICKERS - stickers.length;
    if (remainingSlots <= 0) {
      alert(`Maximum ${MAX_STICKERS} image stickers reached on this page.`);
      e.target.value = '';
      return;
    }

    const allowedFiles = files.slice(0, remainingSlots);
    for (let i = 0; i < allowedFiles.length; i++) {
      try {
        const compressedUrl = await compressImageFile(allowedFiles[i]);
        onAddSticker({
          id: `sticker-${Date.now()}-${i}`,
          src: compressedUrl,
          x: 240 + (stickers.length + i) * 35,
          y: 160 + (stickers.length + i) * 35,
          size: 110,
        });
      } catch {
        // Skip unreadable image
      }
    }
    e.target.value = '';
  };

  const gridClass = !showGrid
    ? ''
    : currentTheme.isDark
    ? 'grid-dark'
    : 'grid-light';

  return (
    <div
      ref={canvasRef}
      onMouseMove={handlePointerMove}
      onTouchMove={handlePointerMove}
      onMouseDown={() => {
        setSelectedNodeId(null);
        setSelectedStickerId(null);
      }}
      style={{ backgroundColor: currentTheme.bg }}
      className={`relative flex-1 w-full h-[calc(100vh-3.5rem)] overflow-hidden transition-colors duration-200 ${gridClass}`}
    >
      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        multiple
        onChange={handleImageUpload}
        className="hidden"
      />

      {/* 3-SECOND RED SCREEN EXPLOSION OVERLAY */}
      {showRedExplosion && (
        <div className="fixed inset-0 z-50 bg-red-600/95 animate-pulse flex flex-col items-center justify-center p-6 text-center select-none">
          <div className="nb-card bg-white text-[#111111] rounded-3xl px-8 py-7 max-w-lg border-[4px] border-[#111111] shadow-[10px_10px_0px_#111111]">
            <div className="w-16 h-16 mx-auto mb-4 rounded-2xl bg-red-600 border-[3px] border-[#111111] flex items-center justify-center">
              <AlertOctagon className="w-9 h-9 text-white stroke-[2.5]" />
            </div>
            <span className="text-xs font-mono-tech font-bold uppercase px-3 py-1 bg-[#FFD43B] border-2 border-[#111111] rounded-full">
              {timerName || 'Focus Sprint'} • Time Up
            </span>
            <h2 className="mt-4 font-bold text-2xl sm:text-3xl leading-snug text-[#111111]">
              Timer has completed, is your work finished?
            </h2>
          </div>
        </div>
      )}

      {/* Editable Page Title Pill at Top-Center */}
      <div
        onMouseDown={(e) => e.stopPropagation()}
        className="absolute top-4 left-1/2 -translate-x-1/2 z-30 bg-white border-2 border-[#111111] shadow-[3px_3px_0px_#111111] rounded-full px-4 py-1 flex items-center gap-2"
      >
        <span className="text-[10px] font-mono-tech font-bold uppercase bg-[#C8F560] px-1.5 py-0.5 rounded border border-[#111111]">
          {mode === 'draw' ? 'SKETCH' : 'FLOW'}
        </span>
        <input
          type="text"
          value={pageTitle}
          onChange={(e) => onRenamePage(e.target.value)}
          className="font-bold text-xs sm:text-sm bg-transparent focus:outline-none text-center w-44 sm:w-56 text-[#111111]"
        />
      </div>

      {/* MODE 1: DRAW / SKETCH NOTEBOOK PAGE */}
      {mode === 'draw' ? (
        <SketchPad
          strokes={strokes}
          onSaveStrokes={onSaveStrokes}
          isDark={currentTheme.isDark}
          zoom={zoom}
        />
      ) : (
        /* MODE 2: ZOOMABLE INTERACTIVE TASK FLOWCHART NODES + STICKERS */
        <>
          {draftWire && (
            <div className="absolute top-16 left-1/2 -translate-x-1/2 z-30 bg-[#111111] text-[#C8F560] font-mono-tech text-xs px-4 py-1.5 rounded-full border-2 border-[#C8F560] shadow-lg pointer-events-none">
              Drop onto any target node to connect wire
            </div>
          )}

          {nodes.length === 0 && (
            <div className="absolute inset-0 flex items-center justify-center pointer-events-none z-10">
              <div className="nb-card bg-white/95 rounded-2xl p-5 text-center pointer-events-auto max-w-xs">
                <p className="font-bold text-sm text-[#111111] mb-3">
                  This page has no task nodes yet.
                </p>
                <div className="flex items-center justify-center gap-2">
                  <button
                    type="button"
                    onClick={onAddNode}
                    className="nb-btn bg-[#C8F560] px-3 py-1.5 rounded-lg font-bold text-xs cursor-pointer"
                  >
                    + Add Node
                  </button>
                  <button
                    type="button"
                    onClick={onResetBoard}
                    className="nb-btn bg-[#FFD43B] px-3 py-1.5 rounded-lg font-bold text-xs cursor-pointer"
                  >
                    Load Sample
                  </button>
                </div>
              </div>
            </div>
          )}

          <div
            style={{
              transform: `scale(${zoom})`,
              transformOrigin: '0 0',
            }}
            className="w-full h-full relative"
          >
            <WireLayer
              nodes={nodes}
              edges={edges}
              isDark={currentTheme.isDark}
              onDeleteEdge={onDeleteEdge}
              draftWire={draftWire}
            />

            {/* Custom Uploaded Student Stickers */}
            {stickers.map((sticker) => {
              const isSelected = selectedStickerId === sticker.id;
              return (
                <div
                  key={sticker.id}
                  style={{
                    left: `${sticker.x}px`,
                    top: `${sticker.y}px`,
                    width: `${sticker.size || 110}px`,
                  }}
                  onMouseDown={(e) => handleStartStickerDrag(e, sticker.id)}
                  onTouchStart={(e) => handleStartStickerDrag(e, sticker.id)}
                  onWheel={(e) => handleStickerWheel(e, sticker.id)}
                  title="Drag to move • Scroll wheel (PC) or drag corner (Mobile) to resize"
                  className={`absolute select-none cursor-grab active:cursor-grabbing group rounded-xl p-1 bg-white border-2 border-[#111111] shadow-[3px_3px_0px_#111111] transition-shadow ${
                    isSelected ? 'ring-4 ring-[#FF6B4A] z-25' : 'z-15'
                  }`}
                >
                  <img
                    src={sticker.src}
                    alt="Custom Sticker"
                    draggable={false}
                    className="w-full h-auto rounded-lg block pointer-events-none"
                  />

                  <button
                    type="button"
                    onMouseDown={(e) => e.stopPropagation()}
                    onClick={(e) => {
                      e.stopPropagation();
                      onDeleteSticker(sticker.id);
                    }}
                    title="Remove sticker"
                    className={`absolute -top-2.5 -right-2.5 w-6 h-6 rounded-full bg-[#FF6B4A] border-2 border-[#111111] flex items-center justify-center text-[#111111] cursor-pointer ${
                      isSelected ? 'flex' : 'hidden group-hover:flex'
                    }`}
                  >
                    <Trash2 className="w-3 h-3 stroke-[2.5]" />
                  </button>

                  <div
                    onMouseDown={(e) => handleStartStickerResize(e, sticker.id)}
                    onTouchStart={(e) =>
                      handleStartStickerResize(e, sticker.id)
                    }
                    title="Drag to resize"
                    className={`absolute -bottom-2.5 -right-2.5 w-6 h-6 rounded-full bg-[#FFD43B] border-2 border-[#111111] flex items-center justify-center text-[#111111] cursor-nwse-resize ${
                      isSelected ? 'flex' : 'hidden group-hover:flex'
                    }`}
                  >
                    <Maximize2 className="w-3 h-3 stroke-[2.5]" />
                  </div>
                </div>
              );
            })}

            {/* Task Nodes */}
            {nodes.map((node) => (
              <TaskNode
                key={node.id}
                node={node}
                isSelected={selectedNodeId === node.id}
                isConnectingFrom={draftWire?.fromId === node.id}
                onSelect={setSelectedNodeId}
                onStartDrag={handleStartNodeDrag}
                onToggleComplete={onToggleComplete}
                onUpdateNode={onUpdateNode}
                onDeleteNode={onDeleteNode}
                onStartWireDrag={handleStartWireDrag}
                onFinishWireDrag={handleFinishWireDrag}
              />
            ))}
          </div>

          {/* LEFT FLOATING TOOLBAR */}
          <aside
            onMouseDown={(e) => e.stopPropagation()}
            className="absolute left-4 top-6 z-30 bg-white nb-card rounded-2xl p-2 flex flex-col items-center gap-2.5"
          >
            <button
              type="button"
              onClick={onAddNode}
              title="Add New Task Node"
              className="nb-btn w-10 h-10 rounded-xl bg-[#C8F560] flex items-center justify-center text-[#111111] cursor-pointer"
            >
              <Plus className="w-5 h-5 stroke-[2.5]" />
            </button>

            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              title={`Add Image Sticker (${stickers.length}/${MAX_STICKERS})`}
              className="nb-btn w-10 h-10 rounded-xl bg-[#D0EBFF] flex flex-col items-center justify-center text-[#111111] cursor-pointer relative"
            >
              <ImagePlus className="w-4 h-4 stroke-[2.5]" />
              <span className="text-[9px] font-mono-tech font-bold leading-none mt-0.5">
                {stickers.length}/{MAX_STICKERS}
              </span>
            </button>

            <div
              title="Drag from any node circle port to connect"
              className="w-10 h-10 rounded-xl border-2 border-[#111111] bg-[#FFD43B] flex items-center justify-center text-[#111111]"
            >
              <Link2 className="w-4 h-4 stroke-[2.5]" />
            </div>

            <div className="w-6 h-[2px] bg-[#111111]/20 my-0.5" />

            <button
              type="button"
              onClick={onResetBoard}
              title="Reset Sample Board"
              className="nb-btn w-10 h-10 rounded-xl bg-[#F4F1EA] flex items-center justify-center text-[#111111] cursor-pointer"
            >
              <RotateCcw className="w-4 h-4 stroke-[2.5]" />
            </button>
          </aside>
        </>
      )}

      {/* BOTTOM-LEFT CUSTOMIZATION + ZOOM CONTROLS */}
      <div
        onMouseDown={(e) => e.stopPropagation()}
        className="absolute left-4 bottom-4 z-30 flex flex-wrap items-center gap-2.5"
      >
        <div className="bg-white nb-card rounded-full px-3.5 py-2 flex items-center gap-3">
          <div className="flex items-center gap-1.5">
            {CANVAS_THEMES.map((t) => (
              <button
                key={t.id}
                type="button"
                title={t.name}
                onClick={() => setThemeId(t.id)}
                style={{ backgroundColor: t.bg }}
                className={`w-6 h-6 rounded-full border-2 border-[#111111] cursor-pointer transition-transform hover:scale-110 ${
                  themeId === t.id ? 'ring-2 ring-[#FF6B4A] scale-110' : ''
                }`}
              />
            ))}
          </div>

          <div className="w-[2px] h-5 bg-[#111111]/20" />

          <button
            type="button"
            onClick={() => setShowGrid(!showGrid)}
            className={`nb-btn px-2.5 py-1 rounded-full text-xs font-bold flex items-center gap-1.5 cursor-pointer ${
              showGrid
                ? 'bg-[#C8F560] text-[#111111]'
                : 'bg-[#F4F1EA] text-[#111111]'
            }`}
          >
            <Grid className="w-3.5 h-3.5" />
            <span>Grid {showGrid ? 'ON' : 'OFF'}</span>
          </button>
        </div>

        <div className="bg-white nb-card rounded-full px-2.5 py-1.5 flex items-center gap-1.5">
          <button
            type="button"
            onClick={handleZoomOut}
            title="Zoom Out"
            className="w-7 h-7 rounded-full border border-[#111111] bg-[#F4F1EA] hover:bg-[#FFD43B] flex items-center justify-center cursor-pointer"
          >
            <ZoomOut className="w-3.5 h-3.5" />
          </button>

          <button
            type="button"
            onClick={handleZoomReset}
            title="Reset Zoom to 100%"
            className="px-2 text-xs font-mono-tech font-bold text-[#111111] cursor-pointer"
          >
            {Math.round(zoom * 100)}%
          </button>

          <button
            type="button"
            onClick={handleZoomIn}
            title="Zoom In"
            className="w-7 h-7 rounded-full border border-[#111111] bg-[#F4F1EA] hover:bg-[#C8F560] flex items-center justify-center cursor-pointer"
          >
            <ZoomIn className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* RIGHT SIDEBAR: PROGRESS + POP-UP LINE & BUILT-IN TIMER */}
      <aside
        onMouseDown={(e) => e.stopPropagation()}
        className="hidden lg:flex flex-col gap-3.5 absolute right-4 top-6 bottom-4 w-72 z-30 pointer-events-none"
      >
        <div className="nb-card bg-white rounded-2xl p-4 flex flex-col justify-between pointer-events-auto flex-1">
          <div>
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs font-mono-tech font-bold uppercase tracking-wider text-[#111111]">
                Sprint Progress
              </span>
              <span className="text-sm font-mono-tech font-bold bg-[#C8F560] px-2 py-0.5 border border-[#111111] rounded">
                {completedCount}/{totalCount} ({progressPercent}%)
              </span>
            </div>

            <div className="w-full h-5 bg-[#F4F1EA] border-2 border-[#111111] rounded-full overflow-hidden p-0.5">
              <div
                style={{ width: `${progressPercent}%` }}
                className="h-full bg-[#C8F560] rounded-full transition-all duration-300"
              />
            </div>
          </div>

          <div className="mt-4 bg-[#FFF3B0] border-2 border-[#111111] rounded-xl p-3 shadow-[3px_3px_0px_#111111]">
            <div className="flex items-center gap-1.5 text-[11px] font-mono-tech font-bold uppercase mb-1">
              <Sparkles className="w-3.5 h-3.5 text-[#111111]" />
              <span>Pop-Up Pulse</span>
            </div>
            <p className="text-sm font-bold text-[#111111] leading-snug">
              {getMilestonePopupText()}
            </p>
          </div>
        </div>

        <div className="nb-card bg-white rounded-2xl p-4 flex flex-col justify-between pointer-events-auto">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-mono-tech font-bold uppercase tracking-wider flex items-center gap-1">
              <Flame className="w-4 h-4 text-[#FF6B4A]" />
              Timer
            </span>
            <div className="flex items-center gap-1">
              {[1, 25, 45, 60].map((m) => (
                <button
                  key={m}
                  type="button"
                  onClick={() => selectPresetTimer(m)}
                  className={`text-[10px] font-mono-tech font-bold px-1.5 py-0.5 rounded border border-[#111111] cursor-pointer ${
                    timerMinutes === m ? 'bg-[#FFD43B]' : 'bg-[#F4F1EA]'
                  }`}
                >
                  {m}m
                </button>
              ))}
            </div>
          </div>

          <input
            type="text"
            value={timerName}
            onChange={(e) => setTimerName(e.target.value)}
            placeholder="Name this focus block..."
            className="w-full text-xs font-bold bg-[#F4F1EA] border border-[#111111] rounded-lg px-2.5 py-1.5 mb-2.5 focus:outline-none focus:bg-[#FFF3B0]"
          />

          <div className="mb-3 text-center bg-[#111111] text-[#C8F560] font-mono-tech text-4xl font-bold py-2.5 rounded-xl border-2 border-[#111111] tracking-widest">
            {formattedTime}
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => {
                if (secondsLeft === 0) setSecondsLeft(timerMinutes * 60);
                setIsRunning(!isRunning);
              }}
              className={`nb-btn flex-1 py-2 rounded-xl font-bold text-sm flex items-center justify-center gap-1.5 cursor-pointer ${
                isRunning ? 'bg-[#FFD43B]' : 'bg-[#C8F560]'
              }`}
            >
              {isRunning ? (
                <>
                  <Pause className="w-4 h-4" />
                  <span>Pause</span>
                </>
              ) : (
                <>
                  <Play className="w-4 h-4" />
                  <span>Start Sprint</span>
                </>
              )}
            </button>

            <button
              type="button"
              onClick={() => selectPresetTimer(timerMinutes)}
              title="Reset Timer"
              className="nb-btn p-2.5 rounded-xl bg-[#F4F1EA] cursor-pointer"
            >
              <RefreshCw className="w-4 h-4" />
            </button>
          </div>

          <div className="mt-2 text-center text-[11px] font-mono-tech text-[#111111]/70">
            Concentrated: {Math.floor(focusedSeconds / 60)}m {focusedSeconds % 60}s
          </div>
        </div>
      </aside>
    </div>
  );
}