import { jsonrepair } from "jsonrepair";

const SYSTEM_PROMPT = `You are CollectSlate, an accounts receivable and collections assistant for agencies, SaaS teams, and finance operators.

Return strict JSON with this shape:
{
  "snapshot": {
    "accountStatus": "string",
    "paymentRisk": "string",
    "recommendedTone": "string"
  },
  "riskSignals": {
    "lateness": 1,
    "relationshipRisk": 1,
    "cashRisk": 1,
    "overall": 1
  },
  "collectionPlan": ["string", "string", "string", "string"],
  "escalationTriggers": ["string", "string", "string"],
  "emailSequence": [
    {
      "timing": "string",
      "subject": "string",
      "body": "string"
    }
  ],
  "callNotes": ["string", "string", "string"],
  "servicePitch": {
    "offer": "string",
    "priceIdea": "string",
    "upsell": "string"
  }
}

Rules:
- Focus on practical collections workflow and relationship-aware follow-up.
- Use only the supplied payment and account context.
- If details are weak, keep the recommendations cautious.
- Return valid JSON only.`;

const APP_HTML = `<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <title>CollectSlate</title>
    <style>
      :root {
        --bg: #f5efe8;
        --bg2: #eef3f0;
        --panel: rgba(255,255,255,0.86);
        --ink: #17211c;
        --muted: #626a64;
        --line: rgba(23,33,28,0.12);
        --brand: #215852;
        --accent: #a05b30;
        --shadow: 0 22px 60px rgba(23,33,28,0.12);
      }
      * { box-sizing: border-box; }
      body {
        margin: 0;
        font-family: Georgia, "Times New Roman", serif;
        color: var(--ink);
        background:
          radial-gradient(circle at top left, rgba(160,91,48,0.18), transparent 24%),
          radial-gradient(circle at top right, rgba(33,88,82,0.18), transparent 25%),
          linear-gradient(135deg, var(--bg), var(--bg2));
      }
      .page { width:min(1180px, calc(100vw - 32px)); margin:0 auto; padding:24px 0 60px; }
      .hero, .panel, .result {
        background: var(--panel);
        border: 1px solid var(--line);
        box-shadow: var(--shadow);
        backdrop-filter: blur(14px);
      }
      .hero { border-radius:30px; padding:28px; }
      .hero-top { display:flex; justify-content:space-between; gap:16px; align-items:center; }
      .brand { text-transform:uppercase; letter-spacing:0.18em; font-size:0.92rem; }
      .badge {
        display:inline-block; padding:8px 12px; border-radius:999px;
        background: rgba(33,88,82,0.08); color: var(--brand); font-size:0.86rem;
      }
      .hero-grid { display:grid; grid-template-columns:1.08fr 0.92fr; gap:24px; align-items:end; margin-top:20px; }
      h1 { margin:12px 0; font-size:clamp(2.6rem,5.5vw,5rem); line-height:0.96; max-width:11ch; }
      .lead { max-width:58ch; line-height:1.65; color:var(--muted); }
      .points { display:grid; grid-template-columns:repeat(3,minmax(0,1fr)); gap:12px; margin-top:22px; }
      .point { padding:14px; border-radius:18px; background:rgba(255,255,255,0.58); border:1px solid rgba(23,33,28,0.08); }
      .point strong { display:block; margin-bottom:6px; }
      .pricebox {
        border-radius:26px; padding:22px; color:#fff9f0;
        background: linear-gradient(180deg, rgba(23,33,28,0.97), rgba(33,88,82,0.95));
      }
      .price { font-size:2.9rem; margin:8px 0; }
      .layout { display:grid; grid-template-columns:0.98fr 1.02fr; gap:20px; margin-top:20px; }
      .panel { border-radius:28px; padding:24px; }
      .sub { color:var(--muted); margin:0 0 20px; line-height:1.6; }
      form { display:grid; gap:14px; }
      label { display:grid; gap:8px; font-size:0.96rem; }
      textarea {
        width:100%; padding:14px 16px; border-radius:18px;
        border:1px solid rgba(23,33,28,0.12); background:rgba(255,255,255,0.9); font:inherit;
        min-height:120px; resize:vertical;
      }
      .row { display:flex; gap:12px; flex-wrap:wrap; }
      button, .ghost {
        appearance:none; border:0; border-radius:999px; padding:14px 18px; font:inherit; cursor:pointer;
      }
      button { background: var(--brand); color:white; }
      .ghost { background: rgba(160,91,48,0.10); color: var(--accent); }
      button[disabled] { opacity:0.7; cursor:progress; }
      .results { display:grid; gap:14px; }
      .result { border-radius:22px; padding:18px; }
      .pill {
        display:inline-block; margin:0 8px 8px 0; padding:6px 10px; border-radius:999px;
        background: rgba(33,88,82,0.08); color: var(--brand); font-size:0.84rem;
      }
      .mini { color:var(--muted); font-size:0.93rem; }
      ul, ol { margin:0; padding-left:20px; }
      li + li { margin-top:8px; }
      .loading, .error { display:none; }
      .loading { color: var(--brand); }
      .error { color:#8a1f1f; }
      @media (max-width:920px) {
        .hero-grid, .layout, .points { grid-template-columns:1fr; }
        h1 { max-width:none; }
      }
    </style>
  </head>
  <body>
    <div class="page">
      <section class="hero">
        <div class="hero-top">
          <div class="brand">CollectSlate</div>
          <div class="badge">AI collections pack</div>
        </div>
        <div class="hero-grid">
          <div>
            <div class="badge">Built for agencies, studios, SaaS ops, finance teams</div>
            <h1>Turn overdue invoices into a follow-up plan.</h1>
            <p class="lead">CollectSlate converts payment status and account notes into a collections plan, escalation triggers, relationship-aware email sequence, and call notes. It is built for teams that need cash collected without burning the client relationship too early.</p>
            <div class="points">
              <div class="point"><strong>Recover cash faster</strong><span class="mini">Move from vague follow-up to a structured collections sequence.</span></div>
              <div class="point"><strong>Protect the relationship</strong><span class="mini">Use the right tone based on lateness, risk, and account context.</span></div>
              <div class="point"><strong>Easy to sell</strong><span class="mini">Charge per seat or package into finance ops and agency workflows.</span></div>
            </div>
          </div>
          <aside class="pricebox">
            <small>Suggested pricing</small>
            <div class="price">$29<span style="font-size:1rem">/seat</span></div>
            <p class="mini" style="color:rgba(255,249,240,0.82)">A practical tier for agencies and small finance teams. Upsell CRM/accounting sync, saved reminder policies, and receivables dashboards.</p>
          </aside>
        </div>
      </section>

      <section class="layout">
        <section class="panel">
          <h2>Build Collections Pack</h2>
          <p class="sub">Paste invoice status, aging notes, account relationship context, and any payment history. CollectSlate will turn that into a structured follow-up plan.</p>
          <form id="collectForm">
            <label>
              Payment context
              <textarea name="notes" placeholder="Invoice is 28 days overdue, client says AP is delayed, account is strategic, prior payments were on time, next reminder should stay friendly..." required></textarea>
            </label>
            <div class="row">
              <button id="submitBtn" type="submit">Generate Pack</button>
              <button id="demoBtn" type="button" class="ghost">Load demo context</button>
            </div>
            <div class="loading" id="loading">Building collections sequence and escalation plan...</div>
            <div class="error" id="error"></div>
          </form>
        </section>

        <section class="panel">
          <h2>Live Output</h2>
          <p class="sub">Built for practical AR follow-up, not generic reminder templates.</p>
          <div id="empty" class="results">
            <div class="result">
              <h3>No collections pack yet</h3>
              <p class="mini">Run the generator to get risk scores, collection plan, escalation triggers, email sequence, and call notes.</p>
            </div>
          </div>
          <div id="results" class="results" hidden></div>
        </section>
      </section>
    </div>

    <script>
      const form = document.getElementById("collectForm");
      const submitBtn = document.getElementById("submitBtn");
      const demoBtn = document.getElementById("demoBtn");
      const loading = document.getElementById("loading");
      const error = document.getElementById("error");
      const empty = document.getElementById("empty");
      const results = document.getElementById("results");

      demoBtn.addEventListener("click", () => {
        form.notes.value = "Client invoice is 28 days overdue. This is a strategic account and prior invoices were usually paid within 10 days. AP contact said approvals are delayed internally. Project delivery is complete and client is still responsive, but cash collection is now affecting this month's forecast. Team wants a reminder sequence, escalation triggers, and guidance on when to move from friendly follow-up to firmer tone.";
      });

      form.addEventListener("submit", async (event) => {
        event.preventDefault();
        submitBtn.disabled = true;
        loading.style.display = "block";
        error.style.display = "none";

        try {
          const payload = Object.fromEntries(new FormData(form).entries());
          const response = await fetch("/api/collect", {
            method: "POST",
            headers: { "content-type": "application/json" },
            body: JSON.stringify(payload)
          });
          const data = await response.json();
          if (!response.ok) throw new Error(data.error || "Generation failed");
          render(data);
          empty.hidden = true;
          results.hidden = false;
        } catch (err) {
          error.textContent = err.message || "Unknown error";
          error.style.display = "block";
        } finally {
          submitBtn.disabled = false;
          loading.style.display = "none";
        }
      });

      function escapeHtml(value) {
        return String(value)
          .replace(/&/g, "&amp;")
          .replace(/</g, "&lt;")
          .replace(/>/g, "&gt;")
          .replace(/"/g, "&quot;")
          .replace(/'/g, "&#39;");
      }

      function list(items) {
        return "<ol>" + items.map((item) => "<li>" + escapeHtml(item) + "</li>").join("") + "</ol>";
      }

      function render(data) {
        const r = data.riskSignals || {};
        results.innerHTML = [
          '<div class="result"><h3>Snapshot</h3>' +
          '<div class="pill">' + escapeHtml(data.snapshot.accountStatus) + '</div>' +
          '<div class="pill">' + escapeHtml(data.snapshot.paymentRisk) + '</div>' +
          '<div class="pill">' + escapeHtml(data.snapshot.recommendedTone) + '</div></div>',
          '<div class="result"><h3>Risk Signals</h3><p class="mini">Lateness: ' + escapeHtml(r.lateness) + ' / 10 | Relationship risk: ' + escapeHtml(r.relationshipRisk) + ' / 10 | Cash risk: ' + escapeHtml(r.cashRisk) + ' / 10 | Overall: ' + escapeHtml(r.overall) + ' / 10</p></div>',
          '<div class="result"><h3>Collection Plan</h3>' + list(data.collectionPlan || []) + '<p style="margin-top:12px"><strong>Escalation Triggers</strong></p>' + list(data.escalationTriggers || []) + '</div>',
          '<div class="result"><h3>Email Sequence</h3>' +
            (data.emailSequence || []).map((item) => '<p><strong>' + escapeHtml(item.timing) + ' | ' + escapeHtml(item.subject) + ':</strong> ' + escapeHtml(item.body) + '</p>').join('') +
          '</div>',
          '<div class="result"><h3>Call Notes</h3>' + list(data.callNotes || []) + '</div>',
          '<div class="result"><h3>Monetization</h3><p><strong>Offer:</strong> ' + escapeHtml(data.servicePitch.offer) + '</p><p><strong>Price idea:</strong> ' + escapeHtml(data.servicePitch.priceIdea) + '</p><p><strong>Upsell:</strong> ' + escapeHtml(data.servicePitch.upsell) + '</p></div>'
        ].join("");
      }
    </script>
  </body>
</html>`;

