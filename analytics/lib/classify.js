export function referrerSource(referrer) {
  const value = String(referrer || "").toLowerCase();
  if (!value) return "directo";
  if (/instagram|l\.instagram/.test(value)) return "Instagram";
  if (/linkedin|lnkd\.in/.test(value)) return "LinkedIn";
  if (/whatsapp|wa\.me/.test(value)) return "WhatsApp";
  if (/facebook|fb\.com|l\.facebook/.test(value)) return "Facebook";
  if (/mail\.google|outlook|yahoo|proton|icloud/.test(value)) return "email";
  if (/google\./.test(value)) return "Google";
  if (/bollastudio\.com/.test(value)) return "bollastudio.com";
  try {
    return new URL(referrer).hostname.replace(/^www\./, "");
  } catch {
    return "otro";
  }
}

export function romeTime(ts) {
  return new Intl.DateTimeFormat("es-ES", {
    timeZone: "Europe/Rome",
    dateStyle: "short",
    timeStyle: "medium",
  }).format(new Date(ts));
}
