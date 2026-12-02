import { useState } from "react";
import Avatar, { AvatarStack } from "./Avatar";
import { computeShares, formatCents, readiness } from "../../utils/tablee";
import { TAX_RATE, taxLabel } from "../../utils/tax";

const FRACTIONS = { 2: "½", 3: "⅓", 4: "¼", 5: "⅕", 6: "⅙", 8: "⅛" };
const fraction = (ways) => FRACTIONS[ways] ?? `1/${ways}`;

function OwnerPicker({ line, people, onChange, onClose }) {
  const [selected, setSelected] = useState(line.owners);
  const toggle = (id) =>
    setSelected((cur) => (cur.includes(id) ? (cur.length > 1 ? cur.filter((x) => x !== id) : cur) : [...cur, id]));

  return (
    <div className="owner-picker" role="dialog" aria-label={`Who is having the ${line.name}?`}>
      <p className="owner-picker-title">Who's having the {line.name}?</p>
      <ul>
        {people.map((p) => {
          const on = selected.includes(p.id);
          return (
            <li key={p.id}>
              <label className={`owner-picker-row ${on ? "owner-picker-row--on" : ""}`}>
                <input
                  type="checkbox"
                  checked={on}
                  disabled={on && selected.length === 1}
                  onChange={() => toggle(p.id)}
                />
                <Avatar person={p} size={22} />
                <span>{p.name}</span>
              </label>
            </li>
          );
        })}
      </ul>
      <p className="owner-picker-hint">
        {selected.length > 1 ? `Split ${selected.length} ways` : "Tick several people to share it"}
      </p>
      <div className="owner-picker-actions">
        <button type="button" className="modal-btn-secondary" onClick={onClose}>Cancel</button>
        <button type="button" className="modal-btn-primary" onClick={() => { onChange(selected); onClose(); }}>
          Done
        </button>
      </div>
    </div>
  );
}

export default function TableeCart({
  tablee, cart, typing, isOpen, onClose, onRemoveLine, onSetOwners, onRemovePerson, onLock,
}) {
  const [picking, setPicking] = useState(null); // line key
  const bill = computeShares(cart, tablee.people, TAX_RATE, "own");
  const peopleById = new Map(tablee.people.map((p) => [p.id, p]));
  const pickingLine = cart.find((l) => l.key === picking);

  return (
    <aside id="cart-panel" className={`cart tablee-cart ${isOpen ? "cart--open" : ""}`} aria-hidden={!isOpen} inert={!isOpen}>
      <div className="cart-header">
        <h2>Table order</h2>
        <button type="button" className="cart-close-btn" aria-label="Close order panel" onClick={onClose}>✕</button>
      </div>

      <div className="tablee-sections">
        {bill.shares.map(({ person, items, subtotalCents }) => (
          <section key={person.id} className="tablee-section">
            <header className="tablee-section-head">
              <Avatar person={person} size={30} />
              <span className="tablee-section-name">{person.name}{person.isHost ? " (you)" : ""}</span>
              <span className={`tablee-status ${person.ready ? "tablee-status--ready" : ""}`}>
                {person.ready ? "Ready ✓" : typing[person.id] ? "Choosing…" : "Not ready"}
              </span>
              <span className="tablee-section-sub">{formatCents(subtotalCents)}</span>
              {!person.isHost && !tablee.locked && (
                <button
                  type="button"
                  className="tablee-section-remove"
                  aria-label={`Remove ${person.name} from the table`}
                  onClick={() => onRemovePerson(person.id)}
                >
                  Remove
                </button>
              )}
            </header>
            {items.length === 0 ? (
              <p className="tablee-choosing">
                {typing[person.id] ? `${person.name} is choosing…` : "Still choosing…"}
              </p>
            ) : (
              <ul className="cart-list">
                {items.map(({ line, ways, cents }) => (
                  <li key={line.key} className={`cart-item tablee-line ${ways > 1 ? "tablee-line--shared" : ""}`}>
                    <span className="cart-item-emoji">{line.emoji}</span>
                    <div className="cart-item-details">
                      <span className="cart-item-name">{line.name}</span>
                      <span className="cart-item-qty">
                        x{line.quantity}
                        {ways > 1 && <> · {fraction(ways)} · split {ways} ways</>}
                      </span>
                    </div>
                    <button
                      type="button"
                      className="tablee-owner-btn"
                      disabled={tablee.locked}
                      aria-label={`Assigned to ${line.owners.map((o) => peopleById.get(o)?.name).join(", ")}. Change`}
                      onClick={() => setPicking(line.key)}
                    >
                      <AvatarStack people={line.owners.map((o) => peopleById.get(o)).filter(Boolean)} />
                    </button>
                    <span className="cart-item-price">{formatCents(cents)}</span>
                    {!tablee.locked && (
                      <button
                        type="button"
                        className="remove-btn"
                        aria-label={`Remove ${line.name}`}
                        onClick={() => onRemoveLine(line.key)}
                      >
                        ✕
                      </button>
                    )}
                  </li>
                ))}
              </ul>
            )}
          </section>
        ))}
      </div>

      <p className="tablee-tip">Tip: tap the avatars on a dish to give it to someone else or share it.</p>

      <div className="cart-totals">
        <div className="cart-totals-row"><span>Subtotal</span><span>{formatCents(bill.subtotalCents)}</span></div>
        <div className="cart-totals-row"><span>{taxLabel()}</span><span>{formatCents(bill.taxCents)}</span></div>
        <div className="cart-totals-row total"><span>Total</span><span>{formatCents(bill.totalCents)}</span></div>
      </div>

      {!readiness(tablee.people).allReady && (
        <p className="tablee-not-ready">
          ⏳ {tablee.people.filter((p) => !p.ready).map((p) => (p.isHost ? "you" : p.name)).join(", ")}
          {" "}not ready yet. You can still lock, but they won't be able to add anything.
        </p>
      )}
      <button className="checkout-btn" disabled={cart.length === 0} onClick={onLock}>
        🔒 Lock the table &amp; pay
      </button>

      {pickingLine && (
        <OwnerPicker
          line={pickingLine}
          people={tablee.people}
          onChange={(owners) => onSetOwners(pickingLine.key, owners)}
          onClose={() => setPicking(null)}
        />
      )}
    </aside>
  );
}
