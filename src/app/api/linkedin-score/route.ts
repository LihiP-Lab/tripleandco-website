import { NextRequest } from "next/server";
import {
  DIMENSIONS,
  LEVELS,
  POINTS,
  bandFor,
  decodeAnswers,
  dimensionScore,
  totalScore,
  weakestDimension,
} from "@/lib/linkedin-score";

export const runtime = "nodejs";
export const maxDuration = 15;

const HUBSPOT_PORTAL_ID = "148346424";
const HUBSPOT_FORM_ID = "7bc36ac2-4cef-4498-b86a-76e68ba33187";
const HUBSPOT_ENDPOINT = `https://api-eu1.hsforms.com/submissions/v3/integration/submit/${HUBSPOT_PORTAL_ID}/${HUBSPOT_FORM_ID}`;
const NOTIFY_EMAIL = "lihi@tripleandco.com";
const SITE = "https://www.tripleandco.com";

const hits = new Map<string, number[]>();
function rateLimited(key: string, windowMs: number, max: number): boolean {
  const now = Date.now();
  const recent = (hits.get(key) ?? []).filter((t) => t > now - windowMs);
  recent.push(now);
  hits.set(key, recent);
  if (hits.size > 5000) hits.clear();
  return recent.length > max;
}

function esc(s: string): string {
  return s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}

// Someone left their email under their 2027 LinkedIn Score. The lead goes
// into HubSpot (same form as the readiness report), and Lihi gets a
// notification email with the full breakdown. Nothing is sent to the visitor:
// she replies personally.
export async function POST(request: NextRequest) {
  const ip =
    request.headers.get("x-forwarded-for")?.split(",")[0].trim() || "unknown";
  if (rateLimited(ip, 60_000, 5)) {
    return Response.json(
      { error: "Too many requests from this network. Try again in a minute." },
      { status: 429 }
    );
  }

  let email = "";
  let code = "";
  try {
    const body = await request.json();
    email = String(body.email ?? "").trim().slice(0, 254);
    code = String(body.code ?? "").slice(0, 40);
  } catch {
    return Response.json({ error: "Invalid request." }, { status: 400 });
  }

  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return Response.json({ error: "A valid email is required." }, { status: 400 });
  }
  const answers = decodeAnswers(code);
  if (!answers) {
    return Response.json({ error: "Invalid result." }, { status: 400 });
  }

  const score = totalScore(answers);
  const band = bandFor(score);
  const weak = DIMENSIONS[weakestDimension(answers)];

  // Capture the lead in HubSpot before the notification, so a missing key
  // or a failed send never loses the contact.
  let inHubspot = false;
  try {
    const hs = await fetch(HUBSPOT_ENDPOINT, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        fields: [
          { objectTypeId: "0-1", name: "email", value: email },
          {
            objectTypeId: "0-1",
            name: "message",
            value: [
              "2027 LinkedIn Score: full breakdown requested",
              `Score: ${score}/100 (${band.name})`,
              `Dimensions: ${DIMENSIONS.map((d, i) => `${d.name} ${dimensionScore(answers, i)}/20`).join("; ")}`,
              `Start here: ${weak.name}`,
              `Answers: ${DIMENSIONS.map((d, i) => d.questions.map((q, k) => `${q.title} ${LEVELS[answers[i * 4 + k]]}`).join(", ")).join("; ")}`,
            ].join("\n"),
          },
        ],
        context: { pageUri: `${SITE}/linkedin-score`, pageName: "2027 LinkedIn Score" },
      }),
    });
    inHubspot = hs.ok;
    if (!hs.ok) console.error("linkedin-score: HubSpot failed", await hs.text());
  } catch (err) {
    console.error("linkedin-score: HubSpot error", err);
  }

  const resendKey = process.env.RESEND_API_KEY;
  if (!resendKey) {
    console.error("linkedin-score: RESEND_API_KEY is not configured");
    return Response.json(
      { error: "This is not available right now. Please book a call instead." },
      { status: 503 }
    );
  }

  const dimensionRows = DIMENSIONS.map(
    (d, i) => `<tr>
      <td style="padding:4px 14px 4px 0;font-weight:600;">${esc(d.name)}</td>
      <td style="padding:4px 0;text-align:right;">${dimensionScore(answers, i)}/20</td>
    </tr>`
  ).join("");

  const answerBlocks = DIMENSIONS.map((d, i) => {
    const rows = d.questions
      .map((q, k) => {
        const level = answers[i * 4 + k];
        return `<p style="margin:0 0 8px;">
          <strong>${esc(q.title)}</strong>: ${LEVELS[level]} (+${POINTS[level]})<br/>
          <span style="color:#555;">${esc(q.options[level])}</span>
        </p>`;
      })
      .join("");
    return `<h3 style="margin:20px 0 8px;color:#1B161F;">${esc(d.name)}</h3>${rows}`;
  }).join("");

  const sendRes = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${resendKey}`,
    },
    body: JSON.stringify({
      from: "Triple&Co Website <notifications@tripleandco.com>",
      to: NOTIFY_EMAIL,
      reply_to: email,
      subject: `LinkedIn Score lead: ${email} scored ${score}/100 (${band.name})`,
      html: `<div style="font-family:Helvetica,Arial,sans-serif;max-width:640px;color:#1B161F;">
        <p><strong>${esc(email)}</strong> asked for their full breakdown on the 2027 LinkedIn Score page. Nothing was sent to them. Reply to this email to write to them directly.</p>
        <p style="color:#555;">HubSpot: ${inHubspot ? "the lead was added." : "the lead was NOT added (HubSpot did not accept it). Add it by hand."}</p>
        <h2 style="margin:18px 0 6px;">${score}/100 · ${esc(band.name)}</h2>
        <p style="margin:0 0 14px;">${esc(band.line)}</p>
        <table style="border-collapse:collapse;">${dimensionRows}</table>
        <p style="margin:16px 0 0;"><strong>Start here: ${esc(weak.name)}.</strong> ${esc(weak.weak)}</p>
        <h2 style="margin:26px 0 0;">All 20 answers</h2>
        ${answerBlocks}
        <hr style="border:none;border-top:1px solid #ddd;margin:20px 0;"/>
        <p style="color:#888;font-size:12px;">From ${SITE}/linkedin-score</p>
      </div>`,
    }),
  });
  if (!sendRes.ok) {
    console.error("linkedin-score: notify failed", await sendRes.text());
    return Response.json(
      { error: "That did not go through. Try again, or book a call instead." },
      { status: 502 }
    );
  }

  console.log(
    JSON.stringify({
      event: "linkedin_score_breakdown_requested",
      score,
      band: band.name,
      ts: new Date().toISOString(),
    })
  );
  return Response.json({ success: true });
}
