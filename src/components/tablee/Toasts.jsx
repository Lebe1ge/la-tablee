export default function Toasts({ toasts }) {
  return (
    <div className="toasts" role="status" aria-live="polite">
      {toasts.map((t) => (
        <div key={t.id} className="toast">
          {t.icon && <span className="toast-icon">{t.icon}</span>}
          {t.text}
        </div>
      ))}
    </div>
  );
}
