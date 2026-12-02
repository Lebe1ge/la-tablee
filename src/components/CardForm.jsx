// Card form shared by the solo payment and the Tablée payment.
export default function CardForm({ form, setForm }) {
  function handleNumberChange(e) {
    const digits = e.target.value.replace(/\D/g, "").slice(0, 16);
    const formatted = digits.replace(/(.{4})/g, "$1 ").trim();
    setForm((f) => ({ ...f, number: formatted }));
  }

  function handleExpiryChange(e) {
    const raw = e.target.value.replace(/\D/g, "").slice(0, 4);
    const formatted = raw.length > 2 ? raw.slice(0, 2) + "/" + raw.slice(2) : raw;
    setForm((f) => ({ ...f, expiry: formatted }));
  }

  return (
    <div className="card-form">
      <label className="card-label">
        Name on card
        <input
          className="card-input"
          type="text"
          placeholder="Jane Smith"
          value={form.name}
          onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
        />
      </label>
      <label className="card-label">
        Card number
        <input
          className="card-input"
          type="text"
          inputMode="numeric"
          placeholder="1234 5678 9012 3456"
          value={form.number}
          onChange={handleNumberChange}
        />
      </label>
      <div className="card-row">
        <label className="card-label">
          Expiry
          <input
            className="card-input"
            type="text"
            inputMode="numeric"
            placeholder="MM/YY"
            value={form.expiry}
            onChange={handleExpiryChange}
          />
        </label>
        <label className="card-label">
          CVV
          <input
            className="card-input"
            type="text"
            inputMode="numeric"
            placeholder="123"
            maxLength={4}
            value={form.cvv}
            onChange={(e) => setForm((f) => ({ ...f, cvv: e.target.value.replace(/\D/g, "").slice(0, 4) }))}
          />
        </label>
      </div>
    </div>
  );
}
