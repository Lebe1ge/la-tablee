import Avatar from "./Avatar";
import { countDishesOf, readiness } from "../../utils/tablee";

export default function TableeBar({ tablee, cart, typing, onActAs, onToggleReady, onInvite, onLock, onLeave }) {
  const { ready, total, allReady } = readiness(tablee.people);
  const acting = tablee.people.find((p) => p.id === tablee.actingAs);
  const actingLabel = acting?.isHost ? "I'm done" : `${acting?.name} is done`;

  return (
    <div className={`tablee-bar ${allReady && !tablee.locked ? "tablee-bar--all-ready" : ""}`} role="region" aria-label="Your Tablée">
      <div className="tablee-bar-left">
        <span className="tablee-bar-title">🍽️ Tablée <b>{tablee.code}</b></span>
        <span className="tablee-bar-sep" />
        <span className="tablee-bar-label">{tablee.locked ? "Table locked" : "Ordering as"}</span>
        <div className="tablee-bar-people">
          {tablee.people.map((p) => {
            const active = p.id === tablee.actingAs;
            const count = countDishesOf(cart, p.id);
            return (
              <button
                key={p.id}
                type="button"
                className={`tablee-person ${active ? "tablee-person--active" : ""} ${p.ready ? "tablee-person--ready" : ""} avatar-pop`}
                aria-pressed={active}
                aria-label={`${p.name}, ${p.ready ? "ready" : typing[p.id] ? "choosing" : "not ready yet"}, ${count} dish${count === 1 ? "" : "es"}`}
                disabled={tablee.locked}
                onClick={() => onActAs(p.id)}
              >
                <span className="tablee-person-avatar">
                  <Avatar person={p} size={26} />
                  {p.ready && <span className="tablee-ready-check" aria-hidden="true">✓</span>}
                </span>
                <span className="tablee-person-name">{p.name}</span>
                {typing[p.id] ? (
                  <span className="tablee-typing" aria-hidden="true">
                    <i /><i /><i />
                  </span>
                ) : (
                  count > 0 && <span className="tablee-person-count">{count}</span>
                )}
              </button>
            );
          })}
        </div>
      </div>
      <div className="tablee-bar-right">
        {!tablee.locked && (
          <>
            <span className={`tablee-ready-count ${allReady ? "tablee-ready-count--all" : ""}`} aria-live="polite">
              {allReady ? "Everyone's ready!" : `${ready}/${total} ready`}
            </span>
            <button
              type="button"
              className={`tablee-bar-btn ${acting?.ready ? "tablee-bar-btn--ghost" : "tablee-bar-btn--light"}`}
              onClick={() => onToggleReady(tablee.actingAs)}
            >
              {acting?.ready ? "Edit order" : `✓ ${actingLabel}`}
            </button>
            {allReady ? (
              <button type="button" className="tablee-bar-btn tablee-bar-btn--go" onClick={onLock} disabled={cart.length === 0}>
                🔒 Lock &amp; pay
              </button>
            ) : (
              <button type="button" className="tablee-bar-btn tablee-bar-btn--ghost" onClick={onInvite}>+ Invite</button>
            )}
          </>
        )}
        <button type="button" className="tablee-bar-btn tablee-bar-btn--ghost" onClick={onLeave}>Leave</button>
      </div>
    </div>
  );
}
