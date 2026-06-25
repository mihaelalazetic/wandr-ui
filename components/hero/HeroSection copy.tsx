'use client';

import { useMemo, useState } from 'react';
import { useRouter } from 'next/navigation';
import { CalendarOutlined, EnvironmentOutlined } from '@ant-design/icons';
import { Star } from 'lucide-react';
import type { Dayjs } from 'dayjs';
import { useWandrForm, type WandrFieldConfig } from '@/hooks/useWandrForm';
import { VideoBackground } from './video-background';

type HeroFormValues = {
  destination: string;
  travelVibe?: string[];
  planType: 'dates' | 'days';
  startDate?: Dayjs;
  endDate?: Dayjs;
};

const travelVibeOptions = [
  { label: 'Adventurous', value: 'adventurous' },
  { label: 'Relaxed', value: 'relaxed' },
  { label: 'Cultural', value: 'cultural' },
  { label: 'Luxury', value: 'luxury' },
];

const planTypeOptions = [
  { label: 'Dates', value: 'dates' },
  { label: 'Days', value: 'days' },
];

const featurePills = [
  'AI day-by-day plans',
  'Built around your vibe',
  'Free to start',
];

const mutedIconStyle = { color: 'rgba(255, 255, 255, 0.42)' };
const destinationIconStyle = { ...mutedIconStyle, marginRight: 8 };

export function HeroSection() {
  const router = useRouter();
  const [destination, setDestination] = useState('');

  const fields = useMemo<WandrFieldConfig<HeroFormValues>[]>(
    () => [
      {
        name: 'destination',
        label: 'WHERE ARE YOU HEADED?',
        type: 'text',
        placeholder: 'Barcelona, Tokyo, Paris...',
        required: true,
        colSpan: 24,
        prefix: (
          <EnvironmentOutlined style={destinationIconStyle} />
        ),
        componentProps: {
          size: 'large',
        },
      },
      {
        name: 'travelVibe',
        label: 'TRAVEL VIBE',
        type: 'multiSelect',
        placeholder: 'Select vibes...',
        colSpan: 24,
        options: travelVibeOptions,
        componentProps: {
          size: 'large',
        },

      },
      {
        name: 'planType',
        label: 'PLAN WITH',
        type: 'segmented',
        colSpan: 24,
        options: planTypeOptions,
        componentProps: {
          block: true,
        },
      },
      {
        name: 'startDate',
        label: 'START',
        type: 'date',
        placeholder: 'mm/dd/yyyy',
        colSpan: 12,
        suffix: <CalendarOutlined style={mutedIconStyle} />,
        componentProps: {
          size: 'large',
        },
      },
      {
        name: 'endDate',
        label: 'END',
        type: 'date',
        placeholder: 'mm/dd/yyyy',
        colSpan: 12,
        suffix: <CalendarOutlined style={mutedIconStyle} />,
        componentProps: {
          size: 'large',
        },
      },
    ],
    []
  );

  const { GeneratedForm } = useWandrForm<HeroFormValues>({
    fields,
    initialValues: {
      planType: 'dates',
    },
    columns: 2,
    gap: [12, 18],
    formClassName: 'wandr-hero-form',
    submitButton: {
      label: 'Build my itinerary',
      block: true,
      disabled: !destination,
      props: {
        size: 'large',
      },
    },
    onValuesChange: (_, values) => {
      setDestination(values.destination || '');
    },
    onSubmit: (values) => {
      const params = new URLSearchParams({
        destination: values.destination,
        planType: values.planType || 'dates',
      });

      values.travelVibe?.forEach((vibe) => {
        params.append('travelVibe', vibe);
      });
      if (values.startDate) {
        params.set('startDate', values.startDate.toISOString());
      }

      if (values.endDate) {
        params.set('endDate', values.endDate.toISOString());
      }

      router.push(`/plan?${params.toString()}`);
    },
  });

  return (
    <section
      className="relative w-full overflow-hidden flex flex-col"
      style={{ height: '100vh', minHeight: '100vh' }}
    >
      <VideoBackground />

      <div className="relative z-20 flex-1 flex flex-col justify-start gap-6 px-6 pt-6 pb-10 md:px-12 lg:px-16 overflow-hidden">
        <div className="flex justify-between items-center">
          <div className="text-2xl font-bold text-[#F2A7C3]">wandr</div>

          <div className="inline-flex items-center gap-2 px-3 py-1.5 bg-white/10 backdrop-blur-md rounded-full text-xs font-semibold text-white/80 border border-white/20">
            <span>*</span>
            AI-powered itineraries
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 lg:gap-16 items-center flex-1">
          <div
            className="space-y-8 animate-slideInLeft"
            style={{ animationDelay: '0.2s' }}
          >
            <div className="space-y-4">
              <h1
                className="text-5xl md:text-6xl lg:text-7xl leading-tight drop-shadow-lg  -mt-7.5"
                style={{ letterSpacing: 0 }}
              >
                <span className="text-white font-extrabold">
                  Your trip.
                  <br />
                  Your way.
                </span>
                <br />
                <span
                  className="text-[#FF6EB4] font-black inline-block"
                  style={{
                    textShadow: '0 0 40px rgba(196,91,138,0.4)',
                    fontSize: '1.15em',
                  }}
                >
                  Perfectly
                  <br />
                  planned.
                </span>
              </h1>
            </div>

            <p
              className="text-lg text-white leading-relaxed max-w-lg font-normal"
              style={{ textShadow: '0 1px 12px rgba(0,0,0,0.5)' }}
            >
              Tell us where you want to go and how you like to travel. Our AI
              builds a real itinerary down to the restaurant, the view, and the
              vibe.
            </p>

            <div className="flex gap-3 flex-wrap">
              {featurePills.map((text) => (
                <div
                  key={text}
                  className="flex items-center gap-2 px-4 py-2 rounded-full border border-[#C45B8A]/40 bg-[#C45B8A]/10"
                >
                  <span style={{ color: '#F2A7C3', fontSize: 13 }}>*</span>
                  <span className="text-white/80 text-xs font-medium">
                    {text}
                  </span>
                </div>
              ))}
            </div>
          </div>

          <div
            className="flex justify-center lg:justify-end animate-slideInRight -mt-7.5"
            style={{ animationDelay: '0.3s' }}
          >
            <div
              className="w-full max-w-120 rounded-2xl border border-white/20 p-8"
              style={{ backgroundColor: 'rgba(45, 32, 64, 0.68)' }}
            >
              <div className="flex items-center gap-3 mb-7">
                <div className="flex h-12 w-12 items-center justify-center bg-[#CC5D91] rounded-xl">
                  <Star className="w-5 h-5 text-white fill-white" />
                </div>
                <div>
                  <h2 className="text-xl font-extrabold text-white font-poppins leading-tight">
                    Plan your trip
                  </h2>
                  <p className="text-xs text-white/45 font-semibold">
                    Powered by AI
                  </p>
                </div>
              </div>

              {GeneratedForm()}

              <p className="text-xs text-white/40 text-center mt-4">
                2 min · free · no account needed
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
