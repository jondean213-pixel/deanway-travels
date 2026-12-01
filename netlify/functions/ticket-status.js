// DeanWay Travels — public ticket status lookup (LAYER C, ships with Layer B).
// Proxies a read-only status query to the Command Center Apps Script so the
// page never talks to Apps Script directly. No new secret: this is a
// client-side lookup by ticket number + email, the same pair the client
// already has. Mirrors netlify/functions/chat.js structure/error handling.
const COMMAND_CENTER_URL = "https://script.google.com/macros/s/AKfycbw_qVZWlqwZgmK0D1LeK-D8RJUQGmvRGDVgkzg2MDxKN5yT768-TuXmc0x6Fpc0Q_mu/exec";

export default async (req) => {
  if (req.method !== "GET") {
    return new Response(JSON.stringify({ error: "GET only" }), { status: 405 });
  }
  let url;
  try {
    url = new URL(req.url);
  } catch {
    return new Response(JSON.stringify({ error: "Bad request" }), { status: 400 });
  }
  const ticket = (url.searchParams.get("ticket") || "").trim();
  const email = (url.searchParams.get("email") || "").trim();
  if (!ticket || !email) {
    return new Response(
      JSON.stringify({ error: "Ticket number and email are both required" }),
      { status: 400 }
    );
  }
  const upstream =
    COMMAND_CENTER_URL +
    "?action=status&ticket=" + encodeURIComponent(ticket) +
    "&email=" + encodeURIComponent(email);
  try {
    const r = await fetch(upstream, { method: "GET" });
    const data = await r.json();
    if (!r.ok) {
      return new Response(JSON.stringify({ error: "Status lookup failed" }), { status: 502 });
    }
    return new Response(JSON.stringify(data), {
      headers: { "Content-Type": "application/json" },
    });
  } catch (e) {
    return new Response(JSON.stringify({ error: "Status lookup unreachable" }), { status: 502 });
  }
};
