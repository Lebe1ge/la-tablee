
const COLORS = ["#00c1b2", "#e8553e", "#7b5cd6", "#e2a400", "#2d7be5", "#d6457f"];

// Deterministic pseudo-random spread so rendering stays pure.
const rnd = (i, salt) => {
  const x = Math.sin(i * 12.9898 + salt * 78.233) * 43758.5453;
  return x - Math.floor(x);
};

const PIECES = Array.from({ length: 60 }, (_, i) => ({
  left: rnd(i, 1) * 100,
  delay: rnd(i, 2) * 0.6,
  duration: 1.8 + rnd(i, 3) * 1.4,
  rotate: rnd(i, 4) * 360,
  color: COLORS[i % COLORS.length],
  size: 6 + rnd(i, 5) * 6,
}));

export default function Confetti() {
  const pieces = PIECES;
  return (
    <div className="confetti" aria-hidden="true">
      {pieces.map((p, i) => (
        <span
          key={i}
          style={{
            left: `${p.left}%`,
            background: p.color,
            width: p.size,
            height: p.size * 0.5,
            animationDelay: `${p.delay}s`,
            animationDuration: `${p.duration}s`,
            transform: `rotate(${p.rotate}deg)`,
          }}
        />
      ))}
    </div>
  );
}
