"use client";

import Link from "next/link";
import { useCallback, useEffect, useRef, useState, type FormEvent, type MouseEvent } from "react";
import {
  AGENTS,
  BANDS,
  DIMENSIONS,
  LEVELS,
  QUESTION_COUNT,
  bandFor,
  dimensionScore,
  encodeAnswers,
  totalScore,
  weakestDimension,
  type Answers,
  type Question,
} from "@/lib/linkedin-score";
import s from "./LinkedInScore.module.css";

const BOOKING_URL = "https://calendly.com/lihi-tripleandco/social-media-package-call";
const CIRC = 326.7;

type Particle = { x: number; y: number; vx: number; vy: number; r: number; l: number; d: number; c: string; star: boolean };

/** Counts a number up or down to its target over 600ms. */
function useCountUp(target: number): number {
  const [shown, setShown] = useState(target);
  const from = useRef(target);
  useEffect(() => {
    const start = from.current;
    if (start === target) return;
    const t0 = performance.now();
    let raf = 0;
    const step = (t: number) => {
      const k = Math.min(1, (t - t0) / 600);
      const v = Math.round(start + (target - start) * (1 - Math.pow(1 - k, 3)));
      from.current = v;
      setShown(v);
      if (k < 1) raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [target]);
  return shown;
}

function Ask({ q }: { q: Question }) {
  if (!q.link) return <>{q.ask}</>;
  const [before, after] = q.ask.split(q.link.text);
  return (
    <>
      {before}
      <Link href={q.link.href} target="_blank">{q.link.text}</Link>
      {after}
    </>
  );
}

function Ring({ value, big }: { value: number; big?: boolean }) {
  const shown = useCountUp(value);
  return (
    <div className={s.ring} data-ring={big ? "result" : undefined}>
      <svg viewBox="0 0 120 120" aria-hidden="true">
        <defs>
          <linearGradient id="linkedin-score-ring" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#FE3465" />
            <stop offset="1" stopColor="#FE85A3" />
          </linearGradient>
        </defs>
        <circle className={s.track} cx="60" cy="60" r="52" />
        <circle
          className={s.val}
          cx="60"
          cy="60"
          r="52"
          stroke="url(#linkedin-score-ring)"
          strokeDasharray={CIRC}
          strokeDashoffset={CIRC * (1 - value / 100)}
        />
      </svg>
      <div className={s.num}>
        <b>{shown}</b>
        <span>out of 100</span>
      </div>
    </div>
  );
}

export function LinkedInScore() {
  const [answers, setAnswers] = useState<Answers>(() => Array(QUESTION_COUNT).fill(null));
  const [step, setStep] = useState(0);
  const [done, setDone] = useState(false);
  const [revealed, setRevealed] = useState(false);
  const [email, setEmail] = useState("");
  const [mail, setMail] = useState<{ state: "idle" | "sending" | "sent" | "error"; text: string }>({ state: "idle", text: "" });

  const topRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const parts = useRef<Particle[]>([]);
  const raf = useRef(0);

  // Sparkle: small pink and white particles on a fixed canvas above the page.
  const burst = useCallback((x: number, y: number, n: number, pow: number) => {
    const canvas = canvasRef.current;
    if (!canvas || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const cols = ["#FFFFFF", "#FE85A3", "#FE3465", "#FFD6E0"];
    for (let i = 0; i < n; i++) {
      const a = Math.random() * 6.283;
      const v = pow * (0.35 + Math.random());
      parts.current.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - pow * 0.25, r: 1.2 + Math.random() * 2.6, l: 1, d: 0.012 + Math.random() * 0.018, c: cols[i % 4], star: i % 3 === 0 });
    }
    const tick = () => {
      const cx = canvas.getContext("2d");
      if (!cx) return;
      cx.clearRect(0, 0, window.innerWidth, window.innerHeight);
      cx.globalCompositeOperation = "lighter";
      parts.current = parts.current.filter((p) => p.l > 0);
      for (const p of parts.current) {
        p.x += p.vx;
        p.y += p.vy;
        p.vx *= 0.95;
        p.vy = p.vy * 0.95 + 0.06;
        p.l -= p.d;
        const a = Math.max(0, p.l);
        const r = p.r * (0.5 + a * 0.5);
        cx.globalAlpha = a;
        cx.fillStyle = p.c;
        cx.shadowColor = p.c;
        cx.shadowBlur = 10;
        cx.beginPath();
        if (p.star) {
          cx.moveTo(p.x, p.y - r * 2.4);
          cx.quadraticCurveTo(p.x, p.y, p.x + r * 2.4, p.y);
          cx.quadraticCurveTo(p.x, p.y, p.x, p.y + r * 2.4);
          cx.quadraticCurveTo(p.x, p.y, p.x - r * 2.4, p.y);
          cx.quadraticCurveTo(p.x, p.y, p.x, p.y - r * 2.4);
        } else {
          cx.arc(p.x, p.y, r, 0, 6.283);
        }
        cx.fill();
      }
      cx.globalAlpha = 1;
      cx.shadowBlur = 0;
      if (parts.current.length) {
        raf.current = requestAnimationFrame(tick);
      } else {
        raf.current = 0;
        cx.clearRect(0, 0, window.innerWidth, window.innerHeight);
      }
    };
    if (!raf.current) raf.current = requestAnimationFrame(tick);
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const size = () => {
      const r = window.devicePixelRatio || 1;
      canvas.width = window.innerWidth * r;
      canvas.height = window.innerHeight * r;
      canvas.getContext("2d")?.setTransform(r, 0, 0, r, 0, 0);
    };
    size();
    window.addEventListener("resize", size);
    return () => {
      window.removeEventListener("resize", size);
      cancelAnimationFrame(raf.current);
      raf.current = 0;
    };
  }, []);

  const total = totalScore(answers);
  const resultScore = useRef(total);
  useEffect(() => {
    resultScore.current = total;
  }, [total]);
  const leftOnScreen = answers.slice(step * 4, step * 4 + 4).filter((v) => v === null).length;
  const dim = DIMENSIONS[step];

  const go = (next: () => void) => {
    parts.current = [];
    next();
    topRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  const choose = (index: number, level: number, e: MouseEvent<HTMLButtonElement>) => {
    const changed = answers[index] !== level;
    setAnswers((prev) => prev.map((v, i) => (i === index ? level : v)));
    if (changed && level === 2) {
      const box = e.currentTarget.getBoundingClientRect();
      burst(e.clientX || box.left + 40, e.clientY || box.top + 30, 26, 3.6);
    }
  };

  // Result: let the ring and bars animate in from zero, then sparkle round the ring.
  useEffect(() => {
    if (!done) return;
    const show = requestAnimationFrame(() => setRevealed(true));
    // The sparkle is a reward: only a Distinct or Leading score (60+) gets it.
    const spark = window.setTimeout(() => {
      if (resultScore.current < 60) return;
      const ring = document.querySelector<HTMLElement>('[data-ring="result"]');
      if (!ring) return;
      const r = ring.getBoundingClientRect();
      const R = r.width * 0.43;
      for (let k = 0; k < 14; k++) {
        const g = (k / 14) * 6.283;
        burst(r.left + r.width / 2 + Math.cos(g) * R, r.top + r.height / 2 + Math.sin(g) * R, 7, 4.2);
      }
    }, 700);
    return () => {
      cancelAnimationFrame(show);
      window.clearTimeout(spark);
    };
  }, [done, burst]);

  const submitEmail = async (e: FormEvent) => {
    e.preventDefault();
    if (mail.state === "sending") return;
    setMail({ state: "sending", text: "" });
    try {
      const res = await fetch("/api/linkedin-score", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, code: encodeAnswers(answers) }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setMail({ state: "error", text: data.error || "That did not go through. Try again." });
        return;
      }
      setMail({ state: "sent", text: "Thank you. Lihi will send your full breakdown personally." });
    } catch {
      setMail({ state: "error", text: "That did not go through. Try again." });
    }
  };

  const band = bandFor(total);
  const weak = weakestDimension(answers);

  return (
    <section className={s.root}>
      <canvas ref={canvasRef} className={s.fx} aria-hidden="true" />
      <div className={s.wrap} ref={topRef} style={{ scrollMarginTop: 96 }}>
        {!done ? (
          <div className={s.grid}>
            <div>
              <p className={s.meta}>20 questions · about three minutes</p>
              <div className={s.eyebrow}>Get your 2027 LinkedIn Score · {step + 1} of 5</div>
              {step === 0 ? (
                <h1 className={s.title}><span className={s.grad}>{dim.name}</span></h1>
              ) : (
                <h2 className={s.title}><span className={s.grad}>{dim.name}</span></h2>
              )}
              <p className={s.sub}>{dim.sub}</p>
              <ol className={s.steps} aria-label="Dimensions">
                {DIMENSIONS.map((d, i) => {
                  const full = answers.slice(i * 4, i * 4 + 4).every((v) => v !== null);
                  return (
                    <li key={d.name} className={[i === step ? s.on : "", full ? s.done : ""].join(" ")}>
                      {d.name}
                    </li>
                  );
                })}
              </ol>

              {dim.questions.map((q, k) => {
                const index = step * 4 + k;
                const picked = answers[index];
                const agent = AGENTS[q.agent];
                return (
                  <div key={index} className={`${s.q} ${s.glass}`}>
                    <h3>{q.title}</h3>
                    <p className={s.ask}><Ask q={q} /></p>
                    <div className={s.opts}>
                      {q.options.map((label, level) => (
                        <button
                          key={level}
                          type="button"
                          className={s.opt}
                          aria-pressed={picked === level}
                          onClick={(e) => choose(index, level, e)}
                        >
                          <small>{LEVELS[level]}</small>
                          {label}
                        </button>
                      ))}
                    </div>
                    {picked !== null && picked < 2 && (
                      <div className={s.help}>
                        <div className={s.duo}>
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img className={s.duoL} src="/images/linkedin-score/lihi.webp" alt="Lihi Pinto" />
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img className={s.duoA} src={`/images/linkedin-score/${q.agent}.webp`} alt={`${agent.name}, a Triple & Co. agent`} />
                        </div>
                        <p>
                          <b>No worries. We&apos;re here to help.</b>
                          <span>{agent.name}, our {agent.role}, and Lihi fix this with you.</span>
                        </p>
                      </div>
                    )}
                  </div>
                );
              })}
              {step > 0 && (
                <button type="button" className={s.back} onClick={() => go(() => setStep(step - 1))}>
                  ← Back
                </button>
              )}
            </div>

            <aside className={`${s.side} ${s.glass}`}>
              <div className={s.eyebrow}>Your score so far</div>
              <Ring value={total} />
              <ul className={s.bars}>
                {DIMENSIONS.map((d, i) => {
                  const touched = i === step || answers.slice(i * 4, i * 4 + 4).some((v) => v !== null);
                  const pts = dimensionScore(answers, i);
                  return (
                    <li key={d.name} className={touched ? "" : s.idle}>
                      <div className={s.row}>
                        <span>{d.name}</span>
                        <span className={s.pts}>{touched ? `${pts} / 20` : ""}</span>
                      </div>
                      <div className={s.bar}><i style={{ width: `${pts * 5}%` }} /></div>
                    </li>
                  );
                })}
              </ul>
              <button
                type="button"
                className={s.cta}
                disabled={leftOnScreen > 0}
                onClick={() => go(() => (step < 4 ? setStep(step + 1) : setDone(true)))}
              >
                {step < 4 ? `Next: ${DIMENSIONS[step + 1].name}` : "See my score"} <span aria-hidden="true">→</span>
              </button>
              <p className={s.left}>
                {leftOnScreen > 0 ? `${leftOnScreen} ${leftOnScreen === 1 ? "question" : "questions"} left on this screen` : ""}
              </p>
            </aside>
          </div>
        ) : (
          <>
            <div className={s.res}>
              <div className={`${s.resMain} ${s.glass}`}>
                <div className={s.eyebrow}>Your 2027 LinkedIn Score</div>
                <Ring value={revealed ? total : 0} big />
                <h2 className={s.band}><span className={s.grad}>{band.name}</span></h2>
                <p>{band.line}</p>
                <div className={s.scale} aria-label="Bands">
                  {[...BANDS].reverse().map((b) => (
                    <span key={b.name} className={b.name === band.name ? s.on : ""}>{b.name}</span>
                  ))}
                </div>
              </div>

              <div className={`${s.resSide} ${s.glass}`}>
                <div className={s.eyebrow}>Where the points are</div>
                <h2>Five dimensions, 20 points each</h2>
                <ul className={s.bars}>
                  {DIMENSIONS.map((d, i) => {
                    const pts = dimensionScore(answers, i);
                    return (
                      <li key={d.name} className={i === weak ? s.weak : ""}>
                        <div className={s.row}>
                          <span>
                            {d.name}
                            {i === weak && <span className={s.tag}>Start here</span>}
                          </span>
                          <span className={s.pts}>{pts} / 20</span>
                        </div>
                        <div className={s.bar}><i style={{ width: revealed ? `${pts * 5}%` : 0 }} /></div>
                        {i === weak && <em>{d.weak}</em>}
                      </li>
                    );
                  })}
                </ul>
                <a className={s.cta} href={BOOKING_URL} target="_blank" rel="noopener noreferrer">
                  Let&apos;s build your first quarter of 2027 <span aria-hidden="true">→</span>
                </a>
                <form className={s.mail} onSubmit={submitEmail}>
                  <label htmlFor="linkedin-score-email">Optional: send me my full breakdown</label>
                  <div className={s.mailRow}>
                    <input
                      id="linkedin-score-email"
                      type="email"
                      required
                      placeholder="you@company.com"
                      autoComplete="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      disabled={mail.state === "sent"}
                    />
                    <button type="submit" disabled={mail.state === "sending" || mail.state === "sent"}>
                      {mail.state === "sending" ? "Sending" : "Send"}
                    </button>
                  </div>
                  <output className={s.mailOut} aria-live="polite">{mail.text}</output>
                </form>
              </div>
            </div>
            <p className={s.again}>
              <button type="button" className={s.back} onClick={() => go(() => { setDone(false); setRevealed(false); setStep(0); })}>
                Change my answers
              </button>
            </p>
          </>
        )}
      </div>
    </section>
  );
}
