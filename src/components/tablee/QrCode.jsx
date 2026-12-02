// A decorative QR-looking code, deterministic from the table code (prototype only, not scannable).
function seededRandom(seed) {
  let h = 2166136261;
  for (const ch of seed) h = Math.imul(h ^ ch.charCodeAt(0), 16777619);
  return () => {
    h = Math.imul(h ^ (h >>> 15), 2246822507);
    h = Math.imul(h ^ (h >>> 13), 3266489909);
    return ((h ^= h >>> 16) >>> 0) / 4294967296;
  };
}

const SIZE = 25;

function inFinder(x, y) {
  const corners = [[0, 0], [SIZE - 7, 0], [0, SIZE - 7]];
  return corners.some(([cx, cy]) => x >= cx - 1 && x <= cx + 7 && y >= cy - 1 && y <= cy + 7);
}

export default function QrCode({ code, size = 148 }) {
  const rand = seededRandom(code);
  const cells = [];
  for (let y = 0; y < SIZE; y += 1) {
    for (let x = 0; x < SIZE; x += 1) {
      if (!inFinder(x, y) && rand() > 0.52) cells.push(<rect key={`${x}-${y}`} x={x} y={y} width="1" height="1" />);
    }
  }
  const finder = (cx, cy) => (
    <g key={`${cx}-${cy}`}>
      <rect x={cx} y={cy} width="7" height="7" />
      <rect x={cx + 1} y={cy + 1} width="5" height="5" fill="#fff" />
      <rect x={cx + 2} y={cy + 2} width="3" height="3" />
    </g>
  );
  return (
    <svg className="qr" width={size} height={size} viewBox={`-1 -1 ${SIZE + 2} ${SIZE + 2}`} role="img" aria-label={`QR code for table ${code}`}>
      <rect x="-1" y="-1" width={SIZE + 2} height={SIZE + 2} fill="#fff" />
      <g fill="#1a271f">
        {cells}
        {finder(0, 0)}
        {finder(SIZE - 7, 0)}
        {finder(0, SIZE - 7)}
      </g>
    </svg>
  );
}
