import React, { useState } from 'react';
import { Check, Link2, Trash2, GripVertical } from 'lucide-react';
import { NODE_COLORS } from '../data/themes';

export default function TaskNode({
  node,
  isSelected,
  isConnectingFrom,
  onSelect,
  onStartDrag,
  onToggleComplete,
  onUpdateNode,
  onDeleteNode,
  onStartWireDrag,
  onFinishWireDrag,
}) {
  const [isEditing, setIsEditing] = useState(false);

  return (
    <div
      style={{
        left: `${node.x}px`,
        top: `${node.y}px`,
        backgroundColor: node.color || '#C8F560',
      }}
      onMouseDown={(e) => {
        e.stopPropagation();
        onSelect(node.id);
      }}
      onMouseUp={() => {
        onFinishWireDrag(node.id);
      }}
      className={`absolute w-64 rounded-xl select-none transition-shadow ${
        node.completed ? 'opacity-85' : ''
      } ${isSelected ? 'ring-4 ring-[#111111]/30 z-20' : 'z-10'}`}
    >
      {/* Folder Tab Top Accent (Drag Handle) */}
      <div
        style={{ backgroundColor: node.color || '#C8F560' }}
        onMouseDown={(e) => onStartDrag(e, node.id)}
        className="w-28 h-5 -mb-[2.5px] ml-3 rounded-t-lg border-t-[2.5px] border-x-[2.5px] border-[#111111] flex items-center justify-between px-2 cursor-grab active:cursor-grabbing"
      >
        <GripVertical className="w-3 h-3 text-[#111111]/70" />
        <span className="text-[10px] font-mono-tech font-bold uppercase text-[#111111]">
          {node.completed ? 'DONE' : 'NODE'}
        </span>
      </div>

      {/* Main Neo-Brutalist Card Body */}
      <div className="nb-card rounded-xl p-3.5 bg-inherit text-[#111111] relative">
        {/* Input Port (Left Side) */}
        <button
          type="button"
          title="Drag or drop wire here"
          onMouseDown={(e) => {
            e.stopPropagation();
            onStartWireDrag(e, node.id);
          }}
          onMouseUp={() => onFinishWireDrag(node.id)}
          className="w-5 h-5 rounded-full bg-white border-[2.5px] border-[#111111] hover:scale-125 hover:bg-[#FFD43B] transition-transform absolute -left-2.5 top-1/2 -translate-y-1/2 cursor-crosshair z-30"
        />

        {/* Output Port (Right Side) */}
        <button
          type="button"
          title="Drag wire to connect to another node"
          onMouseDown={(e) => {
            e.stopPropagation();
            onStartWireDrag(e, node.id);
          }}
          onMouseUp={() => onFinishWireDrag(node.id)}
          className={`w-5 h-5 rounded-full border-[2.5px] border-[#111111] hover:scale-125 transition-transform absolute -right-2.5 top-1/2 -translate-y-1/2 cursor-crosshair z-30 ${
            isConnectingFrom
              ? 'bg-[#FF6B4A] scale-125 animate-pulse'
              : 'bg-[#111111]'
          }`}
        />

        {/* Top Row: Checkbox + Title */}
        <div className="flex items-start gap-2.5">
          <button
            type="button"
            onMouseDown={(e) => e.stopPropagation()}
            onClick={(e) => {
              e.stopPropagation();
              onToggleComplete(node.id);
            }}
            className={`w-6 h-6 mt-0.5 rounded-md border-[2.5px] border-[#111111] flex items-center justify-center shrink-0 cursor-pointer transition-colors ${
              node.completed
                ? 'bg-[#111111] text-[#C8F560]'
                : 'bg-white hover:bg-[#F4F1EA]'
            }`}
          >
            {node.completed && <Check className="w-4 h-4 stroke-[3]" />}
          </button>

          <div className="flex-1 min-w-0">
            {isEditing ? (
              <input
                autoFocus
                type="text"
                value={node.title}
                onMouseDown={(e) => e.stopPropagation()}
                onChange={(e) =>
                  onUpdateNode(node.id, { title: e.target.value })
                }
                onBlur={() => setIsEditing(false)}
                onKeyDown={(e) => e.key === 'Enter' && setIsEditing(false)}
                className="w-full font-bold text-sm bg-white/80 border border-[#111111] rounded px-1.5 py-0.5 focus:outline-none"
              />
            ) : (
              <h3
                onDoubleClick={() => setIsEditing(true)}
                className={`font-bold text-sm leading-snug break-words cursor-text ${
                  node.completed ? 'line-through opacity-60' : ''
                }`}
              >
                {node.title || 'Untitled Task'}
              </h3>
            )}

            <textarea
              rows={2}
              value={node.note || ''}
              onMouseDown={(e) => e.stopPropagation()}
              onChange={(e) => onUpdateNode(node.id, { note: e.target.value })}
              placeholder="Add quick details..."
              className="w-full mt-1.5 text-xs bg-white/45 placeholder:text-[#111111]/50 rounded-md px-2 py-1 border border-[#111111]/20 focus:border-[#111111] focus:bg-white/80 focus:outline-none resize-none"
            />
          </div>
        </div>

        {/* Bottom Bar: Card Color Dots + Quick Actions */}
        <div className="mt-3 pt-2 border-t border-[#111111]/20 flex items-center justify-between">
          <div className="flex items-center gap-1">
            {NODE_COLORS.map((c) => (
              <button
                key={c.id}
                type="button"
                title={c.label}
                onMouseDown={(e) => e.stopPropagation()}
                onClick={(e) => {
                  e.stopPropagation();
                  onUpdateNode(node.id, { color: c.hex });
                }}
                style={{ backgroundColor: c.hex }}
                className={`w-4 h-4 rounded-full border border-[#111111] cursor-pointer transition-transform hover:scale-110 ${
                  node.color === c.hex ? 'ring-2 ring-[#111111] scale-110' : ''
                }`}
              />
            ))}
          </div>

          <div className="flex items-center gap-1">
            <button
              type="button"
              title="Drag to connect to another node"
              onMouseDown={(e) => {
                e.stopPropagation();
                onStartWireDrag(e, node.id);
              }}
              className="p-1 rounded hover:bg-black/10 text-[#111111] cursor-crosshair"
            >
              <Link2 className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              title="Delete node"
              onMouseDown={(e) => e.stopPropagation()}
              onClick={(e) => {
                e.stopPropagation();
                onDeleteNode(node.id);
              }}
              className="p-1 rounded hover:bg-red-500/20 text-[#111111] cursor-pointer"
            >
              <Trash2 className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}