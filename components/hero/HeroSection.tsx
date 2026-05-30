'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { VideoBackground } from './video-background';
import { Button, Input, Select, DatePicker, Segmented, Space } from 'antd';
import { themeTokens } from '@/theme/theme-tokens';

export function HeroSection() {
  const router = useRouter();
  const [planType, setPlanType] = useState<'dates' | 'days'>('dates');
  const [destination, setDestination] = useState('');

  const handleBuild = () => {
    if (destination) {
      router.push(`/plan?destination=${destination}&planType=${planType}`);
    }
  };

  return (
    <section className="relative w-full overflow-hidden flex flex-col" style={{ height: '100vh', minHeight: '100vh' }}>
      {/* Video background - fills entire section */}
      <VideoBackground />

      {/* Content wrapper - positioned on top of background */}
      <div className="relative z-20 flex-1 flex flex-col justify-start gap-6 px-6 pt-6 pb-10 md:px-12 lg:px-16 overflow-hidden">
        {/* Top section - Brand and Badge */}
        <div className="flex justify-between items-center">
          <div className="text-2xl font-bold text-[#F2A7C3]">wandr</div>
          <div className="inline-flex items-center gap-2 px-3 py-1.5 bg-white/10 backdrop-blur-md rounded-full text-xs font-semibold text-white/80 border border-white/20">
            <span>✨</span>
            AI-powered itineraries
          </div>
        </div>

        {/* Middle section - Two column layout */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 lg:gap-16 items-center flex-1">
          {/* Left side - Headline, description & badges */}
          <div className="space-y-8">
            <div className="space-y-4">
              <h1
                className="text-5xl md:text-6xl lg:text-7xl leading-tight drop-shadow-lg mt-4 font-extrabold text-white"
                style={{ letterSpacing: '-0.03em' }}
              >
                Your trip.
                <br />
                Your way.
              </h1>

              <h2
                className="text-[#FF6EB4] font-black inline-block"
                style={{
                  fontSize: '3.5rem',
                  textShadow: '0 0 40px rgba(196,91,138,0.4)',
                  letterSpacing: '-0.03em',
                  lineHeight: '1.1',
                }}
              >
                Perfectly
                <br />
                planned.
              </h2>
            </div>

            <p className="text-lg text-white leading-relaxed max-w-lg font-normal" style={{ textShadow: '0 1px 12px rgba(0,0,0,0.5)' }}>
              Tell us where you want to go and how you like to travel. Our AI builds a real itinerary — down to the restaurant, the view, and the vibe.
            </p>

            {/* Feature value props */}
            <div className="flex gap-3 flex-wrap">
              {[
                { icon: '✦', text: 'AI day-by-day plans' },
                { icon: '✦', text: 'Built around your vibe' },
                { icon: '✦', text: 'Free to start' },
              ].map((item, idx) => (
                <div
                  key={idx}
                  className="flex items-center gap-2 px-4 py-2 rounded-full border border-[#C45B8A]/40 bg-[#C45B8A]/10"
                >
                  <span style={{ color: '#F2A7C3', fontSize: 13 }}>{item.icon}</span>
                  <span className="text-white/80 text-xs font-medium">{item.text}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Right side - Form Card */}
          <div className="flex justify-center lg:justify-end">
            <div
              className="w-full max-w-[400px] rounded-2xl border border-white/20 backdrop-blur-md p-8"
              style={{ backgroundColor: 'rgba(45, 32, 64, 0.4)' }}
            >
              {/* Card Header */}
              <div className="flex items-center gap-3 mb-6">
                <div
                  className="flex items-center justify-center w-10 h-10 rounded-lg"
                  style={{ backgroundColor: '#F2A7C3' }}
                >
                  <span className="text-lg">⭐</span>
                </div>
                <div>
                  <h3 className="font-semibold text-white text-base">Plan your trip</h3>
                  <p className="text-xs text-white/60">Powered by AI</p>
                </div>
              </div>

              {/* Form Fields */}
              <Space direction="vertical" style={{ width: '100%' }} size="large">
                {/* Destination */}
                <div>
                  <label className="text-xs font-semibold text-white/70 uppercase tracking-wider block mb-2">
                    WHERE ARE YOU HEADED?
                  </label>
                  <Input
                    size="large"
                    placeholder="Barcelona, Tokyo, Paris..."
                    value={destination}
                    onChange={(e) => setDestination(e.target.value)}
                    style={{
                      backgroundColor: 'rgba(0, 0, 0, 0.2)',
                      borderColor: 'rgba(255, 255, 255, 0.2)',
                      color: '#fff',
                    }}
                  />
                </div>

                {/* Travel Vibe */}
                <div>
                  <label className="text-xs font-semibold text-white/70 uppercase tracking-wider block mb-2">
                    TRAVEL VIBE
                  </label>
                  <Select
                    size="large"
                    placeholder="Select vibe..."
                    style={{ width: '100%' }}
                    options={[
                      { label: 'Adventurous', value: 'adventurous' },
                      { label: 'Relaxed', value: 'relaxed' },
                      { label: 'Cultural', value: 'cultural' },
                      { label: 'Luxury', value: 'luxury' },
                    ]}
                  />
                </div>

                {/* Plan Type */}
                <div>
                  <label className="text-xs font-semibold text-white/70 uppercase tracking-wider block mb-2">
                    PLAN WITH
                  </label>
                  <Segmented
                    value={planType}
                    onChange={(val) => setPlanType(val as 'dates' | 'days')}
                    options={[
                      { label: 'Dates', value: 'dates' },
                      { label: 'Days', value: 'days' },
                    ]}
                    block
                    style={{
                      backgroundColor: 'rgba(0, 0, 0, 0.2)',
                    }}
                  />
                </div>

                {/* Dates */}
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="text-xs font-semibold text-white/70 uppercase block mb-1">START</label>
                    <DatePicker
                      size="large"
                      placeholder="mm/dd/yyyy"
                      style={{ width: '100%' }}
                    />
                  </div>
                  <div>
                    <label className="text-xs font-semibold text-white/70 uppercase block mb-1">END</label>
                    <DatePicker
                      size="large"
                      placeholder="mm/dd/yyyy"
                      style={{ width: '100%' }}
                    />
                  </div>
                </div>

                {/* CTA Button */}
                <Button
                  type="primary"
                  size="large"
                  onClick={handleBuild}
                  disabled={!destination}
                  style={{
                    backgroundColor: '#F2A7C3',
                    borderColor: '#F2A7C3',
                    color: '#000',
                    fontWeight: 600,
                    marginTop: '8px',
                  }}
                  className="w-full"
                >
                  Build my itinerary
                </Button>

                {/* Footer text */}
                <p className="text-xs text-white/40 text-center">
                  2 min · free · no account needed
                </p>
              </Space>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
