'use client';

import { useMemo, useState } from 'react';
import Link from 'next/link';
import {
  ArrowLeft,
  ArrowRight,
  CalendarDays,
  Check,
  Loader2,
  MapPin,
  NotebookPen,
  Save,
  Sparkles,
  Users,
  Wallet,
} from 'lucide-react';
import { SiteFooter } from '@/components/footer/SiteFooter';
import { SiteNavbar } from '@/components/navigation/SiteNavbar';
import styles from './TripPlannerPage.module.css';

type TripPreferences = {
  destination: string;
  dateRange: {
    start: string;
    end: string;
  };
  travelerType: string;
  pace: string;
  interests: string[];
  budget: string;
  notes: string;
  avoidTouristTraps: boolean;
};

type Option = {
  label: string;
  description: string;
};

const totalSteps = 7;

const initialPreferences: TripPreferences = {
  destination: '',
  dateRange: {
    start: '',
    end: '',
  },
  travelerType: '',
  pace: '',
  interests: [],
  budget: '',
  notes: '',
  avoidTouristTraps: false,
};

const destinations = ['Porto', 'Lisbon', 'Rome', 'Barcelona', 'Paris'];

const travelerOptions = ['Solo', 'Couple', 'Friends', 'Family', 'Group'];

const paceOptions: Option[] = [
  {
    label: 'Relaxed',
    description: 'Slow mornings, fewer stops, more time to wander.',
  },
  {
    label: 'Balanced',
    description: 'A thoughtful mix of sightseeing and free time.',
  },
  {
    label: 'Packed',
    description: 'Full days with more activities and discoveries.',
  },
];

const interestOptions = [
  'Food',
  'Museums',
  'Nature',
  'Nightlife',
  'Shopping',
  'Beaches',
  'Hidden gems',
  'Photography',
  'Local culture',
  'History',
];

const budgetOptions: Option[] = [
  {
    label: 'Budget-friendly',
    description: 'Smart stays, local eats, and great value finds.',
  },
  {
    label: 'Mid-range',
    description: 'Comfortable choices with a few special moments.',
  },
  {
    label: 'Premium',
    description: 'Boutique stays, standout dining, and refined pacing.',
  },
];

const stepMeta = [
  {
    eyebrow: 'Destination',
    title: 'Where are you going?',
    helper: 'Pick a city or type your own. Wandr will shape the route around it.',
    icon: MapPin,
  },
  {
    eyebrow: 'Travel dates',
    title: 'When are you traveling?',
    helper: 'Choose a date range so the itinerary fits the actual rhythm of your trip.',
    icon: CalendarDays,
  },
  {
    eyebrow: 'Travelers',
    title: 'Who are you traveling with?',
    helper: 'The best plan changes depending on the people coming along.',
    icon: Users,
  },
  {
    eyebrow: 'Trip pace',
    title: 'What kind of trip do you want?',
    helper: 'This helps balance sightseeing, meals, downtime, and movement.',
    icon: Sparkles,
  },
  {
    eyebrow: 'Interests',
    title: 'What do you want to experience?',
    helper: 'Choose as many as you like. These become the personality of your itinerary.',
    icon: Sparkles,
  },
  {
    eyebrow: 'Budget',
    title: 'What budget style fits you best?',
    helper: 'We will use this to tune restaurants, activities, and neighborhoods.',
    icon: Wallet,
  },
  {
    eyebrow: 'Must-haves',
    title: 'Anything we should include?',
    helper: 'Add details that make the plan feel personal, not generic.',
    icon: NotebookPen,
  },
];

