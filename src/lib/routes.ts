export const dashboardPath = (role: string) => `/dashboard/${role}`;

// Accepts only paths on this site, so a login link cannot send people elsewhere
export function safeNextPath(next: string | null) {
  if (!next?.startsWith("/")) return null;

  const base = "http://same.site";
  const url = new URL(next, base);
  if (url.origin !== base || url.pathname.startsWith("//")) return null;
  return url.pathname + url.search;
}

// A full page load, so nothing the router cached while logged out is reused.
// "next" is read at this moment, which keeps the login page static
export function goAfterLogin(role: string) {
  const next = new URLSearchParams(window.location.search).get("next");
  window.location.replace(safeNextPath(next) ?? dashboardPath(role));
}
