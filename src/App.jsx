import React, { useState, useEffect } from 'react';
import confetti from 'canvas-confetti';
import TopBar from './components/TopBar';
import CanvasBoard from './components/CanvasBoard';
import ShareModal from './components/ShareModal';
import SupportModal from './components/SupportModal';
import { NODE_COLORS } from './data/themes';
import { saveBoardState, loadBoardState } from './lib/supabase';

const DEFAULT_NODES = [
  {
    id: 'node-1',
    title: 'Map Today’s Top 3 Priorities',
    note: 'Keep it lean. Double-click any title to edit.',
    x: 130,
    y: 80,
    color: '#C8F560',
    completed: true,
  },
  {
    id: 'node-2',
    title: 'Deep Study Sprint (45 Mins)',
    note: 'Phone on silent. Finish core concepts first.',
    x: 450,
    y: 150,
    color: '#FFD43B',
    completed: false,
  },
  {
    id: 'node-3',
    title: 'Ship Content / Code Block',
    note: 'Check off when done to trigger celebration.',
    x: 170,
    y: 310,
    color: '#FF6B4A',
    completed: false,
  },
];

const DEFAULT_EDGES = [
  { id: 'edge-1', from: 'node-1', to: 'node-2' },
  { id: 'edge-2', from: 'node-2', to: 'node-3' },
];

export default function App() {
  const [boardTitle, setBoardTitle] = useState('Exam + Creator Sprint');
  const [themeId, setThemeId] = useState('offwhite');
  const [showGrid, setShowGrid] = useState(true);
  const [nodes, setNodes] = useState(DEFAULT_NODES);
  const [edges, setEdges] = useState(DEFAULT_EDGES);
  const [syncStatus, setSyncStatus] = useState('local');

  const [isShareOpen, setIsShareOpen] = useState(false);
  const [isSupportOpen, setIsSupportOpen] = useState(false);

  // Load saved board on initial mount
  useEffect(() => {
    loadBoardState('default-board').then((saved) => {
      if (!saved) return;
      if (saved.boardTitle) setBoardTitle(saved.boardTitle);
      if (saved.themeId) setThemeId(saved.themeId);
      if (typeof saved.showGrid === 'boolean') setShowGrid(saved.showGrid);
      if (Array.isArray(saved.nodes)) setNodes(saved.nodes);
      if (Array.isArray(saved.edges)) setEdges(saved.edges);
    });
  }, []);

  // Auto-save whenever board changes
  useEffect(() => {
    const timer = setTimeout(() => {
      saveBoardState('default-board', {
        boardTitle,
        themeId,
        showGrid,
        nodes,
        edges,
      }).then((res) => {
        if (res?.source) setSyncStatus(res.source);
      });
    }, 400);
    return () => clearTimeout(timer);
  }, [boardTitle, themeId, showGrid, nodes, edges]);

  const handleAddNode = () => {
    const randomColor =
      NODE_COLORS[nodes.length % NODE_COLORS.length]?.hex || '#C8F560';
    const newNode = {
      id: `node-${Date.now()}`,
      title: `Task Block #${nodes.length + 1}`,
      note: '',
      x: 160 + (nodes.length % 4) * 45,
      y: 110 + (nodes.length % 4) * 45,
      color: randomColor,
      completed: false,
    };
    setNodes((prev) => [...prev, newNode]);
  };

  const handleUpdateNode = (id, updates) => {
    setNodes((prev) =>
      prev.map((n) => (n.id === id ? { ...n, ...updates } : n))
    );
  };

  const handleDeleteNode = (id) => {
    setNodes((prev) => prev.filter((n) => n.id !== id));
    setEdges((prev) => prev.filter((e) => e.from !== id && e.to !== id));
  };

  const handleToggleComplete = (id) => {
    setNodes((prev) =>
      prev.map((n) => {
        if (n.id !== id) return n;
        const nextCompleted = !n.completed;
        if (nextCompleted) {
          confetti({
            particleCount: 55,
            spread: 65,
            origin: { y: 0.65 },
            colors: ['#C8F560', '#FFD43B', '#FF6B4A', '#111111'],
          });
        }
        return { ...n, completed: nextCompleted };
      })
    );
  };

  const handleConnectNodes = (fromId, toId) => {
    const exists = edges.some((e) => e.from === fromId && e.to === toId);
    if (exists) return;
    setEdges((prev) => [
      ...prev,
      { id: `edge-${Date.now()}`, from: fromId, to: toId },
    ]);
  };

  const handleDeleteEdge = (edgeId) => {
    setEdges((prev) => prev.filter((e) => e.id !== edgeId));
  };

  const handleResetBoard = () => {
    setNodes(DEFAULT_NODES);
    setEdges(DEFAULT_EDGES);
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#F4F1EA] text-[#111111]">
      <TopBar
        boardTitle={boardTitle}
        setBoardTitle={setBoardTitle}
        syncStatus={syncStatus}
        onOpenShare={() => setIsShareOpen(true)}
        onOpenSupport={() => setIsSupportOpen(true)}
      />

      <CanvasBoard
        nodes={nodes}
        edges={edges}
        themeId={themeId}
        setThemeId={setThemeId}
        showGrid={showGrid}
        setShowGrid={setShowGrid}
        onAddNode={handleAddNode}
        onUpdateNode={handleUpdateNode}
        onDeleteNode={handleDeleteNode}
        onToggleComplete={handleToggleComplete}
        onConnectNodes={handleConnectNodes}
        onDeleteEdge={handleDeleteEdge}
        onResetBoard={handleResetBoard}
      />

      <ShareModal
        isOpen={isShareOpen}
        onClose={() => setIsShareOpen(false)}
        boardTitle={boardTitle}
        nodes={nodes}
      />

      <SupportModal
        isOpen={isSupportOpen}
        onClose={() => setIsSupportOpen(false)}
      />
    </div>
  );
}