export function TripPlannerPage() {
  const [currentStep, setCurrentStep] = useState(0);
  const [preferences, setPreferences] =
    useState<TripPreferences>(initialPreferences);
  const [isLoading, setIsLoading] = useState(false);
  const [isComplete, setIsComplete] = useState(false);

  const tripLength = useMemo(
    () => getTripLength(preferences.dateRange.start, preferences.dateRange.end),
    [preferences.dateRange.end, preferences.dateRange.start]
  );

  const canContinue = isStepComplete(currentStep, preferences);

  const updatePreference = <Key extends keyof TripPreferences>(
    key: Key,
    value: TripPreferences[Key]
  ) => {
    setPreferences((current) => ({
      ...current,
      [key]: value,
    }));
  };

  const updateDateRange = (
    key: keyof TripPreferences['dateRange'],
    value: string
  ) => {
    setPreferences((current) => ({
      ...current,
      dateRange: {
        ...current.dateRange,
        [key]: value,
      },
    }));
  };

  const toggleInterest = (interest: string) => {
    setPreferences((current) => ({
      ...current,
      interests: current.interests.includes(interest)
        ? current.interests.filter((item) => item !== interest)
        : [...current.interests, interest],
    }));
  };

  const handleContinue = () => {
    if (!canContinue) {
      return;
    }

    if (currentStep < totalSteps - 1) {
      setCurrentStep((step) => step + 1);
      return;
    }

    setIsLoading(true);
    window.setTimeout(() => {
      setIsLoading(false);
      setIsComplete(true);
    }, 1500);
  };

  const handleBack = () => {
    setCurrentStep((step) => Math.max(step - 1, 0));
  };

  if (isLoading) {
    return <LoadingItineraryState />;
  }

  if (isComplete) {
    return <GeneratedItineraryPreview preferences={preferences} />;
  }

  return (
    <>
      <main className="bg-primary-tint text-text-base">
        <div
          className={`${styles.plannerStage} relative flex min-h-[100svh] w-full flex-col px-6 pb-8 pt-6 md:px-12 lg:min-h-screen lg:px-16`}
        >
          <section className="flex flex-1 flex-col gap-6 lg:gap-7">
            <div
              className={`${styles.heroPanel} mx-auto w-full max-w-7xl p-5 md:p-6`}
            >
              <SiteNavbar
                navItems={[
                  { href: '/', label: 'Home' },
                  { href: '/plan', label: 'Plan' },
                  { href: '#discover', label: 'Discover' },
                ]}
                rightSlot={
                  <button
                    type="button"
                    className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-4 py-2 text-sm font-semibold text-white/85 shadow-sm transition hover:border-accent-base hover:text-white focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-accent-soft"
                  >
                    <Save className="h-4 w-4" />
                    Save and continue later
                  </button>
                }
              />

              <div
                className={`${styles.introText} mt-9 grid w-full gap-3 lg:grid-cols-[minmax(0,1fr)_390px] lg:items-end`}
              >
                <div>
                  <p className="text-xs font-semibold uppercase tracking-[0.18em] text-accent-base">
                    Trip Builder
                  </p>
                  <h1 className="mt-1 max-w-2xl text-2xl font-bold leading-tight tracking-normal text-white md:text-3xl lg:text-[2.45rem]">
                    Let&apos;s shape your trip, one choice at a time.
                  </h1>
                </div>
                <p className="max-w-md text-sm leading-relaxed text-white/70 lg:text-right">
                  A few quick choices and Wandr will build your route around the
                  places and moments that matter to you.
                </p>
              </div>
            </div>

            <div
              className={`${styles.workspace} mx-auto grid w-full max-w-6xl gap-5 lg:grid-cols-[245px_minmax(0,1fr)] lg:items-start`}
            >
              <TripPreviewPanel
                preferences={preferences}
                tripLength={tripLength}
                currentStep={currentStep}
                className="lg:sticky lg:top-6"
              />

              <div className="flex min-w-0 flex-col gap-3">
                <TripStepCard
                  currentStep={currentStep}
                  preferences={preferences}
                  tripLength={tripLength}
                  updatePreference={updatePreference}
                  updateDateRange={updateDateRange}
                  toggleInterest={toggleInterest}
                />

                <WizardNavigation
                  currentStep={currentStep}
                  totalSteps={totalSteps}
                  canContinue={canContinue}
                  onBack={handleBack}
                  onContinue={handleContinue}
                />
              </div>
            </div>
          </section>
        </div>
      </main>
      <SiteFooter />
    </>
  );
}

