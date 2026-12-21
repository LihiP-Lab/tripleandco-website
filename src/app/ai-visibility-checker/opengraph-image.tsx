import { ogCard, OG_SIZE, OG_CONTENT_TYPE } from "@/lib/og";

export const size = OG_SIZE;
export const contentType = OG_CONTENT_TYPE;
export const alt = "Free AI Visibility Checker by Triple & Co.";
export default function OgImage() {
  return ogCard({
    eyebrow: "Free AI Visibility Checker",
    title: "When Buyers Ask AI, Do You Make the Shortlist?",
    subtitle: "Check your website against six answers from OpenAI, Gemini and Claude. See your score out of 100.",
  });
}
