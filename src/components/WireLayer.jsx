import React from 'react';

export default function WireLayer({ nodes, edges, isDark, onDeleteEdge }) {
  const nodeMap = Object.fromEntries(nodes.map((n) => [n.id, n]));

  return (
    <svg className="absolute inset-0 w-full h-full pointer-events-none z-0 overflow-visible">
      {edges.map((edge) => {
        const fromNode = nodeMap[edge.from];
        const toNode = nodeMap[edge.to];
        if (!fromNode || !toNode) return null;

        // Approximate port coordinates (Right edge -> Left edge)
        const startX = fromNode.x + 256;
        const startY = fromNode.y + 72;
        const endX = toNode.x;
        const endY = toNode.y + 72;

        const deltaX = Math.max(Math.abs(endX - startX) * 0.5, 60);
        const pathData = `M ${startX} ${startY} C ${startX + deltaX} ${startY}, ${
          endX - deltaX
        } ${endY}, ${endX} ${endY}`;

        const isFlowDone = fromNode.completed && toNode.completed;
        const strokeColor = isFlowDone
          ? '#22C55E'
          : isDark
          ? '#FFFFFF'
          : '#111111';

        return (
          <g key={edge.id} className="group pointer-events-auto cursor-pointer">
            {/* Invisible wider hit-area so clicking a wire to remove it is easy */}
            <path
              d={pathData}
              fill="none"
              stroke="transparent"
              strokeWidth="16"
              onClick={() => onDeleteEdge(edge.id)}
            />
            {/* Visible Bezier Wire */}
            <path
              d={pathData}
              fill="none"
              stroke={strokeColor}
              strokeWidth={isFlowDone ? '4' : '3'}
              strokeDasharray={isFlowDone ? 'none' : '0'}
              className="transition-all duration-300 group-hover:stroke-[#FF6B4A]"
            />
            {/* Endpoint Dot */}
            <circle cx={endX} cy={endY} r="4.5" fill={strokeColor} />
          </g>
        );
      })}
    </svg>
  );
}