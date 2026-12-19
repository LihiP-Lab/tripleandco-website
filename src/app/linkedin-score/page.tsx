import type { Metadata } from "next";
import { LinkedInScore } from "@/components/LinkedInScore";

const URL = "https://www.tripleandco.com/linkedin-score";

export const metadata: Metadata = {
  title: "Get Your 2027 LinkedIn Score: Free B2B Assessment",
  description:
    "Score your company's LinkedIn presence 0 to 100 across five dimensions: Rhythm, Voices, Substance, Beyond LinkedIn and AI Visibility. 20 questions, three minutes, free.",
  alternates: { canonical: "/linkedin-score" },
  openGraph: {
    title: "Get your 2027 LinkedIn Score | Triple & Co.",
    description:
      "20 questions, five dimensions, about three minutes. Get your score out of 100 and see where to start.",
    url: URL,
  },
};

export default function LinkedInScorePage() {
  return <LinkedInScore />;
}
