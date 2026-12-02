import { useState, useEffect } from "react";
import { AVATAR_COLORS } from "../../utils/tablee";

const FRIENDS = [
  { initial: "L", color: AVATAR_COLORS[1] },
  { initial: "S", color: AVATAR_COLORS[2] },
  { initial: "I", color: AVATAR_COLORS[3] },
];

function Bubble({ f, className = "", style }) {
  return (
    <span className={`onb-avatar ${className}`} style={{ background: f.color, ...style }}>
      {f.initial}
    </span>
  );
}

function SceneInvite() {
  return (
    <div className="onb-scene onb-scene--invite">
      <div className="onb-table">🍽️</div>
      {FRIENDS.map((f, i) => (
        <Bubble key={f.initial} f={f} className={`onb-fly onb-fly--${i}`} />
      ))}
      <span className="onb-link-chip">🔗 roofood.app/t/…</span>
    </div>
  );
}

function ScenePick() {
  const dishes = [
    { emoji: "🥗", name: "Caesar Salad", who: [0] },
    { emoji: "🍔", name: "Classic Burger", who: [1] },
    { emoji: "☕", name: "Tiramisu", who: [0, 1, 2] },
  ];
  return (
    <div className="onb-scene onb-scene--pick">
      {dishes.map((d, i) => (
        <div key={d.name} className="onb-dish" style={{ animationDelay: `${0.15 + i * 0.25}s` }}>
          <span className="onb-dish-emoji">{d.emoji}</span>
          <span className="onb-dish-name">{d.name}</span>
          <span className="onb-dish-who">
            {d.who.map((w) => <Bubble key={w} f={FRIENDS[w]} />)}
          </span>
        </div>
      ))}
    </div>
  );
}

function ScenePay() {
  const rows = [["L", "€16.80"], ["S", "€31.00"], ["I", "€29.79"]];
  return (
    <div className="onb-scene onb-scene--pay">
      <div className="onb-receipt">
        {rows.map(([initial, amount], i) => (
          <div key={initial} className="onb-receipt-row" style={{ animationDelay: `${0.2 + i * 0.3}s` }}>
            <Bubble f={FRIENDS[i]} />
            <span className="onb-receipt-amount">{amount}</span>
            <span className="onb-receipt-paid" style={{ animationDelay: `${0.6 + i * 0.3}s` }}>Paid ✓</span>
          </div>
        ))}
        <div className="onb-receipt-total"><span>Total</span><span>€77.59</span></div>
      </div>
    </div>
  );
}

const SLIDES = [
  {
    scene: <SceneInvite />,
    title: "Invite your table",
    text: "Share a link or a QR code. Friends join in one tap: no app, no account.",
  },
  {
    scene: <ScenePick />,
    title: "Everyone picks their own",
    text: "Each person adds their dishes. Sharing a dessert? Split it in one tap.",
  },
  {
    scene: <ScenePay />,
    title: "Everyone pays their share",
    text: "Exact to the cent, tax included. No more chasing friends for money.",
  },
];

export default function TableeOnboarding({ onDone }) {
  const [index, setIndex] = useState(0);
  const last = index === SLIDES.length - 1;
  const slide = SLIDES[index];

  useEffect(() => {
    function onKey(e) {
      if (e.key === "ArrowRight") setIndex((i) => Math.min(i + 1, SLIDES.length - 1));
      if (e.key === "ArrowLeft") setIndex((i) => Math.max(i - 1, 0));
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  return (
    <div className="onb" aria-roledescription="carousel" aria-label="How La Tablée works">
      <span className="onb-new">NEW</span>
      <div key={index} className="onb-slide" aria-live="polite">
        {slide.scene}
        <h2 className="onb-title">{slide.title}</h2>
        <p className="onb-text">{slide.text}</p>
      </div>
      <div className="onb-dots" role="tablist" aria-label="Slides">
        {SLIDES.map((s, i) => (
          <button
            key={s.title}
            type="button"
            role="tab"
            aria-selected={i === index}
            aria-label={`Slide ${i + 1}: ${s.title}`}
            className={`onb-dot ${i === index ? "onb-dot--on" : ""}`}
            onClick={() => setIndex(i)}
          />
        ))}
      </div>
      <div className="modal-actions onb-actions">
        <button type="button" className="modal-btn-secondary" onClick={onDone}>Skip</button>
        <button
          type="button"
          className="modal-btn-primary"
          onClick={() => (last ? onDone() : setIndex(index + 1))}
        >
          {last ? "Let's eat together 🍽️" : "Next"}
        </button>
      </div>
    </div>
  );
}
