import type { Metadata } from "next";
import { SubmitPage } from "@/components/submission/submit-page";
import { SEGMENTS } from "@/lib/config";

export const metadata: Metadata = {
  title: SEGMENTS[3].title,
  description: SEGMENTS[3].description,
};

export default function Segment3Page() {
  return <SubmitPage segmentId={3} />;
}