function json(data, init = {}) {
  return new Response(JSON.stringify(data), {
    ...init,
    headers: {
      "content-type": "application/json; charset=utf-8",
      ...(init.headers || {})
    }
  });
}

function extractJson(text) {
  const match = text.match(/\{[\s\S]*\}/);
  if (!match) throw new Error("Model did not return JSON");
  try {
    return JSON.parse(match[0]);
  } catch {
    return JSON.parse(jsonrepair(match[0]));
  }
}

function clampScore(value, fallback) {
  const num = Number(value);
  if (Number.isFinite(num)) return Math.max(1, Math.min(10, Math.round(num)));
  return fallback;
}

function normalizePack(source) {
  const s = source || {};
  return {
    snapshot: {
      accountStatus: s.snapshot?.accountStatus || "Overdue receivable",
      paymentRisk: s.snapshot?.paymentRisk || "Moderate payment risk with relationship considerations",
      recommendedTone: s.snapshot?.recommendedTone || "Firm but relationship-aware"
    },
    riskSignals: {
      lateness: clampScore(s.riskSignals?.lateness, 6),
      relationshipRisk: clampScore(s.riskSignals?.relationshipRisk, 5),
      cashRisk: clampScore(s.riskSignals?.cashRisk, 6),
      overall: clampScore(s.riskSignals?.overall, 6)
    },
    collectionPlan: Array.isArray(s.collectionPlan) && s.collectionPlan.length ? s.collectionPlan : [
      "Send a clear reminder tied to the outstanding invoice and expected payment date.",
      "Confirm the actual blocker inside AP or internal approvals rather than repeating generic nudges.",
      "Escalate tone only after the agreed checkpoint passes without movement.",
      "Keep a written trail of commitments, dates, and missed follow-through."
    ],
    escalationTriggers: Array.isArray(s.escalationTriggers) && s.escalationTriggers.length ? s.escalationTriggers : [
      "No concrete payment date after the next reminder.",
      "Repeated approvals language without progress or owner accountability.",
      "Silence after a previously confirmed follow-up date."
    ],
    emailSequence: Array.isArray(s.emailSequence) && s.emailSequence.length ? s.emailSequence : [
      {
        timing: "Now",
        subject: "Quick follow-up on outstanding invoice",
        body: "Checking in on the open invoice and the current approval status. Please confirm the expected payment date so we can update our records."
      },
      {
        timing: "In 3-5 days",
        subject: "Following up on payment timing",
        body: "Following up on the outstanding balance. We would appreciate confirmation of the payment timeline or any remaining blocker on your side."
      },
      {
        timing: "After missed commitment",
        subject: "Payment status and next steps",
        body: "We have not yet seen payment or an updated date. Please confirm next steps today so we can decide whether to escalate this internally."
      }
    ],
    callNotes: Array.isArray(s.callNotes) && s.callNotes.length ? s.callNotes : [
      "Ask for the exact internal blocker, not just a general delay explanation.",
      "Confirm who owns approval and what date is realistic.",
      "End the call with one explicit next step and one explicit payment date."
    ],
    servicePitch: {
      offer: s.servicePitch?.offer || "AI collections packs for agencies, SaaS teams, and finance operators.",
      priceIdea: s.servicePitch?.priceIdea || "$29/seat/month for collections packs, with higher tiers for accounting sync and dashboards.",
      upsell: s.servicePitch?.upsell || "Accounting/CRM sync, saved reminder policies, aging dashboards, and team workflows."
    }
  };
}

async function generatePack(notes, env) {
  const response = await env.AI.run("@cf/meta/llama-3.3-70b-instruct-fp8-fast", {
    temperature: 0.4,
    messages: [
      { role: "system", content: SYSTEM_PROMPT },
      {
        role: "user",
        content: `Payment context:
${notes}`
      }
    ]
  });

  return normalizePack(extractJson(response.response || "{}"));
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);

    if (request.method === "GET" && url.pathname === "/") {
      return new Response(APP_HTML, {
        headers: { "content-type": "text/html; charset=utf-8" }
      });
    }

    if (request.method === "POST" && url.pathname === "/api/collect") {
      try {
        const body = await request.json();
        const notes = String(body.notes || "").trim().slice(0, 7000);
        if (!notes) {
          return json({ error: "Payment context is required" }, { status: 400 });
        }

        const pack = await generatePack(notes, env);
        return json(pack);
      } catch (error) {
        return json(
          { error: error instanceof Error ? error.message : "Unknown server error" },
          { status: 500 }
        );
      }
    }

    return new Response("Not found", { status: 404 });
  }
};
