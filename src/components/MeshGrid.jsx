import { useEffect, useRef, useState } from 'react';
import './MeshGrid.css';

// Color palette for data values
function getDataColor(data, p) {
  const hue = (data / p) * 300 + 200;
  return `hsl(${hue % 360}, 70%, 55%)`;
}

function getDataColorBg(data, p) {
  const hue = (data / p) * 300 + 200;
  return `hsla(${hue % 360}, 70%, 55%, 0.12)`;
}

export default function MeshGrid({ grid, arrows, p, stage, label }) {
  const sqrtP = Math.sqrt(p);
  const svgRef = useRef(null);
  const [showArrows, setShowArrows] = useState(false);
  const [animateData, setAnimateData] = useState(false);

  useEffect(() => {
    setShowArrows(false);
    setAnimateData(false);
    const t1 = setTimeout(() => setShowArrows(true), 200);
    const t2 = setTimeout(() => setAnimateData(true), 100);
    return () => { clearTimeout(t1); clearTimeout(t2); };
  }, [grid, arrows]);

  const cellSize = sqrtP <= 4 ? 72 : sqrtP <= 6 ? 56 : 44;
  const gap = sqrtP <= 4 ? 14 : sqrtP <= 6 ? 10 : 8;
  const totalW = sqrtP * cellSize + (sqrtP - 1) * gap;
  const totalH = sqrtP * cellSize + (sqrtP - 1) * gap;
  const padding = 40;
  const svgW = totalW + padding * 2;
  const svgH = totalH + padding * 2;

  const getCellCenter = (r, c) => {
    const x = padding + c * (cellSize + gap) + cellSize / 2;
    // Render row 0 at bottom — invert rows
    const displayRow = sqrtP - 1 - r;
    const y = padding + displayRow * (cellSize + gap) + cellSize / 2;
    return { x, y };
  };

  const stageColors = {
    initial: '#818cf8',
    row: '#f59e0b',
    column: '#10b981',
    complete: '#34d399',
  };

  const borderColor = stageColors[stage] || '#818cf8';

  return (
    <div className="mesh-grid-wrapper">
      <div className="grid-label" style={{ color: borderColor }}>
        <span className="grid-label-dot" style={{ background: borderColor }} />
        {label}
      </div>
      <div className="mesh-grid-container" style={{ borderColor: `${borderColor}33` }}>
        <svg
          ref={svgRef}
          viewBox={`0 0 ${svgW} ${svgH}`}
          width="100%"
          className="mesh-svg"
        >
          {/* Draw mesh connection lines */}
          {grid && grid.map((row, r) =>
            row.map((cell, c) => {
              const { x, y } = getCellCenter(r, c);
              const lines = [];
              // Right neighbor
              if (c < sqrtP - 1) {
                const { x: nx, y: ny } = getCellCenter(r, c + 1);
                lines.push(
                  <line key={`h-${r}-${c}`} x1={x} y1={y} x2={nx} y2={ny}
                    stroke="rgba(100,116,139,0.25)" strokeWidth="1.5" />
                );
              }
              // Top neighbor (r+1 in data is above)
              if (r < sqrtP - 1) {
                const { x: nx, y: ny } = getCellCenter(r + 1, c);
                lines.push(
                  <line key={`v-${r}-${c}`} x1={x} y1={y} x2={nx} y2={ny}
                    stroke="rgba(100,116,139,0.25)" strokeWidth="1.5" />
                );
              }
              return lines;
            })
          )}

          {/* Draw arrows for shift direction */}
          {showArrows && arrows && arrows.map((arrow, i) => {
            const from = getCellCenter(arrow.fromRow, arrow.fromCol);
            const to = getCellCenter(arrow.toRow, arrow.toCol);
            const dx = to.x - from.x;
            const dy = to.y - from.y;
            const len = Math.sqrt(dx * dx + dy * dy);
            if (len === 0) return null;
            // Shorten arrow to not overlap with cells
            const offset = cellSize / 2 + 4;
            const sx = from.x + (dx / len) * offset;
            const sy = from.y + (dy / len) * offset;
            const ex = to.x - (dx / len) * offset;
            const ey = to.y - (dy / len) * offset;

            const arrowColor = stage === 'row' ? '#f59e0b' : '#10b981';

            return (
              <g key={`arrow-${i}`} className="shift-arrow" style={{ animationDelay: `${i * 50}ms` }}>
                <defs>
                  <marker
                    id={`arrowhead-${stage}-${i}`}
                    markerWidth="8" markerHeight="6"
                    refX="7" refY="3"
                    orient="auto"
                  >
                    <polygon points="0 0, 8 3, 0 6" fill={arrowColor} />
                  </marker>
                </defs>
                <line
                  x1={sx} y1={sy} x2={ex} y2={ey}
                  stroke={arrowColor}
                  strokeWidth="2"
                  markerEnd={`url(#arrowhead-${stage}-${i})`}
                  opacity="0.7"
                  strokeDasharray="6 3"
                />
              </g>
            );
          })}

          {/* Draw nodes */}
          {grid && grid.map((row, r) =>
            row.map((cell, c) => {
              const { x, y } = getCellCenter(r, c);
              const dataColor = getDataColor(cell.data, p);
              const bgColor = getDataColorBg(cell.data, p);
              const fontSize = sqrtP <= 4 ? 16 : sqrtP <= 6 ? 13 : 11;
              const idFontSize = sqrtP <= 4 ? 10 : 8;

              return (
                <g key={`node-${r}-${c}`} className={`mesh-node ${animateData ? 'visible' : ''}`}>
                  {/* Background circle */}
                  <circle
                    cx={x} cy={y} r={cellSize / 2 - 2}
                    fill={bgColor}
                    stroke={dataColor}
                    strokeWidth="2"
                  />
                  {/* Glow */}
                  <circle
                    cx={x} cy={y} r={cellSize / 2 - 2}
                    fill="none"
                    stroke={dataColor}
                    strokeWidth="1"
                    opacity="0.3"
                    filter="url(#glow)"
                  />
                  {/* Node index (small, top) */}
                  <text
                    x={x} y={y - fontSize / 2}
                    textAnchor="middle"
                    dominantBaseline="middle"
                    fill="#94a3b8"
                    fontSize={idFontSize}
                    fontFamily="monospace"
                  >
                    ({cell.nodeIndex})
                  </text>
                  {/* Data value (large, center-bottom) */}
                  <text
                    x={x} y={y + idFontSize / 2 + 2}
                    textAnchor="middle"
                    dominantBaseline="middle"
                    fill={dataColor}
                    fontSize={fontSize}
                    fontWeight="bold"
                    fontFamily="'Inter', sans-serif"
                  >
                    {cell.data}
                  </text>
                </g>
              );
            })
          )}

          {/* SVG filter for glow effect */}
          <defs>
            <filter id="glow">
              <feGaussianBlur stdDeviation="3" result="coloredBlur" />
              <feMerge>
                <feMergeNode in="coloredBlur" />
                <feMergeNode in="SourceGraphic" />
              </feMerge>
            </filter>
          </defs>
        </svg>
      </div>
    </div>
  );
}
