import React, { useState, useEffect, useCallback } from 'react';
import confetti from 'canvas-confetti';
import TopBar from './components/TopBar';
import CanvasBoard from './components/CanvasBoard';
import ShareModal from './components/ShareModal';
import SupportModal from './components/SupportModal';
import OnboardingModal from './components/OnboardingModal';
import { NODE_COLORS } from './data/themes';
import { saveBoardState, loadBoardState } from './lib/supabase';
import { playTaskCompleteSound } from './lib/sound';

const TOUR_STORAGE_KEY = 'reflow_gylb_tour_seen_v1';

const DEFAULT_PAGES = [
  {
    id: 'page-1',
    title: 'Page 1: Sprint',
    mode: 'nodes',
    nodes: [
      {
        id: 'node-1',
        title: 'Map Today’s Top 3 Priorities',
        note: 'Keep it lean. Double-click any title to edit.',
        x: 130,
        y: 95,
        color: '#C8F560',
        completed: true,
      },
      {
        id: 'node-2',
        title: 'Deep Study Sprint (45 Mins)',
        note: 'Phone on silent. Finish core concepts first.',
        x: 450,
        y: 165,
        color: '#FFD43B',
        completed: false,
      },
      {
        id: 'node-3',
        title: 'Ship Content / Code Block',
        note: 'Check off when done to trigger celebration.',
        x: 170,
        y: 325,
        color: '#FF6B4A',
        completed: false,
      },
    ],
    edges: [
      { id: 'edge-1', from: 'node-1', to: 'node-2' },
      { id: 'edge-2', from: 'node-2', to: 'node-3' },
    ],
    stickers: [],
    strokes: [],
  },
  {
    id: 'page-2',
    title: 'Page 2: Sketch',
    mode: 'draw',
    nodes: [],
    edges: [],
    stickers: [],
    strokes: [],
  },
];

