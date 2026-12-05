import React from 'react';

export default function WireLayer({
  nodes,
  edges,
  isDark,
  onDeleteEdge,
  draftWire,
}) {
  const nodeMap = Object.fromEntries(nodes.map((n) => [n.id, n]));

  const renderCurve = (startX, startY, endX, endY) => {
    const deltaX = Math.max(Math.abs(endX - startX) * 0.5, 70);
    return `M ${startX} ${startY} C ${startX + deltaX} ${startY}, ${
      endX - deltaX
    } ${endY}, ${endX} ${endY}`;
  };

  const draftFromNode = draftWire ? nodeMap[draftWire.fromId] : null;

  return (
    <svg
      width="3000"
      height="3000"
      style={{
        position: 'absolute',
        top: 0,
        left: 0,
        pointerEvents: 'none',
        zIndex: 5,
        overflow: 'visible',
      }}
    >
      {edges.map((edge) => {
        const fromNode = nodeMap[edge.from];
        const toNode = nodeMap[edge.to];
        if (!fromNode || !toNode) return null;

        // Right-side port center -> Left-side port center
        const startX = fromNode.x + 256;
        const startY = fromNode.y + 92;
        const endX = toNode.x;
        const endY = toNode.y + 92;
        const pathData = renderCurve(startX, startY, endX, endY);

        const isFlowDone = fromNode.completed && toNode.completed;
        const strokeColor = isFlowDone
          ? '#16A34A'
          : isDark
          ? '#FFFFFF'
          : '#111111';

        return (
          <g
            key={edge.id}
            style={{ pointerEvents: 'auto' }}
            className="group cursor-pointer"
          >
            {/* Wide invisible hit target for easy click-to-delete */}
            <path
              d={pathData}
              fill="none"
              stroke="transparent"
              strokeWidth="18"
              onClick={(e) => {
                e.stopPropagation();
                onDeleteEdge(edge.id);
              }}
            />
            {/* Crisp Neo-Brutalist Bezier Wire */}
            <path
              d={pathData}
              fill="none"
              stroke={strokeColor}
              strokeWidth="4"
              strokeLinecap="round"
              className="transition-colors duration-200 group-hover:stroke-[#FF6B4A]"
            />
            {/* Connection Dots at Both Ends */}
            <circle cx={startX} cy={startY} r="5" fill={strokeColor} />
            <circle cx={endX} cy={endY} r="5" fill={strokeColor} />
          </g>
        );
      })}

      {/* Live Dragging Preview Wire */}
      {draftFromNode && draftWire && (
        <g>
          <path
            d={renderCurve(
              draftFromNode.x + 256,
              draftFromNode.y + 92,
              draftWire.cursorX,
              draftWire.cursorY
            )}
            fill="none"
            stroke="#FF6B4A"
            strokeWidth="4"
            strokeDasharray="8 6"
            strokeLinecap="round"
          />
          <circle
            cx={draftWire.cursorX}
            cy={draftWire.cursorY}
            r="6"
            fill="#FF6B4A"
          />
        </g>
      )}
    </svg>
  );
}