import { useState, useEffect, useRef } from "react";
import { dishes, deliveryInfo } from "./data";
import Menu from "./components/Menu";
import Cart from "./components/Cart";
import PaymentModal from "./components/PaymentModal";
import TableeStartModal from "./components/tablee/TableeStartModal";
import TableeBar from "./components/tablee/TableeBar";
import TableeCart from "./components/tablee/TableeCart";
import TableePayModal from "./components/tablee/TableePayModal";
import Toasts from "./components/tablee/Toasts";
import { addToCart as addItem, cartItemCount } from "./utils/cartQuantity";
import { removeFromCart as removeItem } from "./utils/removeFromCart";
import {
  createPerson, addPerson, generateTableCode, assignCartTo, addTableeItem, removeTableeLine,
  setOwners, removePerson, toSoloCart, countDishesOf, setReady, readiness, MAX_PEOPLE, track,
} from "./utils/tablee";
import { hasSeenOnboarding, isCoachmarkDismissed, dismissCoachmark } from "./utils/onboarding";
import "./App.css";

// Simulated friends for user tests on a single device (spec US2).
const SIMULATED_GUESTS = [
  { name: "Léa", dishIds: [4, 12] },
  { name: "Sam", dishIds: [5, 3] },
  { name: "Inès", dishIds: [8, 10] },
];

