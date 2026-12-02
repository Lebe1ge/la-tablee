// Card form helpers shared by the solo and Tablée payments.
export function isCardComplete(form) {
  return Boolean(
    form.name.trim() &&
    form.number.replace(/\s/g, "").length === 16 &&
    form.expiry.length === 5 &&
    form.cvv.length >= 3
  );
}

export const EMPTY_CARD = { name: "", number: "", expiry: "", cvv: "" };