export default function App() {
  const [themeId, setThemeId] = useState('offwhite');
  const [showGrid, setShowGrid] = useState(true);
  const [pages, setPages] = useState(DEFAULT_PAGES);
  const [activePageId, setActivePageId] = useState('page-1');

  const [timerName, setTimerName] = useState('Deep Work Sprint');
  const [focusedSeconds, setFocusedSeconds] = useState(0);

  const [isShareOpen, setIsShareOpen] = useState(false);
  const [isSupportOpen, setIsSupportOpen] = useState(false);
  const [isTourOpen, setIsTourOpen] = useState(false);

  const activePage = pages.find((p) => p.id === activePageId) || pages[0];

  useEffect(() => {
    const hasSeenTour = localStorage.getItem(TOUR_STORAGE_KEY);
    if (!hasSeenTour) {
      setIsTourOpen(true);
    }

    loadBoardState('default-board').then((saved) => {
      if (!saved) return;
      if (saved.themeId) setThemeId(saved.themeId);
      if (typeof saved.showGrid === 'boolean') setShowGrid(saved.showGrid);
      if (saved.timerName) setTimerName(saved.timerName);
      if (typeof saved.focusedSeconds === 'number')
        setFocusedSeconds(saved.focusedSeconds);
      if (Array.isArray(saved.pages) && saved.pages.length > 0) {
        setPages(saved.pages);
        setActivePageId(saved.pages[0].id);
      }
    });
  }, []);

  useEffect(() => {
    const timer = setTimeout(() => {
      saveBoardState('default-board', {
        themeId,
        showGrid,
        pages,
        timerName,
        focusedSeconds,
      });
    }, 400);
    return () => clearTimeout(timer);
  }, [themeId, showGrid, pages, timerName, focusedSeconds]);

  const handleCompleteTour = () => {
    localStorage.setItem(TOUR_STORAGE_KEY, 'true');
    setIsTourOpen(false);
  };

  const updateActivePage = (updater) => {
    setPages((prev) =>
      prev.map((p) => (p.id === activePage.id ? updater(p) : p))
    );
  };

  const handleAddPage = () => {
    const nextNum = pages.length + 1;
    const newPage = {
      id: `page-${Date.now()}`,
      title: `Page ${nextNum}`,
      mode: 'draw',
      nodes: [],
      edges: [],
      stickers: [],
      strokes: [],
    };
    setPages((prev) => [...prev, newPage]);
    setActivePageId(newPage.id);
  };

  const handleAddNode = () => {
    const currentNodes = activePage.nodes;
    const randomColor =
      NODE_COLORS[currentNodes.length % NODE_COLORS.length]?.hex || '#C8F560';
    const newNode = {
      id: `node-${Date.now()}`,
      title: `Task Block #${currentNodes.length + 1}`,
      note: '',
      x: 160 + (currentNodes.length % 4) * 45,
      y: 120 + (currentNodes.length % 4) * 45,
      color: randomColor,
      completed: false,
    };
    updateActivePage((p) => ({ ...p, nodes: [...p.nodes, newNode] }));
  };

  const handleUpdateNode = (id, updates) => {
    updateActivePage((p) => ({
      ...p,
      nodes: p.nodes.map((n) => (n.id === id ? { ...n, ...updates } : n)),
    }));
  };

  const handleDeleteNode = (id) => {
    updateActivePage((p) => ({
      ...p,
      nodes: p.nodes.filter((n) => n.id !== id),
      edges: p.edges.filter((e) => e.from !== id && e.to !== id),
    }));
  };

  const handleToggleComplete = (id) => {
    updateActivePage((p) => ({
      ...p,
      nodes: p.nodes.map((n) => {
        if (n.id !== id) return n;
        const nextCompleted = !n.completed;
        if (nextCompleted) {
          playTaskCompleteSound();
          confetti({
            particleCount: 55,
            spread: 65,
            origin: { y: 0.65 },
            colors: ['#C8F560', '#FFD43B', '#FF6B4A', '#111111'],
          });
        }
        return { ...n, completed: nextCompleted };
      }),
    }));
  };

  const handleConnectNodes = (fromId, toId) => {
    if (activePage.edges.some((e) => e.from === fromId && e.to === toId)) return;
    updateActivePage((p) => ({
      ...p,
      edges: [
        ...p.edges,
        { id: `edge-${Date.now()}`, from: fromId, to: toId },
      ],
    }));
  };

  const handleDeleteEdge = (edgeId) => {
    updateActivePage((p) => ({
      ...p,
      edges: p.edges.filter((e) => e.id !== edgeId),
    }));
  };

  const handleAddSticker = (newSticker) => {
    updateActivePage((p) => ({
      ...p,
      stickers: [...(p.stickers || []), newSticker],
    }));
  };

  const handleUpdateSticker = (id, updates) => {
    updateActivePage((p) => ({
      ...p,
      stickers: (p.stickers || []).map((s) =>
        s.id === id ? { ...s, ...updates } : s
      ),
    }));
  };

  const handleDeleteSticker = (id) => {
    updateActivePage((p) => ({
      ...p,
      stickers: (p.stickers || []).filter((s) => s.id !== id),
    }));
  };

  const handleResetBoard = () => {
    setPages(DEFAULT_PAGES);
    setActivePageId('page-1');
    setFocusedSeconds(0);
  };

  const handleAddFocusedSecond = useCallback(() => {
    setFocusedSeconds((prev) => prev + 1);
  }, []);

  return (
    <div className="min-h-screen flex flex-col bg-[#F4F1EA] text-[#111111]">
      <TopBar
        pages={pages}
        activePageId={activePage.id}
        onSelectPage={setActivePageId}
        onAddPage={handleAddPage}
        mode={activePage.mode}
        setMode={(nextMode) =>
          updateActivePage((p) => ({ ...p, mode: nextMode }))
        }
        onOpenShare={() => setIsShareOpen(true)}
        onOpenSupport={() => setIsSupportOpen(true)}
        onOpenTutorial={() => setIsTourOpen(true)}
      />

      <CanvasBoard
        mode={activePage.mode}
        pageTitle={activePage.title}
        onRenamePage={(newTitle) =>
          updateActivePage((p) => ({ ...p, title: newTitle }))
        }
        nodes={activePage.nodes}
        edges={activePage.edges}
        stickers={activePage.stickers || []}
        onAddSticker={handleAddSticker}
        onUpdateSticker={handleUpdateSticker}
        onDeleteSticker={handleDeleteSticker}
        strokes={activePage.strokes}
        onSaveStrokes={(nextStrokes) =>
          updateActivePage((p) => ({ ...p, strokes: nextStrokes }))
        }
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
        timerName={timerName}
        setTimerName={setTimerName}
        focusedSeconds={focusedSeconds}
        onAddFocusedSecond={handleAddFocusedSecond}
      />

      <ShareModal
        isOpen={isShareOpen}
        onClose={() => setIsShareOpen(false)}
        boardTitle={activePage.title}
        nodes={activePage.nodes}
        focusedSeconds={focusedSeconds}
        timerName={timerName}
      />

      <SupportModal
        isOpen={isSupportOpen}
        onClose={() => setIsSupportOpen(false)}
      />

      <OnboardingModal
        isOpen={isTourOpen}
        onComplete={handleCompleteTour}
      />
    </div>
  );
}