export function TripStepCard({
  currentStep,
  preferences,
  tripLength,
  updatePreference,
  updateDateRange,
  toggleInterest,
  className = '',
}: {
  currentStep: number;
  preferences: TripPreferences;
  tripLength: number | null;
  updatePreference: <Key extends keyof TripPreferences>(
    key: Key,
    value: TripPreferences[Key]
  ) => void;
  updateDateRange: (
    key: keyof TripPreferences['dateRange'],
    value: string
  ) => void;
  toggleInterest: (interest: string) => void;
  className?: string;
}) {
  const meta = stepMeta[currentStep];
  const Icon = meta.icon;

  return (
    <section
      className={`${styles.stepShell} ${className} relative border border-border-base bg-surface-base p-5 text-text-base shadow-[0_22px_60px_var(--shadow-soft)] animate-slideInUp sm:p-6 lg:p-7`}
    >
      <div className="flex items-start gap-4">
        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-surface-muted text-wandr-copy">
          <Icon className="h-5 w-5" />
        </span>
        <div>
          <p className="text-sm font-bold uppercase tracking-[0.16em] text-accent-strong">
            {meta.eyebrow}
          </p>
          <h2 className="mt-1 text-3xl font-bold tracking-normal text-text-base md:text-[2.55rem]">
            {meta.title}
          </h2>
          <p className="mt-2 max-w-2xl text-sm leading-relaxed text-text-muted md:text-base">
            {meta.helper}
          </p>
        </div>
      </div>

      <div className="mt-6 max-w-5xl">{renderStepContent()}</div>
    </section>
  );

  function renderStepContent() {
    if (currentStep === 0) {
      return (
        <div className="space-y-4">
          <label className="block">
            <span className="text-sm font-semibold text-text-base">
              Destination
            </span>
            <input
              value={preferences.destination}
              onChange={(event) =>
                updatePreference('destination', event.target.value)
              }
              placeholder="Search a city or country"
              className="mt-2 w-full rounded-2xl border border-border-base bg-surface-raised px-4 py-4 text-base font-semibold text-text-base shadow-sm transition placeholder:text-text-subtle focus:border-accent-strong focus:outline-none focus:ring-4 focus:ring-accent-soft/70"
            />
          </label>

          <div>
            <p className="text-sm font-semibold text-text-muted">
              Popular right now
            </p>
            <div className="mt-3 grid gap-3 sm:grid-cols-2 xl:grid-cols-5">
              {destinations.map((destination) => (
                <button
                  key={destination}
                  type="button"
                  onClick={() => updatePreference('destination', destination)}
                  className={`${styles.destinationButton} border px-4 py-3 text-left font-semibold transition hover:-translate-y-0.5 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-accent-soft ${
                    preferences.destination === destination
                      ? 'border-accent-strong bg-accent-strong text-white shadow-[0_16px_35px_var(--shadow-strong)]'
                      : 'border-border-base bg-surface-raised text-text-base hover:border-accent-strong hover:bg-surface-muted'
                  }`}
                >
                  {destination}
                </button>
              ))}
            </div>
          </div>
        </div>
      );
    }

    if (currentStep === 1) {
      return (
        <div className="grid gap-4 md:grid-cols-2">
          <label className="block rounded-3xl border border-border-base bg-surface-raised p-4">
            <span className="text-sm font-bold text-text-base">Start date</span>
            <input
              type="date"
              value={preferences.dateRange.start}
              onChange={(event) => updateDateRange('start', event.target.value)}
              className="mt-3 w-full rounded-2xl border border-border-base bg-surface-base px-4 py-3 text-base font-semibold text-text-base focus:border-accent-strong focus:outline-none focus:ring-4 focus:ring-accent-soft/70"
            />
          </label>

          <label className="block rounded-3xl border border-border-base bg-surface-raised p-4">
            <span className="text-sm font-bold text-text-base">End date</span>
            <input
              type="date"
              value={preferences.dateRange.end}
              min={preferences.dateRange.start || undefined}
              onChange={(event) => updateDateRange('end', event.target.value)}
              className="mt-3 w-full rounded-2xl border border-border-base bg-surface-base px-4 py-3 text-base font-semibold text-text-base focus:border-accent-strong focus:outline-none focus:ring-4 focus:ring-accent-soft/70"
            />
          </label>

          <div className="rounded-3xl border border-border-base bg-surface-raised p-4 md:col-span-2">
            <p className="text-sm font-semibold text-text-muted">
              Trip length
            </p>
            <p className="mt-1 text-2xl font-bold text-wandr-copy">
              {tripLength ? `${tripLength} days planned` : 'Choose your dates'}
            </p>
          </div>
        </div>
      );
    }

    if (currentStep === 2) {
      return (
        <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-5">
          {travelerOptions.map((option) => (
            <OptionCard
              key={option}
              label={option}
              selected={preferences.travelerType === option}
              onClick={() => updatePreference('travelerType', option)}
            />
          ))}
        </div>
      );
    }

    if (currentStep === 3) {
      return (
        <div className="grid gap-4 md:grid-cols-3">
          {paceOptions.map((option) => (
            <OptionCard
              key={option.label}
              label={option.label}
              description={option.description}
              selected={preferences.pace === option.label}
              onClick={() => updatePreference('pace', option.label)}
            />
          ))}
        </div>
      );
    }

    if (currentStep === 4) {
      return (
        <div className="flex flex-wrap gap-3">
          {interestOptions.map((interest) => (
            <InterestChip
              key={interest}
              label={interest}
              selected={preferences.interests.includes(interest)}
              onClick={() => toggleInterest(interest)}
            />
          ))}
        </div>
      );
    }

    if (currentStep === 5) {
      return (
        <div className="grid gap-4 md:grid-cols-3">
          {budgetOptions.map((option) => (
            <OptionCard
              key={option.label}
              label={option.label}
              description={option.description}
              selected={preferences.budget === option.label}
              onClick={() => updatePreference('budget', option.label)}
            />
          ))}
        </div>
      );
    }

    return (
      <div className="space-y-5">
        <label className="block">
          <span className="text-sm font-semibold text-text-base">
            Notes for Wandr
          </span>
          <textarea
            value={preferences.notes}
            onChange={(event) => updatePreference('notes', event.target.value)}
            placeholder="Example: I want local food, sunset viewpoints, and not too many museums."
            rows={6}
            className="mt-2 w-full resize-none rounded-3xl border border-border-base bg-surface-raised px-4 py-4 text-base leading-relaxed text-text-base shadow-sm transition placeholder:text-text-subtle focus:border-accent-strong focus:outline-none focus:ring-4 focus:ring-accent-soft/70"
          />
        </label>

        <button
          type="button"
          aria-pressed={preferences.avoidTouristTraps}
          onClick={() =>
            updatePreference(
              'avoidTouristTraps',
              !preferences.avoidTouristTraps
            )
          }
          className={`flex w-full items-center justify-between gap-4 rounded-3xl border p-4 text-left transition focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-accent-soft ${
            preferences.avoidTouristTraps
              ? 'border-accent-strong bg-accent-strong text-white'
              : 'border-border-base bg-surface-raised text-text-base hover:border-accent-strong hover:bg-surface-muted'
          }`}
        >
          <span>
            <span className="block font-bold">Avoid tourist traps</span>
            <span className="mt-1 block text-sm opacity-75">
              Prioritize local, characterful places when possible.
            </span>
          </span>
          <span
            className={`flex h-7 w-7 items-center justify-center rounded-full border ${
              preferences.avoidTouristTraps
                ? 'border-white bg-white text-accent-strong'
                : 'border-border-base text-transparent'
            }`}
          >
            <Check className="h-4 w-4" />
          </span>
        </button>
      </div>
    );
  }
}

