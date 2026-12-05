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
} from 'lucide-react';
import { CANVAS_THEMES } from '../data/themes';
import WireLayer from './WireLayer';
import TaskNode from './TaskNode';

export default function CanvasBoard({
  nodes,
  edges,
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
}) {
  const [selectedNodeId, setSelectedNodeId] = useState(null);
  const [connectingFromId, setConnectingFromId] = useState(null);
  const [draggingState, setDraggingState] = useState(null);
  const canvasRef = useRef(null);

  // Built-in Focus Timer State (Default 25 mins)
  const [timerMinutes, setTimerMinutes] = useState(25);
  const [secondsLeft, setSecondsLeft] = useState(25 * 60);
  const [isRunning, setIsRunning] = useState(false);

  const currentTheme =
    CANVAS_THEMES.find((t) => t.id === themeId) || CANVAS_THEMES[0];

  // Progress & Pop-up Line Milestone Calculations
  const totalCount = nodes.length;
  const completedCount = nodes.filter((n) => n.completed).length;
  const progressPercent =
    totalCount === 0 ? 0 : Math.round((completedCount / totalCount) * 100);

  const getMilestonePopupText = () => {
    if (totalCount === 0) return 'Add your first node to start the flow.';
    if (progressPercent === 0) return 'Lock in. Knock out node #1.';
    if (progressPercent < 50) return 'Momentum started. Keep chaining blocks.';
    if (progressPercent < 100) return 'Past halfway! Finish strong.';
    return 'BOARD CLEARED! You got your life back.';
  };

  // Timer Countdown Effect
  useEffect(() => {
    if (!isRunning) return;
    const interval = setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          setIsRunning(false);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(interval);
  }, [isRunning]);

  const selectPresetTimer = (mins) => {
    setIsRunning(false);
    setTimerMinutes(mins);
    setSecondsLeft(mins * 60);
  };

  const formattedTime = `${String(Math.floor(secondsLeft / 60)).padStart(
    2,
    '0'
  )}:${String(secondsLeft % 60).padStart(2, '0')}`;

  // Dragging Nodes Smoothly
  const handleStartDrag = (e, nodeId) => {
    e.stopPropagation();
    const targetNode = nodes.find((n) => n.id === nodeId);
    if (!targetNode) return;
    setSelectedNodeId(nodeId);
    setDraggingState({
      nodeId,
      offsetX: e.clientX - targetNode.x,
      offsetY: e.clientY - targetNode.y,
    });
  };

  const handleMouseMove = (e) => {
    if (!draggingState) return;
    const newX = Math.max(16, e.clientX - draggingState.offsetX);
    const newY = Math.max(16, e.clientY - draggingState.offsetY);
    onUpdateNode(draggingState.nodeId, { x: newX, y: newY });
  };

  const handleMouseUp = () => {
    setDraggingState(null);
  };

  // Connecting Nodes via Ports
  const handlePortClick = (nodeId, portType) => {
    if (!connectingFromId) {
      setConnectingFromId(nodeId);
      return;
    }
    if (connectingFromId === nodeId) {
      setConnectingFromId(null);
      return;
    }
    onConnectNodes(connectingFromId, nodeId);
    setConnectingFromId(null);
  };

  const gridClass = !showGrid
    ? ''
    : currentTheme.isDark
    ? 'grid-dark'
    : 'grid-light';

  return (
    <div
      ref={canvasRef}
      onMouseMove={handleMouseMove}
      onMouseUp={handleMouseUp}
      onClick={() => {
        setSelectedNodeId(null);
        setConnectingFromId(null);
      }}
      style={{ backgroundColor: currentTheme.bg }}
      className={`relative flex-1 w-full h-[calc(100vh-3.5rem)] overflow-hidden transition-colors duration-200 ${gridClass}`}
    >
      {/* Connection Mode Banner */}
      {connectingFromId && (
        <div className="absolute top-4 left-1/2 -translate-x-1/2 z-30 bg-[#111111] text-[#C8F560] font-mono-tech text-xs px-4 py-2 rounded-full border-2 border-[#C8F560] shadow-lg">
          Click any target node port to connect wire (or click canvas to cancel)
        </div>
      )}

      {/* Bezier Wire Layer */}
      <WireLayer
        nodes={nodes}
        edges={edges}
        isDark={currentTheme.isDark}
        onDeleteEdge={onDeleteEdge}
      />

      {/* Task Nodes Layer */}
      {nodes.map((node) => (
        <TaskNode
          key={node.id}
          node={node}
          isSelected={selectedNodeId === node.id}
          isConnectingFrom={connectingFromId === node.id}
          onSelect={setSelectedNodeId}
          onStartDrag={handleStartDrag}
          onToggleComplete={onToggleComplete}
          onUpdateNode={onUpdateNode}
          onDeleteNode={onDeleteNode}
          onPortClick={handlePortClick}
        />
      ))}

      {/* LEFT FLOATING TOOLBAR (Matches Wireframe) */}
      <aside
        onClick={(e) => e.stopPropagation()}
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
          onClick={() =>
            setConnectingFromId(selectedNodeId || nodes[0]?.id || null)
          }
          title="Connect Selected Node"
          className={`nb-btn w-10 h-10 rounded-xl flex items-center justify-center text-[#111111] cursor-pointer ${
            connectingFromId ? 'bg-[#FF6B4A]' : 'bg-[#FFD43B]'
          }`}
        >
          <Link2 className="w-5 h-5 stroke-[2.5]" />
        </button>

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

      {/* BOTTOM-LEFT CUSTOMIZATION PILL (Matches Wireframe) */}
      <div
        onClick={(e) => e.stopPropagation()}
        className="absolute left-4 bottom-4 z-30 bg-white nb-card rounded-full px-3.5 py-2 flex items-center gap-3"
      >
        {/* Background Color Swatches */}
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

        {/* Math Notebook Grid Toggle */}
        <button
          type="button"
          onClick={() => setShowGrid(!showGrid)}
          className={`nb-btn px-2.5 py-1 rounded-full text-xs font-bold flex items-center gap-1.5 cursor-pointer ${
            showGrid ? 'bg-[#C8F560] text-[#111111]' : 'bg-[#F4F1EA] text-[#111111]'
          }`}
        >
          <Grid className="w-3.5 h-3.5" />
          <span>Grid {showGrid ? 'ON' : 'OFF'}</span>
        </button>
      </div>

      {/* RIGHT SIDEBAR: PROGRESS + POP-UP LINE (TOP) & BUILT-IN TIMER (BOTTOM) */}
      <aside
        onClick={(e) => e.stopPropagation()}
        className="hidden lg:flex flex-col gap-3.5 absolute right-4 top-6 bottom-4 w-72 z-30 pointer-events-none"
      >
        {/* Top Half: Progress Bar + Pop-up Line */}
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

            {/* Neo-Brutalist Progress Bar */}
            <div className="w-full h-5 bg-[#F4F1EA] border-2 border-[#111111] rounded-full overflow-hidden p-0.5">
              <div
                style={{ width: `${progressPercent}%` }}
                className="h-full bg-[#C8F560] rounded-full transition-all duration-300"
              />
            </div>
          </div>

          {/* Pop-up Line / Live Momentum Box */}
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

        {/* Bottom Half: Built-in Sprint Timer */}
        <div className="nb-card bg-white rounded-2xl p-4 flex flex-col justify-between pointer-events-auto">
          <div className="flex items-center justify-between">
            <span className="text-xs font-mono-tech font-bold uppercase tracking-wider flex items-center gap-1.5">
              <Flame className="w-4 h-4 text-[#FF6B4A]" />
              Focus Timer
            </span>
            <div className="flex items-center gap-1">
              {[25, 45, 60].map((m) => (
                <button
                  key={m}
                  type="button"
                  onClick={() => selectPresetTimer(m)}
                  className={`text-[11px] font-mono-tech font-bold px-2 py-0.5 rounded border border-[#111111] cursor-pointer ${
                    timerMinutes === m ? 'bg-[#FFD43B]' : 'bg-[#F4F1EA]'
                  }`}
                >
                  {m}m
                </button>
              ))}
            </div>
          </div>

          <div className="my-4 text-center bg-[#111111] text-[#C8F560] font-mono-tech text-4xl font-bold py-3 rounded-xl border-2 border-[#111111] tracking-widest">
            {formattedTime}
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setIsRunning(!isRunning)}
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
        </div>
      </aside>
    </div>
  );
}