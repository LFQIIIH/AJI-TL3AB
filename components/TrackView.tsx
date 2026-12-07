"use client";

import { useEffect } from "react";
import { track, type FunnelEvent } from "@/lib/track";

/** Counts a page view for the booking funnel (/admin/stats). Renders nothing. */
export default function TrackView({ event }: { event: FunnelEvent }) {
  useEffect(() => {
    track(event);
  }, [event]);
  return null;
}
