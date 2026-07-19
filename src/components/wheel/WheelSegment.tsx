interface Props {
  index: number;
  note: string;
  active: boolean;
  outerR: number;
  innerR: number;
  cx: number;
  cy: number;
}

function polarToCartesian(cx: number, cy: number, r: number, angleDeg: number) {
  const rad = ((angleDeg - 90) * Math.PI) / 180;
  return { x: cx + r * Math.cos(rad), y: cy + r * Math.sin(rad) };
}

export function WheelSegment({ index, note, active, outerR, innerR, cx, cy }: Props) {
  const startAngle = index * 30;
  const endAngle = startAngle + 30;

  const p1 = polarToCartesian(cx, cy, outerR, startAngle);
  const p2 = polarToCartesian(cx, cy, outerR, endAngle);
  const p3 = polarToCartesian(cx, cy, innerR, endAngle);
  const p4 = polarToCartesian(cx, cy, innerR, startAngle);

  const d = [
    `M ${p1.x} ${p1.y}`,
    `A ${outerR} ${outerR} 0 0 1 ${p2.x} ${p2.y}`,
    `L ${p3.x} ${p3.y}`,
    `A ${innerR} ${innerR} 0 0 0 ${p4.x} ${p4.y}`,
    'Z',
  ].join(' ');

  const labelPos = polarToCartesian(cx, cy, (outerR + innerR) / 2, startAngle + 15);

  return (
    <g>
      <path
        d={d}
        fill={active ? 'rgb(129 140 248)' : 'rgba(255,255,255,0.04)'}
        stroke="rgba(255,255,255,0.15)"
        strokeWidth={1}
        className="transition-colors duration-75"
      />
      <text
        x={labelPos.x}
        y={labelPos.y}
        fill={active ? '#0b0b12' : 'rgba(255,255,255,0.65)'}
        fontSize={13}
        textAnchor="middle"
        dominantBaseline="middle"
        className="pointer-events-none select-none font-medium"
      >
        {note}
      </text>
    </g>
  );
}