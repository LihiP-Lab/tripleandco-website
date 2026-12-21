"use client";

import Image from "next/image";
import { useEffect, useRef, useState, type FormEvent } from "react";

type Score = {id:string; domain:string; question:string; insight:string; score:number};
type Step = "start" | "checking" | "score" | "received";
const booking="/revenue-diagnostic#book";
const messages:Record<string,string> = {
  category:"We couldn’t identify what buyers would search for. Try your main company website.",
  address:"Enter a public company website, such as example.com.",
  email:"Enter a valid email address.",
  expired:"Your score expired. Please check the website again.",
  limit:"We’ve reached our scan limit for now. Please try again later.",
  incomplete:"We couldn’t verify all six answers. Please try again later.",
};
const button="rounded-[10px] bg-brand-dark hover:brightness-95 text-white font-bold min-h-[54px] px-6 py-3 transition cursor-pointer disabled:opacity-70 disabled:cursor-wait whitespace-nowrap";
const field="w-full min-w-0 rounded-[10px] border border-purple-5 bg-white px-4 py-3 text-base text-purple-9 placeholder:text-inherit placeholder:opacity-70 outline-none focus-visible:ring-2 focus-visible:ring-brand min-h-[54px]";
const link="font-bold underline underline-offset-4 text-purple-8 hover:text-purple-9";
const eyebrow="text-xs font-bold uppercase tracking-[0.14em]";
const heroTitle="font-black tracking-[-.045em] leading-[1.04] text-[clamp(2.25rem,5.35vw,4.5rem)]";
const card="relative overflow-hidden rounded-[20px] bg-white text-purple-9 shadow-[var(--shadow-base)] p-5 sm:p-10";
const accent=<div className="gradient-bar absolute inset-x-0 top-0 h-[5px]" />;
function Lihi({size=56}:{size?:number}){
  return <Image src="/images/visibility/lihi-pinto-v2.png" width={size} height={size} alt="Lihi Pinto"
    style={{width:size,height:size}} className="shrink-0 rounded-full object-cover object-top pt-[3px] px-[2px] bg-purple-05" />;
}
async function post(data:object) {
  const res=await fetch("https://tripleandco-visibility-draft.netlify.app/.netlify/functions/checker",{credentials:"omit",redirect:"error",method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(data),signal:AbortSignal.timeout(59000)});
  const value=await res.json();
  if(!res.ok)throw Error(value.error);
  return value;
}
export function VisibilityChecker(){
  const [step,setStep]=useState<Step>("start");
  const [score,setScore]=useState<Score|null>(null);
  const [error,setError]=useState("");
  const [saving,setSaving]=useState(false);
  const heading=useRef<HTMLHeadingElement>(null);
  const interacted=useRef(false);
  const pending=useRef(false);
  useEffect(()=>{
    if(!interacted.current)return;
    window.scrollTo({top:0,behavior:"instant"});
    heading.current?.focus({preventScroll:true});
  },[step]);
  async function submit(event:FormEvent<HTMLFormElement>){
    event.preventDefault();
    if(pending.current)return;
    const data=new FormData(event.currentTarget);
    const scan=step==="start";
    const website=String(data.get("website")||"").trim();
    if(scan&&(!website.includes(".")||website.includes("@"))){setError(messages.address);return}
    pending.current=true;
    interacted.current=true;
    setError("");
    if(scan)setStep("checking");else setSaving(true);
    try{
      if(scan){
        const result=await post({action:"scan",website,nickname:data.get("nickname")});
        setScore(result);
        setStep("score");
      }else{
        const result=await post({action:"request",id:score?.id,email:data.get("email"),nickname:data.get("nickname")});
        if(result.received!==true)throw Error("unavailable");
        setStep("received");
      }
    }catch(err){
      const code=err instanceof Error?err.message:"";
      if(scan||code==="expired")setStep("start");
      setError(messages[code]||(scan?"We couldn’t finish this check. Please try again shortly.":"We couldn’t confirm your request. Please try again."));
    }finally{pending.current=false;setSaving(false)}
  }
  const trap=<input name="nickname" hidden tabIndex={-1} autoComplete="off" />;
  const problem=error?<p className="mt-3 text-sm font-semibold" role="alert">{error}</p>:null;
  return <section className="relative overflow-hidden bg-dark text-white">
    <div aria-hidden="true" className="absolute -right-12 top-14 size-[30rem] rounded-full bg-brand/25 blur-[110px] pointer-events-none" />
    <div className="relative px-5 sm:px-8 mx-auto max-w-[1180px] py-10 sm:py-14 lg:py-20">
      {step==="start"&&<div className="grid items-center gap-6 lg:grid-cols-[1.55fr_1fr]">
        <div>
          <p className={eyebrow+" text-pink-3 mb-5"}>Free AI Visibility Checker</p>
          <h1 ref={heading} tabIndex={-1} className={heroTitle}>When buyers ask AI,<br />do you make<br /> <span className="text-brand">the shortlist?</span></h1>
          <p className="text-purple-2 max-w-xl text-lg sm:text-xl leading-relaxed mt-5">See whether OpenAI, Gemini and Claude recommend your company when buyers describe what they need.</p>
          <form onSubmit={submit} className="mt-7 max-w-[620px]">
            <label htmlFor="website" className="block font-semibold mb-2">Company website</label>
            <div className="flex flex-col sm:flex-row gap-3">
              <input id="website" name="website" className={field} required maxLength={250} inputMode="url" autoCapitalize="none" autoComplete="url" spellCheck={false} placeholder="yourcompany.com" />
              {trap}<button className={button} type="submit">Get my score →</button>
            </div>
            {problem}
            <p className="mt-3 text-sm text-purple-2">Get your score out of 100. No email required.</p>
          </form>
        </div>
        <div className="relative flex items-center justify-center">
          <Image priority src="/images/visibility/agent-nova.png" alt="Nova, our research agent, with her magnifying glass" width={440} height={460} sizes="(max-width: 1023px) 160px, 440px" className="w-[144px] lg:w-full h-auto object-contain max-h-[490px]" />
        </div>
      </div>}
      {step==="checking"&&<div className="text-center py-10" role="status">
        <Image src="/images/visibility/agent-nova.png" alt="" width={170} height={170} className="mx-auto object-contain h-40 w-auto motion-safe:animate-pulse" />
        <h1 className="text-4xl font-black mt-5" ref={heading} tabIndex={-1}>Checking your site</h1>
        <p className="mt-4 text-purple-2">We’re comparing your website with six AI answers. This can take up to a minute.</p>
      </div>}
      {step==="score"&&score&&<>
        <p className={eyebrow+" text-pink-3"}>Your AI visibility score</p>
        <h1 className="font-black tracking-tight text-4xl sm:text-5xl mt-2 mb-4 sm:mb-7 break-all" tabIndex={-1} ref={heading}>{score.domain}</h1>
        <div className={card+" grid md:grid-cols-2 gap-5 md:gap-8"}>
          {accent}
          <div className="grid grid-cols-[auto_1fr] items-center gap-x-4 md:block md:border-r md:pr-8 border-purple-15">
            <div className="relative w-28 md:w-40 mx-auto">
              <svg aria-hidden="true" viewBox="0 0 200 200" className="w-full -rotate-90 fill-none" strokeWidth="13">
                <defs><linearGradient id="score-ring"><stop className="stop-start" stopColor="var(--color-brand)" /><stop offset="1" stopColor="var(--color-purple-5)" /></linearGradient></defs>
                <circle cx="100" cy="100" r="88" className="stroke-purple-15" />
                <circle cx="100" cy="100" r="88" pathLength="100" stroke="url(#score-ring)" strokeLinecap={score.score?"round":"butt"} strokeDasharray={score.score+" 100"} />
              </svg>
              <div className="absolute inset-0 grid place-content-center text-center"><strong className="font-black text-4xl md:text-6xl">{score.score}</strong><span className="text-purple-7 text-sm">out of 100</span></div>
            </div>
            <p className="md:mt-3 md:text-center text-purple-7 text-sm">Based on your website and 6 AI answers.</p>
            <p className={eyebrow+" col-span-2 mt-4 md:mt-7 text-purple-6"}>One question we tested</p>
            <h2 className="col-span-2 mt-2 font-bold text-lg md:text-xl">{score.question}</h2>
            <p className="col-span-2 mt-2 text-purple-7">{score.insight}</p>
          </div>
          <div>
            <h2 className="font-black text-3xl tracking-tight">Want a second look?</h2>
            <p className="mt-2 text-purple-7">Lihi Pinto will review your website and the AI answers, then email you her recommendations.</p>
            <form className="my-3 md:my-5" onSubmit={submit}>
              <label className="block font-semibold mb-2" htmlFor="email">Work email</label>
              <input className={field} required type="email" name="email" id="email" maxLength={180} placeholder="you@company.com" autoComplete="email" />
              {trap}<button type="submit" disabled={saving} className={button+" w-full mt-3 whitespace-normal! px-3!"}>{saving?"Submitting request…":"Request a personal review →"}</button>
              {problem}
              <p className="text-sm mt-3 text-purple-7">We’ll use your email for this review only. <a className={link} href="/privacy" target="_blank" rel="noopener noreferrer">Privacy</a></p>
            </form>
            <div className="flex gap-4 items-center pt-5 border-t border-purple-15"><Lihi /><p>Prefer to talk it through?<br /><a href={booking} className={link}>Book 30 minutes with Lihi →</a></p></div>
          </div>
        </div>
      </>}
      {step==="received"&&score&&<>
        <p className={eyebrow+" text-pink-3 break-all"}>{score.domain} · {score.score}/100</p>
        <h1 ref={heading} tabIndex={-1} className={heroTitle+" my-7"}>Request received.</h1>
        <div className={card+" max-w-3xl"}>{accent}
          <div className="flex gap-5 items-start"><Lihi size={76} /><div><h2 className="text-xl font-bold">A note from Lihi</h2>
            <p className="text-purple-7 mt-2">I’ll check the AI answers against your website and email you my recommendations after I’ve reviewed your results.</p></div></div>
          <a href={booking} className={link+" inline-block mt-6"}>Book 30 minutes with Lihi →</a>
        </div>
      </>}
      <div className="flex flex-wrap gap-4 items-center justify-between mt-8 border-t border-white/20 pt-5 text-sm text-purple-2">
        <span>Research supervised by Lihi Pinto</span>
        {score&&<button className="text-white underline underline-offset-4 min-h-11 cursor-pointer" disabled={saving} onClick={()=>{setError("");setScore(null);setStep("start")}}>Check another website</button>}
      </div>
    </div>
  </section>
}
