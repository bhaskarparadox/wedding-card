/** @type {import('next').NextConfig} */
const nextConfig = {
  // The motion engine is a one-shot imperative GSAP + ScrollTrigger install
  // that mutates the live DOM (envelope click handler, canvas paint,
  // splitWords on the letter/quote). StrictMode's double-invoke of effects
  // double-fires those side effects in dev — flap rotates twice, words
  // nested in words, ScrollTriggers fight each other. motion.ts guards
  // against re-init as a second defense; this disables the primary cause.
  reactStrictMode: false,
};
export default nextConfig;
