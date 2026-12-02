import { useState, useEffect } from "react";
import Avatar from "./Avatar";
import Confetti from "./Confetti";
import CardForm from "../CardForm";
import { isCardComplete, EMPTY_CARD } from "../../utils/card";
import { computeShares, formatCents, track } from "../../utils/tablee";
import { TAX_RATE } from "../../utils/tax";

const MODES = [
  { id: "own", label: "Each pays their share" },
  { id: "even", label: "Split evenly" },
  { id: "host", label: "I pay for all" },
];

function guestsWhoPay(bill, mode) {
  return mode === "host" ? [] : bill.shares.filter((s) => s.totalCents > 0 && !s.person.isHost);
}

function generateOrderNumber() {
  return "DL-" + Math.floor(10000 + Math.random() * 90000);
}

export default function TableePayModal({ tablee, cart, onBack, onDone }) {
  const [mode, setMode] = useState("own");
  const [step, setStep] = useState("split");
  const [form, setForm] = useState(EMPTY_CARD);
  const [paid, setPaid] = useState(() => new Set());
  const [orderNumber] = useState(generateOrderNumber);

  const bill = computeShares(cart, tablee.people, TAX_RATE, mode === "host" ? "own" : mode);
  const host = tablee.people.find((p) => p.isHost);
  const hostShare = bill.shares.find((s) => s.person.id === host.id);
  const payers = bill.shares.filter((s) => s.totalCents > 0);
  const toPayNow = mode === "host" ? bill.totalCents : hostShare.totalCents;
  const guestsToCollect = guestsWhoPay(bill, mode);

  // Processing the host's card.
  useEffect(() => {
    if (step !== "processing") return;
    const t = setTimeout(() => {
      setPaid(new Set([host.id]));
      track("tablee_share_paid", { person: "host", cents: toPayNow });
      setStep(guestsToCollect.length > 0 ? "collect" : "success");
    }, 1500);
    return () => clearTimeout(t);
  }, [step, host.id, toPayNow, guestsToCollect.length]);

  // Guests pay one after the other (simulated).
  useEffect(() => {
    if (step !== "collect") return;
    const guests = guestsWhoPay(computeShares(cart, tablee.people, TAX_RATE, mode === "host" ? "own" : mode), mode);
    const next = guests.find((s) => !paid.has(s.person.id));
    if (!next) {
      const t = setTimeout(() => setStep("success"), 700);
      return () => clearTimeout(t);
    }
    const t = setTimeout(() => {
      setPaid((cur) => new Set([...cur, next.person.id]));
      track("tablee_share_paid", { person: next.person.name, cents: next.totalCents });
    }, 1100);
    return () => clearTimeout(t);
  }, [step, paid, cart, tablee.people, mode]);

  useEffect(() => {
    if (step === "success") {
      track("tablee_completed", { guests: tablee.people.length - 1, totalCents: bill.totalCents, mode });
    }
  }, [step]); // eslint-disable-line react-hooks/exhaustive-deps

  function chooseMode(id) {
    setMode(id);
    track("tablee_split_mode_selected", { mode: id });
  }

  const paidCount = payers.filter((s) => mode === "host" ? s.person.isHost : paid.has(s.person.id)).length;
  const busy = step === "processing" || step === "collect";

  return (
    <div className="modal-overlay" onClick={() => { if (!busy && step !== "success") onBack(); }}>
      <div className="modal tablee-pay" onClick={(e) => e.stopPropagation()}>
        {step === "split" && (
          <div className="modal-step">
            <h2 className="modal-title">Split the bill</h2>
            <div className="split-modes" role="radiogroup" aria-label="How do you split?">
              {MODES.map((m) => (
                <button
                  key={m.id}
                  type="button"
                  role="radio"
                  aria-checked={mode === m.id}
                  className={`split-mode ${mode === m.id ? "split-mode--on" : ""}`}
                  onClick={() => chooseMode(m.id)}
                >
                  {m.label}
                </button>
              ))}
            </div>

            <ul className="share-cards">
              {bill.shares.map((s) => (
                <li key={s.person.id} className={`share-card ${s.totalCents === 0 ? "share-card--empty" : ""}`}>
                  <div className="share-card-head">
                    <Avatar person={s.person} size={32} />
                    <span className="share-card-name">{s.person.name}{s.person.isHost ? " (you)" : ""}</span>
                    <span className="share-card-total">
                      {mode === "host" && !s.person.isHost && s.totalCents > 0 ? "owes " : ""}
                      {formatCents(s.totalCents)}
                    </span>
                  </div>
                  {s.items.length > 0 ? (
                    <p className="share-card-items">
                      {s.items.map(({ line, ways }) => `${line.emoji} ${line.name}${ways > 1 ? ` (1/${ways})` : ""}${line.quantity > 1 ? ` ×${line.quantity}` : ""}`).join(" · ")}
                      {mode !== "even" && <span className="share-card-tax"> + tax {formatCents(s.taxCents)}</span>}
                    </p>
                  ) : (
                    <p className="share-card-items">Nothing ordered · nothing to pay</p>
                  )}
                </li>
              ))}
            </ul>

            {bill.roundingNote && <p className="rounding-note">ⓘ {bill.roundingNote}</p>}

            <div className="modal-totals">
              <div className="modal-totals-row modal-totals-total">
                <span>Table total</span><span>{formatCents(bill.totalCents)}</span>
              </div>
            </div>

            <div className="modal-actions">
              <button className="modal-btn-secondary" onClick={onBack}>Back to the table</button>
              <button className="modal-btn-primary" onClick={() => setStep("card")}>
                {mode === "host" ? `Pay ${formatCents(toPayNow)} for all` : `Pay my share ${formatCents(toPayNow)}`}
              </button>
            </div>
          </div>
        )}

        {step === "card" && (
          <div className="modal-step">
            <h2 className="modal-title">Your payment</h2>
            <p className="tablee-lead">
              {mode === "host"
                ? "You pay the whole table now, we'll remind everyone how much they owe you."
                : `You only pay your share. ${guestsToCollect.map((s) => s.person.name).join(", ") || "Nobody else"} will pay theirs from the link.`}
            </p>
            <CardForm form={form} setForm={setForm} />
            <div className="modal-actions">
              <button className="modal-btn-secondary" onClick={() => setStep("split")}>Back</button>
              <button className="modal-btn-primary" disabled={!isCardComplete(form)} onClick={() => setStep("processing")}>
                Pay {formatCents(toPayNow)}
              </button>
            </div>
          </div>
        )}

        {step === "processing" && (
          <div className="modal-step modal-step-centered">
            <div className="spinner" />
            <p className="processing-title">Processing your payment…</p>
            <p className="processing-subtitle">Please do not close this window.</p>
          </div>
        )}

        {step === "collect" && (
          <div className="modal-step">
            <h2 className="modal-title">Waiting for the table</h2>
            <div className="collect-progress" aria-label={`${paidCount} of ${payers.length} paid`}>
              <div className="collect-progress-bar" style={{ width: `${(paidCount / payers.length) * 100}%` }} />
            </div>
            <p className="collect-count">{paidCount} / {payers.length} paid</p>
            <ul className="collect-list">
              {payers.map((s) => {
                const done = paid.has(s.person.id);
                return (
                  <li key={s.person.id} className={`collect-row ${done ? "collect-row--paid" : ""}`}>
                    <Avatar person={s.person} size={28} />
                    <span className="collect-name">{s.person.name}{s.person.isHost ? " (you)" : ""}</span>
                    <span className="collect-amount">{formatCents(s.totalCents)}</span>
                    <span className={`collect-status ${done ? "collect-status--paid" : ""}`}>
                      {done ? "Paid ✓" : "Waiting…"}
                    </span>
                  </li>
                );
              })}
            </ul>
            <p className="processing-subtitle">The order is sent to the restaurant as soon as everyone has paid.</p>
          </div>
        )}

        {step === "success" && (
          <div className="modal-step modal-step-centered">
            <Confetti />
            <div className="success-icon">✓</div>
            <h2 className="success-title">The table has paid! 🎉</h2>
            <p className="success-meta">Order {orderNumber} · {tablee.people.length} people · on its way</p>
            <ul className="collect-list receipt-list">
              {payers.map((s) => (
                <li key={s.person.id} className="collect-row collect-row--paid">
                  <Avatar person={s.person} size={26} />
                  <span className="collect-name">{s.person.name}</span>
                  <span className="collect-amount">{formatCents(s.totalCents)}</span>
                  <span className="collect-status collect-status--paid">
                    {mode === "host" && !s.person.isHost ? "owes you" : "paid"}
                  </span>
                </li>
              ))}
            </ul>
            <div className="modal-totals receipt-total">
              <div className="modal-totals-row modal-totals-total">
                <span>Total paid</span><span>{formatCents(bill.totalCents)}</span>
              </div>
            </div>
            <button className="modal-btn-primary modal-btn-full" onClick={onDone}>Start New Order</button>
          </div>
        )}
      </div>
    </div>
  );
}
