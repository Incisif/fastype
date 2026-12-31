const OUTLINE =
  "M23 77 13 47 C10 37 22 32 26 42 L36 68Q39 73 40 67L34 26C32.5 14 48 12 50 24 L56 61Q58 67 60 61V15 C60 2 77 2 77 15 L76 61Q77.5 67 80 62L87 25C89 13 105 16 103 29 L97 67C96 78 95 89 103 83L119 70C128 63 139 71 132 80 L112 105C101 119 88 122 86 143 H35 C37 123 26 119 23 77Z";
// Un doigt : son tracé, puis le centre de son bout.
const FINGERS: [string, number, number][] = [
  ["M23 77 13 47 C10 37 22 32 26 42 L36 68", 20, 44],
  ["M40 67 34 26 C32.5 14 48 12 50 24 L56 61", 42, 25],
  ["M60 61 V15 C60 2 77 2 77 15 L76 61", 68.5, 15],
  ["M80 62 87 25 C89 13 105 16 103 29 L97 67", 95, 27],
  ["M103 83 119 70 C128 63 139 71 132 80 L112 105", 126, 75],
];

interface Props {
  right?: boolean;
  /** Doigt qui tape. */
  finger: number;
  /** Doigt qui tient Maj ou Alt Gr. */
  helper: number | null;
}

const Hand = ({ right = false, finger, helper }: Props) => (
  <svg aria-hidden="true" viewBox="4 0 137 150" fill="none" strokeWidth="4.4" strokeLinecap="round" strokeLinejoin="round">
    <g transform={right ? "translate(145 0) scale(-1 1)" : undefined}>
      <path fill="#fff" stroke="#667773" d={OUTLINE} />
      {FINGERS.map(([d, x, y], i) => {
        const id = right ? 9 - i : i;
        return (
          <g key={id} data-digit={id} className={id === finger ? "lit" : id === helper ? "also" : undefined}>
            <path d={d} />
            <circle cx={x} cy={y} r="5" stroke="none" />
          </g>
        );
      })}
    </g>
  </svg>
);

export default Hand;
