import Avatar from "./Avatar";
import { countDishesOf } from "../../utils/tablee";

export default function TableeBar({ tablee, cart, typing, onActAs, onInvite, onLeave }) {
  return (
    <div className="tablee-bar" role="region" aria-label="Your Tablée">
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
                className={`tablee-person ${active ? "tablee-person--active" : ""} avatar-pop`}
                aria-pressed={active}
                disabled={tablee.locked}
                onClick={() => onActAs(p.id)}
              >
                <Avatar person={p} size={26} />
                <span className="tablee-person-name">{p.name}</span>
                {typing[p.id] ? (
                  <span className="tablee-typing" aria-label={`${p.name} is choosing`}>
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
          <button type="button" className="tablee-bar-btn" onClick={onInvite}>+ Invite</button>
        )}
        <button type="button" className="tablee-bar-btn tablee-bar-btn--ghost" onClick={onLeave}>Leave</button>
      </div>
    </div>
  );
}