export default function App() {
  const [cart, setCart] = useState([]);
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [showPayment, setShowPayment] = useState(false);
  const [cartOpen, setCartOpen] = useState(false);

  // La Tablée
  const [tablee, setTablee] = useState(null); // { code, people, actingAs, locked }
  const [showTableeModal, setShowTableeModal] = useState(false);
  const [simulated, setSimulated] = useState(false);
  const [typing, setTyping] = useState({});
  const [toasts, setToasts] = useState([]);
  const [coachmark, setCoachmark] = useState(() => !isCoachmarkDismissed() && !hasSeenOnboarding());
  const timers = useRef([]);
  const pendingGuests = useRef(new Set());
  const toastId = useRef(0);

  useEffect(() => {
    if (!cartOpen) return;
    const onKeyDown = (e) => { if (e.key === "Escape") setCartOpen(false); };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [cartOpen]);

  useEffect(() => () => timers.current.forEach(clearTimeout), []);

  function toast(text, icon) {
    toastId.current += 1;
    const id = toastId.current;
    setToasts((cur) => [...cur, { id, text, icon }]);
    setTimeout(() => setToasts((cur) => cur.filter((t) => t.id !== id)), 3200);
  }

  function later(ms, fn) {
    timers.current.push(setTimeout(fn, ms));
  }

  function stopSimulation() {
    timers.current.forEach(clearTimeout);
    timers.current = [];
    setTyping({});
    const late = [...pendingGuests.current];
    pendingGuests.current = new Set();
    return late;
  }

  // ---- Solo cart (unchanged behaviour) ----
  function addToCart(dish) {
    if (tablee) {
      if (tablee.locked) return;
      setCart((c) => addTableeItem(c, dish, tablee.actingAs));
      // Adding a dish means you are still choosing.
      setTablee((t) => ({ ...t, people: setReady(t.people, t.actingAs, false) }));
      return;
    }
    setCart(addItem(cart, dish));
  }

  function removeFromCart(id) {
    setCart(removeItem(cart, id));
  }

  // ---- Tablée actions ----
  function startTablee(name) {
    const host = createPerson(name, [], { isHost: true });
    const code = generateTableCode();
    setTablee({ code, people: [host], actingAs: host.id, locked: false });
    setCart((c) => assignCartTo(c, host.id));
    track("tablee_started", { code, cartLines: cart.length });
  }

  function addGuest(name, id) {
    setTablee((t) => {
      if (!t || t.people.length >= MAX_PEOPLE) return t;
      return { ...t, people: addPerson(t.people, name, id) };
    });
    track("tablee_guest_joined", { name });
  }

  function addManualGuest(name) {
    addGuest(name);
    toast(`${name.trim()} joined the table`, "👋");
  }

  function simulateFriends() {
    setSimulated(true);
    setShowTableeModal(false);
    const code = tablee.code;
    SIMULATED_GUESTS.forEach((guest, i) => {
      const id = `sim-${guest.name}-${code}`;
      const joinAt = 700 + i * 1900;
      pendingGuests.current.add(guest.name);
      later(joinAt, () => {
        addGuest(guest.name, id);
        toast(`${guest.name} joined the table`, "👋");
        setTyping((t) => ({ ...t, [id]: true }));
      });
      guest.dishIds.forEach((dishId, k) => {
        later(joinAt + 1600 + k * 1300, () => {
          const dish = dishes.find((d) => d.id === dishId);
          setCart((c) => addTableeItem(c, dish, id));
          if (k === guest.dishIds.length - 1) {
            setTyping((t) => ({ ...t, [id]: false }));
            pendingGuests.current.delete(guest.name);
            later(900, () => markReady(id, true));
          }
        });
      });
    });
  }

  function markReady(personId, ready) {
    setTablee((t) => {
      if (!t || !t.people.some((p) => p.id === personId)) return t;
      return { ...t, people: setReady(t.people, personId, ready) };
    });
  }

  // Toasts follow the readiness changes (kept out of the state updater so they fire once).
  const readyIds = tablee ? tablee.people.filter((p) => p.ready).map((p) => p.id).join(",") : "";
  const prevReady = useRef("");
  useEffect(() => {
    const before = new Set(prevReady.current.split(",").filter(Boolean));
    prevReady.current = readyIds;
    if (!tablee || tablee.locked) return;
    const newlyReady = tablee.people.filter((p) => p.ready && !before.has(p.id));
    newlyReady.forEach((p) => {
      toast(`${p.isHost ? "You are" : `${p.name} is`} ready`, "✅");
      track("tablee_person_ready", { name: p.name });
    });
    if (newlyReady.length > 0 && readiness(tablee.people).allReady) {
      toast("Everyone's ready, you can lock the table", "🔒");
    }
  }, [readyIds]); // eslint-disable-line react-hooks/exhaustive-deps

  function lockTable() {
    const late = stopSimulation();
    late.forEach((name) => toast(`${name} was too late, the table is locked`, "⏰"));
    setTablee((t) => ({ ...t, locked: true }));
    setCartOpen(false);
    setShowPayment(true);
    track("tablee_locked", { people: tablee.people.length, lines: cart.length });
  }

  function unlockTable() {
    setShowPayment(false);
    setTablee((t) => ({ ...t, locked: false }));
  }

  function leaveTablee() {
    stopSimulation();
    setCart((c) => toSoloCart(c));
    setTablee(null);
    setSimulated(false);
    toast("You left the Tablée, your cart is kept", "👋");
  }

  function kickPerson(personId) {
    const person = tablee.people.find((p) => p.id === personId);
    const host = tablee.people.find((p) => p.isHost);
    if (countDishesOf(cart, personId) > 0) toast(`${person.name}'s dishes moved to you`, "↩️");
    setCart((c) => removePerson(c, personId, host.id));
    setTablee((t) => ({
      ...t,
      people: t.people.filter((p) => p.id !== personId),
      actingAs: t.actingAs === personId ? host.id : t.actingAs,
    }));
  }

  function changeOwners(key, owners) {
    setCart((c) => setOwners(c, key, owners));
    track("tablee_item_assigned", { shared: owners.length > 1, ways: owners.length });
  }

  function finishTablee() {
    setShowPayment(false);
    setCart([]);
    setTablee(null);
    setSimulated(false);
  }

  const cartCount = cartItemCount(cart);
  const acting = tablee?.people.find((p) => p.id === tablee.actingAs);

  return (
    <div className="app">
      <header className="app-header">
        <div style={{display:"flex",alignItems:"center",gap:"12px"}}>
          <img src={`${import.meta.env.BASE_URL}deliveroo-logo.png`} alt="Deliveroo" height="36" />
          <h1>roo<span style={{color:"#1a271f"}}>food</span></h1>
          <span className="delivery-eta">
            <span className="eta-dot" />
            <span className="eta-icon">🛵</span>
            Delivery in {deliveryInfo.etaMin}–{deliveryInfo.etaMax} min
          </span>
        </div>
        <div className="header-actions">
          {!tablee && (
            <div className="tablee-start-wrap">
              <button
                type="button"
                className="tablee-start-btn"
                onClick={() => { setCoachmark(false); dismissCoachmark(); setShowTableeModal(true); }}
              >
                🍽️ Start a Tablée
                {!hasSeenOnboarding() && <span className="tablee-new-badge">NEW</span>}
              </button>
              {coachmark && (
                <div className="coachmark" role="dialog" aria-label="New feature">
                  <span className="coachmark-emoji" aria-hidden="true">🥳</span>
                  <div className="coachmark-body">
                    <strong>New: order with friends</strong>
                    <span>Everyone picks their dishes and pays exactly their share.</span>
                    <div className="coachmark-actions">
                      <button
                        type="button"
                        className="coachmark-try"
                        onClick={() => { setCoachmark(false); dismissCoachmark(); setShowTableeModal(true); }}
                      >
                        Try it
                      </button>
                      <button
                        type="button"
                        className="coachmark-later"
                        onClick={() => { setCoachmark(false); dismissCoachmark(); }}
                      >
                        Later
                      </button>
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}
          <button
            type="button"
            className="cart-badge-wrapper"
            aria-label="Your order"
            aria-expanded={cartOpen}
            aria-controls="cart-panel"
            onClick={() => setCartOpen((open) => !open)}
          >
            <span className="cart-icon">🛒</span>
            {cartCount > 0 && <span key={cartCount} className="cart-badge cart-badge--bump">{cartCount}</span>}
          </button>
        </div>
      </header>

      {tablee && (
        <TableeBar
          tablee={tablee}
          cart={cart}
          typing={typing}
          onActAs={(id) => setTablee((t) => ({ ...t, actingAs: id }))}
          onToggleReady={(id) => markReady(id, !tablee.people.find((p) => p.id === id)?.ready)}
          onInvite={() => setShowTableeModal(true)}
          onLock={lockTable}
          onLeave={leaveTablee}
        />
      )}

      <main className="app-main">
        <Menu
          dishes={dishes}
          selectedCategory={selectedCategory}
          onCategoryChange={setSelectedCategory}
          onAddToCart={addToCart}
          addLabel={tablee ? (tablee.locked ? "Table locked" : `Add for ${acting?.isHost ? "me" : acting?.name}`) : "Add to cart"}
          addDisabled={Boolean(tablee?.locked)}
        />
      </main>
      <div
        className={`cart-backdrop ${cartOpen ? "cart-backdrop--visible" : ""}`}
        aria-hidden="true"
        onClick={() => setCartOpen(false)}
      />
      {tablee ? (
        <TableeCart
          tablee={tablee}
          cart={cart}
          typing={typing}
          isOpen={cartOpen}
          onClose={() => setCartOpen(false)}
          onRemoveLine={(key) => setCart((c) => removeTableeLine(c, key))}
          onSetOwners={changeOwners}
          onRemovePerson={kickPerson}
          onLock={lockTable}
        />
      ) : (
        <Cart
          cart={cart}
          isOpen={cartOpen}
          onClose={() => setCartOpen(false)}
          onRemove={removeFromCart}
          onCheckout={() => { setCartOpen(false); setShowPayment(true); }}
        />
      )}

      {showTableeModal && (
        <TableeStartModal
          tablee={tablee}
          simulated={simulated}
          onStart={startTablee}
          onAddGuest={addManualGuest}
          onSimulate={simulateFriends}
          onClose={() => setShowTableeModal(false)}
        />
      )}

      {showPayment && !tablee && (
        <PaymentModal
          cart={cart}
          onClose={() => setShowPayment(false)}
          onSuccess={() => { setCart([]); setShowPayment(false); }}
        />
      )}
      {showPayment && tablee && (
        <TableePayModal tablee={tablee} cart={cart} onBack={unlockTable} onDone={finishTablee} />
      )}

      <Toasts toasts={toasts} />
    </div>
  );
}
