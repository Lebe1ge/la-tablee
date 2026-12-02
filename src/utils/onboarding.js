// First-time discovery of La Tablée (spec US9). Stored in localStorage so it shows once per device.
const SEEN_KEY = "tablee.onboardingSeen";
const COACHMARK_KEY = "tablee.coachmarkDismissed";

function read(key) {
  try {
    return window.localStorage.getItem(key) === "1";
  } catch {
    return false;
  }
}

function write(key) {
  try {
    window.localStorage.setItem(key, "1");
  } catch {
    /* private mode: the onboarding simply shows again */
  }
}

export const hasSeenOnboarding = () => read(SEEN_KEY);
export const markOnboardingSeen = () => write(SEEN_KEY);
export const isCoachmarkDismissed = () => read(COACHMARK_KEY);
export const dismissCoachmark = () => write(COACHMARK_KEY);

// Share targets for the table link (spec US10).
export function shareLinks(url, hostName) {
  const text = `${hostName} invites you to a Tablée on roofood 🍽️ Pick your dishes, pay only your share: ${url}`;
  const encoded = encodeURIComponent(text);
  return {
    whatsapp: `https://wa.me/?text=${encoded}`,
    sms: `sms:?&body=${encoded}`,
    email: `mailto:?subject=${encodeURIComponent("Join my Tablée on roofood")}&body=${encoded}`,
    text,
  };
}