export function OptionCard({
  label,
  description,
  selected,
  onClick,
}: {
  label: string;
  description?: string;
  selected: boolean;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      aria-pressed={selected}
      onClick={onClick}
      className={`${styles.optionShell} group flex min-h-28 flex-col justify-between border p-4 text-left transition hover:-translate-y-0.5 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-accent-soft ${
        selected
          ? 'border-accent-strong bg-accent-strong text-white shadow-[0_18px_42px_var(--shadow-strong)]'
          : 'border-border-base bg-surface-raised text-text-base hover:border-accent-strong hover:bg-surface-muted'
      }`}
    >
      <span className="flex items-start justify-between gap-3">
        <span className="text-lg font-bold">{label}</span>
        <span
          className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full border transition ${
            selected
              ? 'border-white bg-white text-accent-strong'
              : 'border-border-base text-transparent group-hover:border-accent-strong'
          }`}
        >
          <Check className="h-4 w-4" />
        </span>
      </span>
      {description ? (
        <span className="mt-4 text-sm leading-relaxed opacity-78">
          {description}
        </span>
      ) : null}
    </button>
  );
}

export function InterestChip({
  label,
  selected,
  onClick,
}: {
  label: string;
  selected: boolean;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      aria-pressed={selected}
      onClick={onClick}
      className={`inline-flex items-center gap-2 rounded-full border px-4 py-3 text-sm font-bold transition hover:-translate-y-0.5 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-accent-soft ${
        selected
          ? 'border-accent-strong bg-accent-strong text-white shadow-[0_14px_30px_var(--shadow-soft)]'
          : 'border-border-base bg-surface-raised text-text-base hover:border-accent-strong hover:bg-surface-muted'
      }`}
    >
      <span
        className={`flex h-5 w-5 items-center justify-center rounded-full border ${
          selected ? 'border-white bg-white text-accent-strong' : 'border-border-base'
        }`}
      >
        {selected ? <Check className="h-3 w-3" /> : null}
      </span>
      {label}
    </button>
  );
}

export function TripPreviewPanel({
  preferences,
  tripLength,
  currentStep = 0,
  className = '',
}: {
  preferences: TripPreferences;
  tripLength: number | null;
  currentStep?: number;
  className?: string;
}) {
  const progress = Math.round(((currentStep + 1) / totalSteps) * 100);
  const questionsLeft = totalSteps - currentStep - 1;
  const dates =
    preferences.dateRange.start && preferences.dateRange.end
      ? `${formatDate(preferences.dateRange.start)} - ${formatDate(
          preferences.dateRange.end
        )}`
      : '';

  const previewItems: Array<[string, string]> = [
    ['Place', preferences.destination],
    ['Dates', dates],
    ['Travelers', preferences.travelerType],
    ['Pace', preferences.pace],
    ['Interests', preferences.interests.join(', ')],
    ['Budget', preferences.budget],
    ['Notes', preferences.notes],
  ];

  return (
    <aside
      className={`${styles.routePanel} ${className} border border-white/10 bg-primary-base p-4 text-white shadow-[0_18px_55px_var(--shadow-strong)] lg:p-3.5`}
    >
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-accent-soft">
            Trip route
          </p>
          <h2 className="mt-1 text-lg font-bold leading-tight">
            {preferences.destination || 'Your itinerary'}
          </h2>
          <p className="mt-1 text-xs font-semibold text-white/55">
            {tripLength ? `${tripLength} days planned` : '7 quick choices'}
          </p>
        </div>
        <span className="rounded-full border border-white/10 bg-white/7 px-2.5 py-1 text-xs font-bold text-accent-soft">
          {currentStep + 1}/{totalSteps}
        </span>
      </div>

      <div className="mt-4">
        <div className="mb-2 flex items-center justify-between text-[11px] font-bold uppercase tracking-[0.12em] text-white/56">
          <span>{questionsLeft === 0 ? 'Almost there' : `${questionsLeft} left`}</span>
          <span>{progress}%</span>
        </div>
        <div className="h-1.5 overflow-hidden rounded-full bg-white/10">
          <div
            className="h-full rounded-full bg-accent-strong transition-all duration-500 ease-out"
            style={{ width: `${progress}%` }}
          />
        </div>
      </div>

      <div className={`${styles.routeRail} mt-4 space-y-1.5`}>
        {previewItems.map(([label, value], index) => {
          const isComplete = Boolean(value);
          const isCurrent = index === currentStep;

          return (
            <div
              key={label}
              className={`${styles.routeItem} flex items-start gap-3 rounded-2xl px-2.5 py-1.5 ${
                isCurrent ? 'bg-white/8' : ''
              }`}
            >
              <span
                className={`relative z-10 mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full border text-[11px] font-bold ${
                  isComplete
                    ? 'border-accent-strong bg-accent-strong text-white'
                    : isCurrent
                      ? 'border-accent-soft bg-accent-soft text-primary-base'
                      : 'border-white/25 bg-white/8 text-white/45'
                }`}
              >
                {isComplete ? <Check className="h-3.5 w-3.5" /> : index + 1}
              </span>
              <span className="min-w-0 flex-1">
                <span
                  className={`block text-[11px] font-bold uppercase tracking-[0.1em] ${
                    isComplete || isCurrent ? 'text-accent-soft' : 'text-white/45'
                  }`}
                >
                  {label}
                </span>
                <span
                  className={`mt-0.5 block truncate text-sm font-semibold ${
                    isComplete ? 'text-white' : isCurrent ? 'text-white/80' : 'text-white/40'
                  }`}
                >
                  {value || (isCurrent ? 'Now' : 'Needed')}
                </span>
              </span>
            </div>
          );
        })}
      </div>
    </aside>
  );
}

export function WizardNavigation({
  currentStep,
  totalSteps: stepCount,
  canContinue,
  onBack,
  onContinue,
}: {
  currentStep: number;
  totalSteps: number;
  canContinue: boolean;
  onBack: () => void;
  onContinue: () => void;
}) {
  const isFinalStep = currentStep === stepCount - 1;

  return (
    <div
      className={`${styles.navShell} flex w-full flex-col-reverse gap-3 border border-border-base bg-surface-base p-3 shadow-[0_16px_42px_var(--shadow-soft)] sm:flex-row sm:items-center sm:justify-between`}
    >
      <button
        type="button"
        onClick={onBack}
        disabled={currentStep === 0}
        className="inline-flex items-center justify-center gap-2 rounded-2xl px-5 py-3 text-sm font-bold text-text-muted transition hover:bg-surface-muted hover:text-text-base focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-accent-soft disabled:cursor-not-allowed disabled:text-text-subtle disabled:hover:bg-transparent"
      >
        <ArrowLeft className="h-4 w-4" />
        Back
      </button>

      <button
        type="button"
        onClick={onContinue}
        disabled={!canContinue}
        className="inline-flex items-center justify-center gap-2 rounded-2xl bg-accent-strong px-6 py-3 text-sm font-bold text-white shadow-[0_18px_40px_var(--shadow-soft)] transition hover:-translate-y-0.5 hover:bg-wandr-copy focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-accent-soft disabled:cursor-not-allowed disabled:bg-border-base disabled:text-text-subtle disabled:shadow-none disabled:hover:translate-y-0"
      >
        {isFinalStep ? 'Generate my itinerary' : 'Continue'}
        <ArrowRight className="h-4 w-4" />
      </button>
    </div>
  );
}

export function LoadingItineraryState() {
  return (
    <main className="flex min-h-screen items-center justify-center bg-primary-base px-4 text-white">
      <section
        className={`${styles.loadingShell} w-full max-w-xl border border-white/12 bg-primary-soft/58 p-8 text-center shadow-[0_24px_80px_var(--shadow-strong)] backdrop-blur-xl`}
      >
        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-white/10 text-accent-base">
          <Loader2 className="h-8 w-8 animate-spin" />
        </div>
        <p className="mt-6 text-sm font-bold uppercase tracking-[0.18em] text-accent-strong">
          Wandr is planning
        </p>
        <h1 className="mt-3 text-3xl font-bold tracking-normal text-white">
          Building your personalized itinerary...
        </h1>
        <p className="mx-auto mt-4 max-w-md text-base leading-relaxed text-white/68">
          Finding the best attractions, restaurants, routes, and hidden gems for
          your trip.
        </p>
      </section>
    </main>
  );
}

function GeneratedItineraryPreview({
  preferences,
}: {
  preferences: TripPreferences;
}) {
  const selectedInterests =
    preferences.interests.length > 0
      ? preferences.interests.slice(0, 3).join(', ')
      : 'local highlights';

  return (
    <main className="min-h-screen bg-primary-base px-4 py-8 text-white sm:px-6 lg:px-8">
      <section
        className={`${styles.resultShell} mx-auto max-w-5xl border border-white/12 bg-primary-soft/58 p-6 shadow-[0_24px_80px_var(--shadow-strong)] backdrop-blur-xl md:p-8`}
      >
        <p className="text-sm font-bold uppercase tracking-[0.18em] text-accent-strong">
          Your preview is ready
        </p>
        <h1 className="mt-3 text-4xl font-bold tracking-normal text-white md:text-5xl">
          {preferences.destination || 'Your'} itinerary is taking shape.
        </h1>
        <p className="mt-4 max-w-2xl text-base leading-relaxed text-white/68">
          Here is a polished mock preview based on your choices. A real itinerary
          page can plug into this flow next.
        </p>

        <div className="mt-8 grid gap-4 md:grid-cols-3">
          {[
            {
              title: 'Morning',
              text: `Start with a calm walk and a breakfast spot tuned to ${selectedInterests}.`,
            },
            {
              title: 'Afternoon',
              text: `Explore a balanced route with memorable stops and enough breathing room.`,
            },
            {
              title: 'Evening',
              text: `Finish with dinner and a viewpoint that fits your ${preferences.budget || 'preferred'} style.`,
            },
          ].map((item) => (
            <article
              key={item.title}
              className="rounded-3xl border border-white/12 bg-white/7 p-5"
            >
              <p className="text-sm font-bold text-accent-strong">{item.title}</p>
              <p className="mt-3 text-sm leading-relaxed text-white/68">
                {item.text}
              </p>
            </article>
          ))}
        </div>

        <div className="mt-8 flex flex-col gap-3 sm:flex-row">
          <Link
            href="/plan"
            className="inline-flex items-center justify-center rounded-2xl bg-primary-base px-5 py-3 text-sm font-bold text-white transition hover:bg-accent-base"
          >
            Refine trip
          </Link>
          <Link
            href="/"
            className="inline-flex items-center justify-center rounded-2xl border border-white/14 px-5 py-3 text-sm font-bold text-white transition hover:border-accent-strong hover:bg-white/8"
          >
            Back to home
          </Link>
        </div>
      </section>
    </main>
  );
}

function isStepComplete(step: number, preferences: TripPreferences) {
  if (step === 0) {
    return preferences.destination.trim().length > 0;
  }

  if (step === 1) {
    return Boolean(preferences.dateRange.start && preferences.dateRange.end);
  }

  if (step === 2) {
    return Boolean(preferences.travelerType);
  }

  if (step === 3) {
    return Boolean(preferences.pace);
  }

  if (step === 4) {
    return preferences.interests.length > 0;
  }

  if (step === 5) {
    return Boolean(preferences.budget);
  }

  return true;
}

function getTripLength(start: string, end: string) {
  if (!start || !end) {
    return null;
  }

  const startDate = new Date(start);
  const endDate = new Date(end);
  const difference = endDate.getTime() - startDate.getTime();

  if (Number.isNaN(difference) || difference < 0) {
    return null;
  }

  return Math.floor(difference / 86_400_000) + 1;
}

function formatDate(value: string) {
  return new Intl.DateTimeFormat('en', {
    month: 'short',
    day: 'numeric',
  }).format(new Date(value));
}


