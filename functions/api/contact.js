// Contact form + Feedback / Bug button endpoint (free Cloudflare stack).
// 1. Checks the Turnstile spam token.  2. Saves the message to D1 (backup inbox).
// 3. Emails it to the founder's inbox via the statspuck-mailer Worker, with Reply-To set to the sender.
// Bindings (set on the Pages project): INBOX (D1), MAILER (service binding), TURNSTILE_SECRET (secret).

const KINDS = new Set(["contact", "feedback"]);
const MAX = { name: 120, email: 200, topic: 80, organization: 160, role: 120, message: 5000, page_url: 500 };

export async function onRequestPost(context) {
  const { request, env } = context;
  let body;
  try {
    body = await request.json();
  } catch {
    return json({ ok: false, error: "Something went wrong reading the form. Please try again." }, 400);
  }

  // Bots fill in the hidden "website" field; pretend it worked.
  if (body.website) return json({ ok: true });

  const clean = (key) => String(body[key] ?? "").trim().slice(0, MAX[key] ?? 200);
  const kind = KINDS.has(body.kind) ? body.kind : "contact";
  const data = {
    topic: clean("topic"),
    name: clean("name"),
    email: clean("email"),
    organization: clean("organization"),
    role: clean("role"),
    message: clean("message"),
    page_url: clean("page_url"),
  };
  if (data.message.length < 3) return json({ ok: false, error: "Please write a short message." }, 400);
  if (data.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.email)) return json({ ok: false, error: "That email address doesn't look right." }, 400);
  if (kind === "contact" && !data.email) return json({ ok: false, error: "Please add your email so we can reply." }, 400);

  const ip = request.headers.get("cf-connecting-ip") || "";
  const country = request.headers.get("cf-ipcountry") || "";
  const site = new URL(request.url).hostname;

  // Spam check (Cloudflare Turnstile).
  if (env.TURNSTILE_SECRET) {
    const form = new FormData();
    form.append("secret", env.TURNSTILE_SECRET);
    form.append("response", String(body.token || ""));
    if (ip) form.append("remoteip", ip);
    const verdict = await fetch("https://challenges.cloudflare.com/turnstile/v0/siteverify", { method: "POST", body: form })
      .then((r) => r.json())
      .catch(() => ({ success: false }));
    if (!verdict.success) return json({ ok: false, error: "Our spam check didn't go through. Please refresh the page and try again." }, 403);
  }

  // Save first, so nothing is lost even if the email fails.
  let id = null;
  if (env.INBOX) {
    const row = await env.INBOX.prepare(
      `INSERT INTO submissions (kind, topic, name, email, organization, role, message, page_url, user_agent, country, site)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?) RETURNING id`,
    )
      .bind(kind, data.topic, data.name, data.email, data.organization, data.role, data.message, data.page_url, (request.headers.get("user-agent") || "").slice(0, 300), country, site)
      .first()
      .catch(() => null);
    id = row ? row.id : null;
  }

  // Email notification runs in the background (waitUntil) so the visitor gets "sent" right away.
  // If the database save failed, the email is the only copy, so we wait for it instead.
  const notify = async () => {
    if (!env.MAILER) return false;
    const label = kind === "feedback" ? `Feedback: ${data.topic || "General"}` : `Contact: ${data.topic || "General"}`;
    const lines = [
      `${label}${site !== "statspuck.com" ? `  (sent from ${site})` : ""}`,
      "",
      data.name && `Name: ${data.name}`,
      data.email && `Email: ${data.email}`,
      data.organization && `Organization: ${data.organization}`,
      data.role && `Role: ${data.role}`,
      data.page_url && `Page: ${data.page_url}`,
      country && `Country: ${country}`,
      "",
      data.message,
      "",
      "—",
      data.email ? "Hit Reply to answer them directly." : "No email given, so this one can't be replied to.",
      id ? `Saved as message #${id} in the statspuck-inbox database.` : "",
    ].filter((line) => line !== false && line !== null && line !== undefined);
    const subject = `[StatsPuck] ${label}${data.name ? ` from ${data.name}` : ""}`;
    const res = await env.MAILER.fetch("https://mailer/send", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ subject, text: lines.join("\n"), replyTo: data.email || undefined }),
    }).catch(() => null);
    const emailed = !!(res && res.ok);
    if (emailed && id && env.INBOX) {
      await env.INBOX.prepare("UPDATE submissions SET emailed = 1 WHERE id = ?").bind(id).run().catch(() => null);
    }
    return emailed;
  };

  if (id) {
    context.waitUntil(notify());
    return json({ ok: true });
  }
  const emailed = await notify();
  if (!emailed) return json({ ok: false, error: "We couldn't send that right now. Please email info@statspuck.com instead." }, 502);
  return json({ ok: true });
}

export async function onRequest() {
  return json({ ok: false, error: "Method not allowed" }, 405);
}

function json(data, status = 200) {
  return new Response(JSON.stringify(data), { status, headers: { "content-type": "application/json", "cache-control": "no-store" } });
}
