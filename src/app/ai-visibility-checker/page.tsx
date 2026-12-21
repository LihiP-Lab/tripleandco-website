import type { Metadata } from "next";
import { PillarFAQ } from "@/components/PillarFAQ";
import { VisibilityChecker } from "@/components/VisibilityChecker";

const title = "Free AI Visibility Checker";
const description = "Do AI models recommend your company? We check your website and six answers from OpenAI, Gemini and Claude. See your score out of 100 before you share an email.";
const url = "https://www.tripleandco.com/ai-visibility-checker";
export const metadata: Metadata = {
  title, description, alternates: { canonical: url },
  openGraph: { title, description, url },
  twitter: { card: "summary_large_image", title, description },
};

const faqs = [
  { q: "What does my score tell me?", a: "We look at how clearly your website answers buyer questions and whether your company appears in six AI answers. We show you one of the questions so you can see what a buyer might ask." },
  { q: "How do you test my company?", a: "We ask an OpenAI model, Google Gemini and Anthropic’s Claude the same two questions without naming your company. All three models answer without a live web search. The answers can vary between runs and may differ from what you see in ChatGPT, Gemini or Claude." },
  { q: "Do I need to share my email?", a: "You can see your score without sharing an email. If you request a personal review, Lihi Pinto will check the results and email you her recommendations after she reviews them." },
  { q: "Why couldn't you score my site?", a: "We need a public website with enough English text to identify what you sell. Some sites block automated visits. We only show a score when we can verify all six answers." },
];
const schema = [
  { "@context":"https://schema.org", "@type":"WebApplication", name:title, applicationCategory:"BusinessApplication", operatingSystem:"Web", url, description,
    offers:{ "@type":"Offer", price:"0", priceCurrency:"USD" }, provider:{"@id":"https://www.tripleandco.com/#organization"} },
  { "@context":"https://schema.org", "@type":"FAQPage", mainEntity:faqs.map(({q,a})=>({"@type":"Question",name:q,acceptedAnswer:{"@type":"Answer",text:a}})) },
];

export default function CheckerPage() {
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{__html: JSON.stringify(schema)}} />
      <VisibilityChecker />
      <section className="bg-purple-05 py-14 px-5">
        <div className="mx-auto max-w-3xl">
          <h2 className="text-purple-9 font-extrabold tracking-tight text-3xl mb-7">About the AI Visibility Checker</h2>
          <PillarFAQ faqs={faqs} />
        </div>
      </section>
    </>
  );
}
