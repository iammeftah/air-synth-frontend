import { NOTE_NAMES, type NoteName } from '../../lib/wheelMath';
import { WheelSegment } from './WheelSegment';

interface Props {
  activeNote: NoteName | null;
  label: string;
  size?: number;
}

export function NoteWheel({ activeNote, label, size = 260 }: Props) {
  const cx = size / 2;
  const cy = size / 2;
  const outerR = size * 0.47;
  const innerR = size * 0.17;

  return (
    <div className="flex flex-col items-center gap-2">
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
        {NOTE_NAMES.map((note, i) => (
          <WheelSegment
            key={note}
            index={i}
            note={note}
            active={activeNote === note}
            outerR={outerR}
            innerR={innerR}
            cx={cx}
            cy={cy}
          />
        ))}
        <circle cx={cx} cy={cy} r={innerR} fill="rgba(0,0,0,0.55)" stroke="rgba(255,255,255,0.1)" />
        <text
          x={cx}
          y={cy}
          textAnchor="middle"
          dominantBaseline="middle"
          fontSize={12}
          fill="rgba(255,255,255,0.4)"
          className="select-none"
        >
          {activeNote ?? 'OFF'}
        </text>
      </svg>
      <span className="text-xs tracking-wide text-white/40 uppercase">{label}</span>
    </div>
  );
}