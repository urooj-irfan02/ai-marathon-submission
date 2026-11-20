import type { Metadata } from "next";
import { SubmitPage } from "@/components/submission/submit-page";
import { SEGMENTS } from "@/lib/config";

export const metadata: Metadata = {
  title: SEGMENTS[2].title,
  description: SEGMENTS[2].description,
};

export default function Segment2Page() {
  return <SubmitPage segmentId={2} />;
}
