'use client';

import Link from 'next/link';
import { ArrowRight, Sparkles } from 'lucide-react';
import { SiteNavbar } from '@/components/navigation/SiteNavbar';
import styles from './HeroSection.module.css';
import { VideoBackground } from './video-background';

const featurePills = [
  'AI day-by-day plans',
  'Built around your vibe',
  'Free to start',
];

export function HeroSection() {
  return (
    <section
      className="relative flex h-screen min-h-screen w-full flex-col overflow-hidden"
    >
      <VideoBackground />

      <div className="relative z-20 flex-1 flex flex-col justify-start gap-6 px-6 pt-6 pb-10 md:px-12 lg:px-16 overflow-hidden">
        <SiteNavbar
          rightSlot={
            <div className="inline-flex items-center gap-2 px-3 py-1.5 bg-white/10 backdrop-blur-md rounded-full text-xs font-semibold text-white/80 border border-white/20">
              <span>*</span>
              AI-powered itineraries
            </div>
          }
        />

        <div className="relative flex-1 flex flex-col justify-start gap-8 py-18 lg:-translate-y-8 lg:gap-10 lg:py-24">
          <h1
            className="grid grid-cols-1 gap-6 text-5xl leading-[0.96] tracking-normal drop-shadow-lg md:text-6xl lg:grid-cols-[minmax(0,1fr)_minmax(280px,420px)_minmax(0,1fr)] lg:items-end lg:text-7xl"
          >
            <span
              className="flex flex-col text-left font-extrabold text-white animate-slideInLeft [animation-delay:160ms]"
            >
              <span>Your trip.</span>
              <span
                className={`${styles.accentTitle} mt-2 inline-block text-wandr-pink font-black`}
              >
                Perfectly.
              </span>
            </span>

            <div className="relative order-last flex justify-center lg:order-0 lg:self-center">
              <Link
                href="/plan"
                aria-label="Start planning and build my itinerary"
                className={`${styles.ctaShapeHover} animate-ctaCallout group relative block h-38 w-full max-w-105 text-left drop-shadow-2xl transition duration-300 hover:-translate-y-1 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-wandr-rose/60 focus-visible:ring-offset-4 focus-visible:ring-offset-wandr-plum`}
              >
                <svg
                  className="absolute inset-0 h-full w-full overflow-visible"
                  viewBox="0 0 420 152"
                  preserveAspectRatio="none"
                  aria-hidden="true"
                >
                  <defs>
                    <linearGradient id="heroCtaFill" x1="0" x2="1" y1="0" y2="1">
                      <stop offset="0%" stopColor="var(--wandr-cta-fill-start)" />
                      <stop offset="58%" stopColor="var(--wandr-cta-fill-mid)" />
                      <stop offset="100%" stopColor="var(--wandr-cta-fill-end)" />
                    </linearGradient>
                  </defs>
                  <path
                    d="M0 107C10 86 31 66 59 47C101 18 147 8 194 8C247 8 296 19 337 45C365 63 393 85 420 107C412 130 394 145 370 152H50C26 145 8 130 0 107Z"
                    strokeWidth="1.4"
                    vectorEffect="non-scaling-stroke"
                    className={styles.ctaShape}
                  />
                  <path
                    d="M0 107C10 86 31 66 59 47C101 18 147 8 194 8C247 8 296 19 337 45C365 63 393 85 420 107C412 130 394 145 370 152H50C26 145 8 130 0 107Z"
                    fill="none"
                    strokeWidth="2"
                    vectorEffect="non-scaling-stroke"
                    className={`${styles.ctaStroke} animate-ctaStroke`}
                  />
                </svg>

                <span className="relative z-10 flex h-full flex-col items-center justify-end px-6 pb-7 pt-10 text-center backdrop-blur-[1px] md:px-7">
                  <span className="inline-flex items-center gap-1.5 px-3 py-1 text-xs font-bold uppercase tracking-[0.16em] text-wandr-rose">
                    Start planning
                    <Sparkles className="ml-1 inline h-4 w-4 text-wandr-rose" />
                  </span>

                  <span className="mt-3 inline-flex items-center justify-center text-2xl font-extrabold leading-tight text-white">
                    Build my itinerary
                    <ArrowRight className="animate-ctaArrowNudge ml-2 inline h-4 w-4 transition-transform group-hover:translate-x-1" />
                  </span>

                  <span className="mt-2 text-xs font-semibold text-white/55">
                    Personalized in minutes
                  </span>
                </span>
              </Link>
            </div>

            <span
              className="flex flex-col text-left font-extrabold text-white animate-slideInRight [animation-delay:220ms] lg:text-right"
            >
              <span>Your way.</span>
              <span
                className={`${styles.accentTitle} mt-2 inline-block text-wandr-pink font-black`}
              >
                Planned.
              </span>
            </span>
          </h1>

          <div className="mx-auto max-w-2xl text-center">
            <p
              className={`${styles.copyText} text-base leading-relaxed font-semibold text-wandr-copy md:text-lg`}
            >
              Tell us where you want to go and how you like to travel. Our AI
              builds a real itinerary down to the restaurant, the view, and the
              vibe.
            </p>
          </div>

          <div
            className={`${styles.benefitList} mx-auto flex max-w-2xl flex-wrap items-center justify-center gap-2 animate-slideInUp [animation-delay:300ms]`}
            aria-label="Wandr benefits"
          >
            {featurePills.map((text) => (
              <span
                key={text}
                className="rounded-full border border-wandr-berry/20 bg-white/24 px-3 py-1.5 text-xs font-bold text-wandr-copy backdrop-blur-sm"
              >
                {text}
              </span>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
