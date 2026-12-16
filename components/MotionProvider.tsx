"use client";

import { useEffect } from "react";
import { startMotion } from "@/lib/motion";
import config from "@/config/wedding.config";

/**
 * Mounts the GSAP + ScrollTrigger motion engine once on the client.
 * Returns a cleanup that tears down observers and timers on unmount.
 */
export default function MotionProvider() {
  useEffect(() => {
    const stop = startMotion({
      weddingDateISO: config.weddingDateISO,
      pointerTrailEnabled: config.motion.pointerTrailEnabled,
    });
    return stop;
  }, []);
  return null;
}
