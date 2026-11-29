import React from 'react';
import {ColorItem, ShapeId} from '../data/shapesAndColors';

interface ShapeSvgProps {
  shape: ShapeId;
  color: ColorItem;
  size?: number;
  friendlyFace?: boolean;
  className?: string;
}

export const ShapeSvg: React.FC<ShapeSvgProps> = ({
  shape,
  color,
  size = 132,
  friendlyFace = true,
  className = '',
}) => {
  const {fill, stroke, highlight} = color;
  const strokeWidth = 5;

  const renderShapeGeometry = () => {
    switch (shape) {
      case 'circle':
        return (
          <>
            <circle cx="100" cy="100" r="76" fill={fill} stroke={stroke} strokeWidth={strokeWidth} />
            <path
              d="M 55 55 A 62 62 0 0 1 115 36"
              fill="none"
              stroke={highlight}
              strokeWidth="8"
              strokeLinecap="round"
              opacity="0.55"
            />
          </>
        );
      case 'square':
        return (
          <>
            <rect
              x="28"
              y="28"
              width="144"
              height="144"
              rx="22"
              fill={fill}
              stroke={stroke}
              strokeWidth={strokeWidth}
            />
            <line
              x1="46"
              y1="44"
              x2="112"
              y2="44"
              stroke={highlight}
              strokeWidth="8"
              strokeLinecap="round"
              opacity="0.55"
            />
          </>
        );
      case 'triangle':
        return (
          <>
            <path
              d="M 100 22 L 176 164 Q 180 172 170 172 L 30 172 Q 20 172 24 164 Z"
              fill={fill}
              stroke={stroke}
              strokeWidth={strokeWidth}
              strokeLinejoin="round"
            />
            <line
              x1="92"
              y1="52"
              x2="62"
              y2="108"
              stroke={highlight}
              strokeWidth="7"
              strokeLinecap="round"
              opacity="0.55"
            />
          </>
        );
      case 'star':
        return (
          <>
            <path
              d="M 100 18 L 123 68 L 178 75 L 137 113 L 148 168 L 100 141 L 52 168 L 63 113 L 22 75 L 77 68 Z"
              fill={fill}
              stroke={stroke}
              strokeWidth={strokeWidth}
              strokeLinejoin="round"
            />
            <path
              d="M 100 34 L 112 61"
              fill="none"
              stroke={highlight}
              strokeWidth="6"
              strokeLinecap="round"
              opacity="0.55"
            />
          </>
        );
      case 'heart':
        return (
          <>
            <path
              d="M 100 172 C 92 165, 24 118, 24 68 C 24 40, 46 24, 70 24 C 85 24, 95 32, 100 42 C 105 32, 115 24, 130 24 C 154 24, 176 40, 176 68 C 176 118, 108 165, 100 172 Z"
              fill={fill}
              stroke={stroke}
              strokeWidth={strokeWidth}
              strokeLinejoin="round"
            />
            <path
              d="M 45 64 C 45 48, 58 40, 71 40"
              fill="none"
              stroke={highlight}
              strokeWidth="7"
              strokeLinecap="round"
              opacity="0.55"
            />
          </>
        );
      case 'diamond':
        return (
          <>
            <path
              d="M 100 18 L 166 100 L 100 182 L 34 100 Z"
              fill={fill}
              stroke={stroke}
              strokeWidth={strokeWidth}
              strokeLinejoin="round"
            />
            <line
              x1="96"
              y1="40"
              x2="60"
              y2="86"
              stroke={highlight}
              strokeWidth="7"
              strokeLinecap="round"
              opacity="0.55"
            />
          </>
        );
      case 'oval':
        return (
          <>
            <ellipse
              cx="100"
              cy="100"
              rx="56"
              ry="80"
              fill={fill}
              stroke={stroke}
              strokeWidth={strokeWidth}
            />
            <path
              d="M 67 52 A 44 64 0 0 1 106 34"
              fill="none"
              stroke={highlight}
              strokeWidth="7"
              strokeLinecap="round"
              opacity="0.55"
            />
          </>
        );
      case 'rectangle':
        return (
          <>
            <rect
              x="16"
              y="48"
              width="168"
              height="104"
              rx="18"
              fill={fill}
              stroke={stroke}
              strokeWidth={strokeWidth}
            />
            <line
              x1="34"
              y1="64"
              x2="112"
              y2="64"
              stroke={highlight}
              strokeWidth="7"
              strokeLinecap="round"
              opacity="0.55"
            />
          </>
        );
    }
  };

  const renderFace = () => {
    if (!friendlyFace) return null;
    const faceYOffset = shape === 'triangle' ? 22 : shape === 'heart' ? -6 : shape === 'star' ? 6 : 0;
    const inkColor = color.id === 'yellow' ? '#1E293B' : '#FFFFFF';
    const pupilColor = color.id === 'yellow' ? '#FFFFFF' : '#1E293B';

    return (
      <g transform={`translate(0, ${faceYOffset})`} aria-hidden="true">
        <circle cx="80" cy="92" r="7" fill={inkColor} />
        <circle cx="120" cy="92" r="7" fill={inkColor} />
        <circle cx="82" cy="90" r="2.5" fill={pupilColor} />
        <circle cx="122" cy="90" r="2.5" fill={pupilColor} />
        <path
          d="M 85 110 Q 100 124 115 110"
          fill="none"
          stroke={inkColor}
          strokeWidth="5"
          strokeLinecap="round"
        />
      </g>
    );
  };

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 200 200"
      className={`select-none shrink-0 ${className}`}
      role="img"
      aria-label={`${color.name} ${shape}`}
    >
      {renderShapeGeometry()}
      {renderFace()}
    </svg>
  );
};
