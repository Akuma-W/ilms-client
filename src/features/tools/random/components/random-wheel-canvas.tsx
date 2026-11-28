'use client';

import { Play } from 'lucide-react';
import { motion } from 'motion/react';
import type { RandomWheelItem } from '@/types/random-wheel';
import {
  WHEEL_PALETTE,
  computeWeightedSlices,
  describeSectorPath,
  polarToCartesian,
} from '../utils/wheel-geometry.util';

interface RandomWheelCanvasProps {
  items: RandomWheelItem[];
  weightModeEnabled: boolean;
  rotation: number;
  isSpinning: boolean;
  onSpin: () => void;
}

const CX = 180;
const CY = 180;
const RADIUS = 164;

function formatWheelLabel(
  label: string,
  total: number,
  weight: number,
  showWeight: boolean,
): string {
  const maxLen = total > 14 ? 9 : total > 8 ? 13 : 16;
  const trimmed = label.length > maxLen ? `${label.slice(0, maxLen - 1)}…` : label;
  return showWeight && weight > 1 ? `${trimmed} (${weight}x)` : trimmed;
}

// Renders geometrically exact SVG wheel supporting both uniform and weighted sector angles
export function RandomWheelCanvas({
  items,
  weightModeEnabled,
  rotation,
  isSpinning,
  onSpin,
}: RandomWheelCanvasProps) {
  const count = items.length;
  const canSpin = count >= 2 && !isSpinning;
  const slices = computeWeightedSlices(items, weightModeEnabled);

  return (
    <div className="flex flex-col items-center gap-5 shrink-0">
      <div className="relative w-72 h-72 sm:w-88 sm:h-88 select-none">
        <div
          aria-hidden="true"
          className="absolute -top-3 left-1/2 -translate-x-1/2 z-20 drop-shadow-md"
        >
          <svg width="32" height="36" viewBox="0 0 32 36" fill="none">
            <path
              d="M16 34L4 8C2.8 5.2 4.8 2 7.8 2H24.2C27.2 2 29.2 5.2 28 8L16 34Z"
              fill="#ef4444"
              stroke="#ffffff"
              strokeWidth="2.5"
            />
          </svg>
        </div>

        <div className="w-full h-full rounded-full p-2 bg-linear-to-br from-slate-800 via-indigo-950 to-slate-900 shadow-2xl border-4 border-indigo-400/40 dark:border-indigo-500/40">
          <motion.svg
            viewBox="0 0 360 360"
            className="w-full h-full rounded-full overflow-visible"
            animate={{ rotate: rotation }}
            transition={{ duration: 4.2, ease: [0.16, 1, 0.25, 1] }}
            aria-label="Vòng quay ngẫu nhiên SVG"
          >
            {count === 0 && (
              <circle cx={CX} cy={CY} r={RADIUS} fill="#1e293b" stroke="#475569" strokeWidth="2" />
            )}

            {count === 1 && (
              <g>
                <circle
                  cx={CX}
                  cy={CY}
                  r={RADIUS}
                  fill={WHEEL_PALETTE[0]}
                  stroke="#ffffff"
                  strokeWidth="2"
                />
                <text
                  x={CX}
                  y={CY - RADIUS * 0.55}
                  textAnchor="middle"
                  dominantBaseline="middle"
                  fill="#ffffff"
                  fontSize="16"
                  fontWeight="700"
                >
                  {formatWheelLabel(items[0].label, 1, items[0].weight, weightModeEnabled)}
                </text>
              </g>
            )}

            {count >= 2 &&
              slices.map((slice) => {
                const fill = WHEEL_PALETTE[slice.index % WHEEL_PALETTE.length];
                const textAnchorPos = polarToCartesian(CX, CY, RADIUS * 0.62, slice.midAngle);
                const textRotation = slice.midAngle - 90;
                const fontSize = count > 18 ? 10 : count > 10 ? 11.5 : 13.5;

                return (
                  <g key={slice.item.id || slice.index}>
                    <path
                      d={describeSectorPath(CX, CY, RADIUS, slice.startAngle, slice.endAngle)}
                      fill={fill}
                      stroke="#ffffff"
                      strokeWidth="2"
                    />
                    <text
                      x={textAnchorPos.x}
                      y={textAnchorPos.y}
                      fill="#ffffff"
                      fontSize={fontSize}
                      fontWeight="700"
                      textAnchor="middle"
                      dominantBaseline="middle"
                      transform={`rotate(${textRotation}, ${textAnchorPos.x}, ${textAnchorPos.y})`}
                      style={{ textShadow: '0 1px 2px rgba(0,0,0,0.45)' }}
                    >
                      {formatWheelLabel(
                        slice.item.label,
                        count,
                        slice.item.weight,
                        weightModeEnabled,
                      )}
                    </text>
                  </g>
                );
              })}

            <circle cx={CX} cy={CY} r="36" fill="#0f172a" stroke="#ffffff" strokeWidth="4" />
          </motion.svg>
        </div>

        <button
          type="button"
          onClick={onSpin}
          disabled={!canSpin}
          aria-label="Quay vòng ngẫu nhiên"
          className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 z-10 w-16 h-16 rounded-full bg-white dark:bg-slate-900 text-galaxy-blue dark:text-cyan-400 shadow-lg border-2 border-indigo-200 dark:border-indigo-500/60 flex flex-col items-center justify-center hover:scale-105 active:scale-95 transition-transform disabled:opacity-50 disabled:hover:scale-100"
        >
          <Play className={`w-6 h-6 ${isSpinning ? 'animate-pulse' : 'ml-0.5'}`} />
        </button>
      </div>

      <button
        type="button"
        onClick={onSpin}
        disabled={!canSpin}
        className="w-full max-w-xs h-11 rounded-xl bg-galaxy text-white font-bold text-sm shadow-md hover:opacity-95 transition-all disabled:opacity-50"
      >
        {isSpinning
          ? 'Đang quay...'
          : count < 2
            ? 'Cần tối thiểu 2 lựa chọn để quay'
            : 'QUAY NGAY (Hoặc bấm Space)'}
      </button>
    </div>
  );
}
