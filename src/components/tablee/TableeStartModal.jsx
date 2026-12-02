import { useState } from "react";
import QrCode from "./QrCode";
import Avatar from "./Avatar";
import TableeOnboarding from "./TableeOnboarding";
import { isValidName, MAX_PEOPLE, MAX_NAME_LENGTH, track } from "../../utils/tablee";
import { hasSeenOnboarding, markOnboardingSeen, shareLinks } from "../../utils/onboarding";

const canNativeShare = () => typeof navigator !== "undefined" && typeof navigator.share === "function";

export default function TableeStartModal({ tablee, onStart, onAddGuest, onSimulate, simulated, onClose }) {
  const [name, setName] = useState("");
  const [guestName, setGuestName] = useState("");
  const [copied, setCopied] = useState(false);
  const [onboarding, setOnboarding] = useState(() => !tablee && !hasSeenOnboarding());

  const link = tablee ? `roofood.app/t/${tablee.code}` : "";
  const url = `https://${link}`;
  const host = tablee?.people.find((p) => p.isHost);
  const share = tablee ? shareLinks(url, host?.name ?? "A friend") : null;

  function finishOnboarding() {
    markOnboardingSeen();
    setOnboarding(false);
    track("tablee_onboarding_done");
  }

  async function nativeShare() {
    track("tablee_link_shared", { channel: "native" });
    try {
      await navigator.share({ title: "Join my Tablée", text: share.text, url });
    } catch {
      /* the user closed the share sheet */
    }
  }

  function downloadQr() {
    const svg = document.querySelector(".tablee-share .qr");
    if (!svg) return;
    const blob = new Blob([new XMLSerializer().serializeToString(svg)], { type: "image/svg+xml" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = `tablee-${tablee.code}.svg`;
    a.click();
    URL.revokeObjectURL(a.href);
    track("tablee_link_shared", { channel: "qr_download" });
  }
  const full = tablee && tablee.people.length >= MAX_PEOPLE;

  async function copyLink() {
    try {
      await navigator.clipboard.writeText(url);
    } catch {
      /* clipboard may be blocked: the feedback is still shown in the prototype */
    }
    setCopied(true);
    track("tablee_link_shared", { channel: "copy" });
    setTimeout(() => setCopied(false), 1500);
  }

  function addGuest(e) {
    e.preventDefault();
    if (!isValidName(guestName) || full) return;
    onAddGuest(guestName);
    setGuestName("");
  }

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal tablee-modal" onClick={(e) => e.stopPropagation()}>
        {!tablee && onboarding ? (
          <TableeOnboarding onDone={finishOnboarding} />
        ) : !tablee ? (
          <form
            className="modal-step"
            onSubmit={(e) => { e.preventDefault(); if (isValidName(name)) onStart(name); }}
          >
            <div className="tablee-hero" aria-hidden="true">🍽️</div>
            <h2 className="modal-title">Start a Tablée</h2>
            <p className="tablee-lead">
              Order together, everyone picks their own dishes, and each person pays exactly their share.
              No more chasing friends for money.
            </p>
            <button type="button" className="tablee-replay" onClick={() => setOnboarding(true)}>
              ▶ How it works
            </button>
            <label className="card-label">
              Your first name
              <input
                className="card-input"
                autoFocus
                maxLength={MAX_NAME_LENGTH + 5}
                placeholder="Alex"
                value={name}
                onChange={(e) => setName(e.target.value)}
              />
            </label>
            <div className="modal-actions tablee-actions">
              <button type="button" className="modal-btn-secondary" onClick={onClose}>Cancel</button>
              <button type="submit" className="modal-btn-primary" disabled={!isValidName(name)}>
                Open the table
              </button>
            </div>
          </form>
        ) : (
          <div className="modal-step">
            <h2 className="modal-title">Invite your friends</h2>
            <div className="tablee-share">
              <QrCode code={tablee.code} />
              <div className="tablee-share-side">
                <span className="tablee-share-hint">Scan or share the link, no app or account needed.</span>
                <div className="tablee-link">
                  <span className="tablee-link-text">{link}</span>
                  <button type="button" className="tablee-copy" onClick={copyLink}>
                    {copied ? "Copied!" : "Copy link"}
                  </button>
                </div>
                <div className="share-buttons" aria-label="Share the invitation">
                  <a className="share-btn share-btn--wa" href={share.whatsapp} target="_blank" rel="noreferrer"
                    onClick={() => track("tablee_link_shared", { channel: "whatsapp" })}>
                    <span aria-hidden="true">💬</span> WhatsApp
                  </a>
                  <a className="share-btn" href={share.sms} onClick={() => track("tablee_link_shared", { channel: "sms" })}>
                    <span aria-hidden="true">📱</span> SMS
                  </a>
                  <a className="share-btn" href={share.email} onClick={() => track("tablee_link_shared", { channel: "email" })}>
                    <span aria-hidden="true">✉️</span> Email
                  </a>
                  {canNativeShare() && (
                    <button type="button" className="share-btn" onClick={nativeShare}>
                      <span aria-hidden="true">⤴️</span> More
                    </button>
                  )}
                  <button type="button" className="share-btn" onClick={downloadQr}>
                    <span aria-hidden="true">⬇️</span> QR code
                  </button>
                </div>
                <div className="tablee-people" aria-label="At the table">
                  {tablee.people.map((p) => (
                    <span key={p.id} className="tablee-people-item avatar-pop">
                      <Avatar person={p} size={30} />
                      <span>{p.name}{p.isHost ? " (you)" : ""}</span>
                    </span>
                  ))}
                </div>
              </div>
            </div>

            <form className="tablee-add-guest" onSubmit={addGuest}>
              <input
                className="card-input"
                placeholder={full ? `Table is full (${MAX_PEOPLE})` : "Add someone by name"}
                value={guestName}
                maxLength={MAX_NAME_LENGTH + 5}
                disabled={full}
                onChange={(e) => setGuestName(e.target.value)}
              />
              <button type="submit" className="modal-btn-secondary" disabled={full || !isValidName(guestName)}>
                Add
              </button>
            </form>

            <div className="modal-actions tablee-actions">
              {!simulated && (
                <button type="button" className="modal-btn-secondary" onClick={onSimulate} disabled={full}>
                  ✨ Simulate friends
                </button>
              )}
              <button type="button" className="modal-btn-primary" onClick={onClose}>
                Start ordering
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
