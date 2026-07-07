'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Camera,
  CalendarDays,
  Check,
  CircleDot,
  Clock3,
  Coffee,
  Compass,
  CreditCard,
  Crown,
  Gem,
  Globe2,
  Heart,
  History,
  Home,
  Landmark,
  ListChecks,
  Loader2,
  MapPin,
  MapPinOff,
  MessageSquareText,
  Minus,
  Music,
  Plus,
  NotebookPen,
  PiggyBank,
  Plane,
  Rocket,
  Save,
  Scale,
  ShoppingBag,
  Sparkles,
  Trees,
  User,
  Users,
  UsersRound,
  Utensils,
  Wand2,
  Waves,
  Wallet,
} from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import { SiteFooter } from '@/components/footer/SiteFooter';
import { SiteNavbar } from '@/components/navigation/SiteNavbar';
import { ItineraryMapPreview } from './ItineraryMapPreview';
import styles from './TripPlannerPage.module.css';
import { AutoComplete, DatePicker } from 'antd';
import dayjs from 'dayjs';

const { RangePicker } = DatePicker;

export type TripPreferences = {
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
  // 0 means "unset" -- fall back to a pace-derived default. Editable from
  // the itinerary preview, not the quiz, so it round-trips through
  // "Refine trip" without needing a dedicated quiz step.
  activitiesPerDay: number;
  // Optional; where each day's route begins (e.g. a hotel). Also editable
  // only from the preview.
  startingPoint: string;
};

type Option = {
  label: string;
  description: string;
  icon: LucideIcon;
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
  activitiesPerDay: 0,
  startingPoint: '',
};

const destinations = ['Porto', 'Lisbon', 'Rome', 'Barcelona', 'Paris'];

const travelerOptions: Option[] = [
  { label: 'Solo', description: 'Just you, at your own pace.', icon: User },
  { label: 'Couple', description: 'Romance and shared moments.', icon: Heart },
  { label: 'Friends', description: 'Group energy, shared stories.', icon: Users },
  { label: 'Family', description: 'Comfortable pacing for all ages.', icon: Home },
  { label: 'Group', description: 'Bigger crew, bigger plans.', icon: UsersRound },
];

const paceOptions: Option[] = [
  {
    label: 'Relaxed',
    description: 'Slow mornings, fewer stops, more time to wander.',
    icon: Coffee,
  },
  {
    label: 'Balanced',
    description: 'A thoughtful mix of sightseeing and free time.',
    icon: Scale,
  },
  {
    label: 'Packed',
    description: 'Full days with more activities and discoveries.',
    icon: Rocket,
  },
];

const interestOptions: Option[] = [
  { label: 'Food', description: '', icon: Utensils },
  { label: 'Museums', description: '', icon: Landmark },
  { label: 'Nature', description: '', icon: Trees },
  { label: 'Nightlife', description: '', icon: Music },
  { label: 'Shopping', description: '', icon: ShoppingBag },
  { label: 'Beaches', description: '', icon: Waves },
  { label: 'Hidden gems', description: '', icon: Gem },
  { label: 'Photography', description: '', icon: Camera },
  { label: 'Local culture', description: '', icon: Globe2 },
  { label: 'History', description: '', icon: History },
];

const budgetOptions: Option[] = [
  {
    label: 'Budget-friendly',
    description: 'Smart stays, local eats, and great value finds.',
    icon: PiggyBank,
  },
  {
    label: 'Mid-range',
    description: 'Comfortable choices with a few special moments.',
    icon: CreditCard,
  },
  {
    label: 'Premium',
    description: 'Boutique stays, standout dining, and refined pacing.',
    icon: Crown,
  },
];

const noteSuggestions = [
  'Local food',
  'Sunset views',
  'Skip the queues',
  'Family-friendly',
  'Late-night spots',
  'Hidden gems',
];

const freeformPrompts = [
  'A relaxed week in Italy with great food and no crowds.',
  '5 days in Japan mixing temples, nightlife, and street food.',
  'A romantic long weekend in Paris with a mid-range budget.',
  'A family trip to Portugal with beaches and easy days.',
];

const plannerBenefits = [
  'Local-first routing',
  'Smart daily pacing',
  'Editable preview',
];

const heroSlogan = 'Plan less, Travel more.';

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
  const [planningMode, setPlanningMode] = useState<'quiz' | 'freeform'>('quiz');
  const [freeformText, setFreeformText] = useState('');

  const canSubmitFreeform = freeformText.trim().length > 0;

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

  const handleFreeformSubmit = () => {
    if (!canSubmitFreeform) {
      return;
    }

    updatePreference('notes', freeformText.trim());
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
    return (
      <ItineraryMapPreview
        preferences={preferences}
        updatePreference={updatePreference}
        updateDateRange={updateDateRange}
        onRefine={() => setIsComplete(false)}
      />
    );
  }


  return (
    <>
      <main className="overflow-x-hidden bg-primary-tint text-text-base">
        <div
          className={`${styles.plannerStage} relative flex min-h-[100svh] w-full max-w-[100vw] flex-col px-4 pb-8 pt-4 sm:px-6 md:px-10 lg:min-h-screen lg:px-14`}
        >
          <section className="flex min-w-0 flex-1 flex-col gap-6 lg:gap-7">
            <div
              className={`${styles.heroPanel} mx-auto min-w-0 w-full max-w-7xl p-4 sm:p-5 md:p-6`}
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
                    aria-label="Save and continue later"
                    className="inline-flex min-h-11 min-w-11 items-center justify-center gap-2 rounded-full border border-white/15 bg-white/10 px-3 py-2 text-sm font-semibold text-white/85 shadow-sm transition hover:border-accent-base hover:bg-white/14 hover:text-white focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-accent-soft md:px-4"
                  >
                    <Save className="h-4 w-4" />
                    <span className="hidden md:inline">Save and continue later</span>
                  </button>
                }
              />

              <div
                className={`${styles.heroContent} mt-8 grid min-w-0 w-full gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(360px,430px)] lg:items-start`}
              >
                <div className={`${styles.introText} min-w-0`}>
                  <h1 className="mt-4 max-w-[19rem] text-3xl font-black leading-[1.04] tracking-normal text-white text-wrap sm:max-w-3xl md:text-4xl lg:text-[3.25rem]">
                    {heroSlogan.split(' ').map((word, index) => (
                      <span
                        key={`${word}-${index}`}
                        className="inline-block animate-slideInUp motion-reduce:animate-none"
                        style={{ animationDelay: `${index * 90}ms`, animationFillMode: 'backwards' }}
                      >
                        {word}
                        {index < heroSlogan.split(' ').length - 1 ? ' ' : ''}
                      </span>
                    ))}
                  </h1>
                  <div className="mt-5 flex flex-wrap gap-2" aria-label="Planner benefits">
                    {plannerBenefits.map((benefit) => (
                      <span
                        key={benefit}
                        className="inline-flex items-center gap-2 rounded-full border border-white/12 bg-white/9 px-3 py-2 text-xs font-bold text-white/78"
                      >
                        <CircleDot className="h-3.5 w-3.5 text-accent-base" />
                        {benefit}
                      </span>
                    ))}
                  </div>
                </div>

                <div className="flex min-w-0 items-end justify-start lg:justify-end lg:self-end">
                  <PlanningModeToggle mode={planningMode} onChange={setPlanningMode} />
                </div>
              </div>
            </div>

            {planningMode === 'quiz' ? (
              <div
                className={`${styles.workspace} mx-auto grid min-w-0 w-full max-w-7xl gap-5 xl:grid-cols-[315px_minmax(0,1fr)] xl:items-start`}
              >
                <TripPreviewPanel
                  preferences={preferences}
                  tripLength={tripLength}
                  currentStep={currentStep}
                  className="xl:sticky xl:top-6"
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
            ) : (
              <div className="mx-auto w-full max-w-7xl">
                <FreeformPlanner
                  value={freeformText}
                  onChange={setFreeformText}
                  onSubmit={handleFreeformSubmit}
                  canSubmit={canSubmitFreeform}
                />
              </div>
            )}
          </section>
        </div>
      </main>
      <SiteFooter />
    </>
  );
}

function PlanningModeToggle({
  mode,
  onChange,
}: {
  mode: 'quiz' | 'freeform';
  onChange: (mode: 'quiz' | 'freeform') => void;
}) {
  const options: Array<{ value: 'quiz' | 'freeform'; label: string; icon: LucideIcon }> = [
    { value: 'quiz', label: 'Guided quiz', icon: ListChecks },
    { value: 'freeform', label: 'Describe in words', icon: MessageSquareText },
  ];

  return (
    <div
      role="tablist"
      aria-label="Planning method"
      className="inline-flex w-fit items-center gap-1 rounded-full border border-white/15 bg-white/10 p-1 shadow-sm"
    >
      {options.map((option) => {
        const Icon = option.icon;
        const selected = mode === option.value;

        return (
          <button
            key={option.value}
            type="button"
            role="tab"
            aria-selected={selected}
            onClick={() => onChange(option.value)}
            className={`inline-flex min-h-11 items-center gap-2 rounded-full px-4 py-2 text-sm font-bold transition focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-accent-soft/30 ${selected
              ? 'bg-white text-wandr-copy shadow-[0_10px_24px_var(--shadow-strong)]'
              : 'text-white/72 hover:bg-white/10 hover:text-white'
              }`}
          >
            <Icon className="h-4 w-4" />
            {option.label}
          </button>
        );
      })}
    </div>
  );
}

function FreeformPlanner({
  value,
  onChange,
  onSubmit,
  canSubmit,
}: {
  value: string;
  onChange: (value: string) => void;
  onSubmit: () => void;
  canSubmit: boolean;
}) {
  const addPrompt = (prompt: string) => {
    onChange(value.trim() ? `${value.trim()} ${prompt}` : prompt);
  };

  return (
    <section
      className={`${styles.stepShell} relative border border-border-base bg-surface-base p-5 text-text-base shadow-[0_22px_60px_var(--shadow-soft)] animate-slideInUp sm:p-6 lg:p-8`}
    >
      <div className="flex items-start gap-4">
        <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-primary-base text-accent-base shadow-[0_16px_30px_var(--shadow-soft)]">
          <Wand2 className="h-5 w-5" />
        </span>
        <div>
          <p className="text-sm font-bold uppercase tracking-[0.16em] text-wandr-copy">
            Describe your trip
          </p>
          <h2 className="mt-1 max-w-3xl text-3xl font-black tracking-normal text-text-base md:text-[2.55rem]">
            Tell Wandr about your dream trip
          </h2>
          <p className="mt-2 max-w-2xl text-sm leading-relaxed text-text-muted md:text-base">
            Skip the quiz and just describe it in your own words. Wandr will
            turn it straight into an itinerary.
          </p>
        </div>
      </div>

      <div className="mt-7 max-w-5xl space-y-5">
        <label className="block">
          <span className="text-sm font-semibold text-text-base">
            Your trip, in your own words
          </span>
          <textarea
            value={value}
            onChange={(event) => onChange(event.target.value)}
            placeholder="Example: A relaxed 6-day trip to Lisbon in October for two, mid-range budget, great food, some hidden gems, not too many museums."
            rows={7}
            className="mt-2 w-full resize-none rounded-3xl border border-border-base bg-surface-raised px-4 py-4 text-base leading-relaxed text-text-base shadow-sm transition placeholder:text-text-subtle focus:border-accent-strong focus:outline-none focus:ring-4 focus:ring-accent-soft/70"
          />
        </label>

        <div>
          <p className="text-sm font-semibold text-text-muted">
            Need inspiration? Try one
          </p>
          <div className="mt-2 flex flex-wrap gap-2">
            {freeformPrompts.map((prompt) => (
              <button
                key={prompt}
                type="button"
                onClick={() => addPrompt(prompt)}
                className="inline-flex items-center gap-1.5 rounded-full border border-border-base bg-surface-raised px-3 py-2 text-xs font-bold text-text-muted transition hover:-translate-y-0.5 hover:border-accent-strong hover:text-wandr-copy focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-accent-soft"
              >
                <Plus className="h-3 w-3" />
                {prompt}
              </button>
            ))}
          </div>
        </div>

        <div
          className={`${styles.navShell} flex w-full flex-col-reverse gap-3 border border-border-base bg-surface-base p-3 shadow-[0_16px_42px_var(--shadow-soft)] sm:flex-row sm:items-center sm:justify-end`}
        >
          <button
            type="button"
            onClick={onSubmit}
            disabled={!canSubmit}
            className="inline-flex min-h-12 items-center justify-center gap-2 rounded-2xl bg-wandr-copy px-6 py-3 text-sm font-bold text-white shadow-[0_18px_40px_var(--shadow-soft)] transition hover:-translate-y-0.5 hover:bg-primary-strong focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-accent-soft disabled:cursor-not-allowed disabled:bg-border-base disabled:text-text-subtle disabled:shadow-none disabled:hover:translate-y-0"
          >
            Generate my itinerary
            <ArrowRight className="h-4 w-4" />
          </button>
        </div>
      </div>
    </section>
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

  const [cityOptions, setCityOptions] = useState<{ value: string }[]>([]);
  const [isSearchingCities, setIsSearchingCities] = useState(false);
  const searchTimeout = useRef<ReturnType<typeof setTimeout> | null>(null);
  const justSelectedRef = useRef(false);
  const [customInterestInput, setCustomInterestInput] = useState('');


  return (
    <section
      className={`${styles.stepShell} ${className} relative border border-border-base bg-surface-base p-5 text-text-base shadow-[0_22px_60px_var(--shadow-soft)] animate-slideInUp sm:p-6 lg:p-8`}
    >
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div className="flex items-start gap-4">
          <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-primary-base text-accent-base shadow-[0_16px_30px_var(--shadow-soft)]">
            <Icon className="h-5 w-5" />
          </span>
          <div>
            <p className="text-sm font-bold uppercase tracking-[0.16em] text-wandr-copy">
              {meta.eyebrow}
            </p>
            <h2 className="mt-1 max-w-3xl text-3xl font-black tracking-normal text-text-base md:text-[2.55rem]">
              {meta.title}
            </h2>
            <p className="mt-2 max-w-2xl text-sm leading-relaxed text-text-muted md:text-base">
              {meta.helper}
            </p>
          </div>
        </div>
        <span className="inline-flex w-fit items-center gap-2 rounded-full border border-border-base bg-surface-raised px-3 py-2 text-xs font-black uppercase tracking-[0.12em] text-text-muted">
          <Clock3 className="h-3.5 w-3.5 text-wandr-copy" />
          3 min
        </span>
      </div>

      <div className="mt-7 max-w-5xl">{renderStepContent()}</div>
    </section>
  );



  function renderStepContent() {


    const handleDestinationSearch = (value: string) => {
      updatePreference('destination', value);

      if (searchTimeout.current) {
        clearTimeout(searchTimeout.current);
      }

      if (value.trim().length < 3) {
        setCityOptions([]);
        setIsSearchingCities(false);
        return;
      }

      setCityOptions([]);
      setIsSearchingCities(true);

      searchTimeout.current = setTimeout(async () => {
        if (justSelectedRef.current) {
          justSelectedRef.current = false;
          setIsSearchingCities(false);
          return;
        }

        try {
          const res = await fetch(
            `/api/locations?location=${encodeURIComponent(value)}`
          );
          const cities: string[] = await res.json();
          const uniqueCities = Array.from(new Set(cities));
          setCityOptions(uniqueCities.map((city) => ({ value: city })));
        } catch (error) {
          console.error('Failed to fetch city suggestions', error);
          setCityOptions([]);
        } finally {
          setIsSearchingCities(false);
        }
      }, 300);
    };

    const handleDestinationSelect = (value: string) => {
      justSelectedRef.current = true;
      if (searchTimeout.current) {
        clearTimeout(searchTimeout.current);
      }
      updatePreference('destination', value);
      setCityOptions([]);
    };

    if (currentStep === 0) {
      return (
        <div className="space-y-4">
          <label className="block">
            <span className="text-sm font-semibold text-text-base">
              Destination
            </span>
            <div className="relative mt-2">
              <AutoComplete
                value={preferences.destination}
                options={cityOptions}
                onChange={handleDestinationSearch}
                onSelect={handleDestinationSelect}
                className="w-full"
                style={{ width: '100%' }}
                notFoundContent={
                  isSearchingCities ? (
                    <span className="flex items-center gap-2 text-sm font-semibold text-text-muted">
                      <Loader2 className="h-4 w-4 animate-spin" />
                      Searching cities...
                    </span>
                  ) : undefined
                }
              >
                <input
                  placeholder="Search a city"
                  className="min-h-14 w-full rounded-2xl border border-border-base bg-surface-raised px-4 py-4 pr-12 text-base font-semibold text-text-base shadow-sm transition placeholder:text-text-subtle focus:border-accent-strong focus:outline-none focus:ring-4 focus:ring-accent-soft/70"
                />
              </AutoComplete>
              {isSearchingCities ? (
                <Loader2 className="pointer-events-none absolute right-4 top-1/2 h-5 w-5 -translate-y-1/2 animate-spin text-wandr-copy" />
              ) : null}
            </div>
          </label>

          <div>
            <p className="text-sm font-semibold text-text-muted">
              Popular right now
            </p>
            <div className="mt-3 flex flex-wrap gap-2.5">
              {destinations.map((destination) => (
                <InterestChip
                  key={destination}
                  label={destination}
                  icon={MapPin}
                  selected={preferences.destination === destination}
                  onClick={() => updatePreference('destination', destination)}
                />
              ))}
            </div>
          </div>
        </div>
      );
    }

    if (currentStep === 1) {
      return (
        <div className="space-y-4">
          <label className="block rounded-3xl border border-border-base bg-surface-raised p-4">
            <span className="text-sm font-bold text-text-base">Travel dates</span>
            <RangePicker
              format="YYYY-MM-DD"
              value={
                preferences.dateRange.start && preferences.dateRange.end
                  ? [dayjs(preferences.dateRange.start), dayjs(preferences.dateRange.end)]
                  : null
              }
              onChange={(_, dateStrings) => {
                updateDateRange('start', dateStrings[0] ?? '');
                updateDateRange('end', dateStrings[1] ?? '');
              }}
              className="mt-3 w-full rounded-2xl border border-border-base bg-surface-base px-4 py-3 text-base font-semibold text-text-base focus:border-accent-strong focus:outline-none focus:ring-4 focus:ring-accent-soft/70"
            />
          </label>

          <div className="rounded-3xl border border-border-base bg-surface-raised p-4">
            <p className="text-sm font-semibold text-text-muted">
              Trip length
            </p>
            <p className="mt-1 text-2xl font-bold text-wandr-copy">
              {tripLength ? `${tripLength} days planned` : 'Choose your dates'}
            </p>
            <p className="mt-2 text-sm leading-relaxed text-text-muted">
              Wandr will use this to balance travel time, meals, and unscheduled
              breathing room.
            </p>
          </div>
        </div>
      );
    }

    if (currentStep === 2) {
      return (
        <div className="grid items-stretch gap-3 sm:grid-cols-2 xl:grid-cols-5">
          {travelerOptions.map((option) => (
            <OptionCard
              key={option.label}
              label={option.label}
              description={option.description}
              icon={option.icon}
              selected={preferences.travelerType === option.label}
              onClick={() => updatePreference('travelerType', option.label)}
            />
          ))}
        </div>
      );
    }

    if (currentStep === 3) {
      return (
        <div className="grid items-stretch gap-4 md:grid-cols-3">
          {paceOptions.map((option) => (
            <OptionCard
              key={option.label}
              label={option.label}
              description={option.description}
              icon={option.icon}
              selected={preferences.pace === option.label}
              onClick={() => updatePreference('pace', option.label)}
            />
          ))}
        </div>
      );
    }

    if (currentStep === 4) {
      const customInterests = preferences.interests.filter(
        (interest) => !interestOptions.some((option) => option.label === interest)
      );

      const addCustomInterest = () => {
        const trimmed = customInterestInput.trim();
        if (!trimmed) {
          return;
        }
        const alreadyAdded = preferences.interests.some(
          (interest) => interest.toLowerCase() === trimmed.toLowerCase()
        );
        if (!alreadyAdded) {
          toggleInterest(trimmed);
        }
        setCustomInterestInput('');
      };

      return (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <p className="text-sm font-semibold text-text-muted">
              Select all that apply
            </p>
            <span className="rounded-full bg-surface-muted px-3 py-1 text-xs font-bold uppercase tracking-[0.08em] text-wandr-copy">
              {preferences.interests.length} selected
            </span>
          </div>
          <div className="flex flex-wrap gap-3">
            {interestOptions.map((interest) => (
              <InterestChip
                key={interest.label}
                label={interest.label}
                icon={interest.icon}
                selected={preferences.interests.includes(interest.label)}
                onClick={() => toggleInterest(interest.label)}
              />
            ))}
          </div>

          {customInterests.length > 0 ? (
            <div className="flex flex-wrap gap-2">
              {customInterests.map((interest) => (
                <button
                  key={interest}
                  type="button"
                  onClick={() => toggleInterest(interest)}
                  className="inline-flex items-center gap-2 rounded-full border border-wandr-copy bg-wandr-copy px-4 py-2 text-sm font-bold text-white shadow-[0_14px_30px_var(--shadow-soft)] transition hover:-translate-y-0.5 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-accent-soft"
                >
                  <span
                    className="flex h-5 w-5 items-center justify-center rounded-full bg-white/20"
                    aria-hidden="true"
                  >
                    <Minus className="h-3 w-3" />
                  </span>
                  {interest}
                </button>
              ))}
            </div>
          ) : null}

          <form
            onSubmit={(event) => {
              event.preventDefault();
              addCustomInterest();
            }}
            className="flex items-center gap-2"
          >
            <input
              value={customInterestInput}
              onChange={(event) => setCustomInterestInput(event.target.value)}
              placeholder="Add your own, e.g. street art, wine tasting"
              className="min-h-12 flex-1 rounded-2xl border border-border-base bg-surface-raised px-4 py-3 text-sm font-semibold text-text-base shadow-sm transition placeholder:text-text-subtle focus:border-accent-strong focus:outline-none focus:ring-4 focus:ring-accent-soft/70"
            />
            <button
              type="submit"
              disabled={!customInterestInput.trim()}
              aria-label="Add interest"
              className="inline-flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-wandr-copy text-white transition hover:-translate-y-0.5 hover:bg-primary-strong focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-accent-soft disabled:cursor-not-allowed disabled:bg-border-base disabled:text-text-subtle"
            >
              <Plus className="h-5 w-5" />
            </button>
          </form>
        </div>
      );
    }

    if (currentStep === 5) {
      return (
        <div className="grid items-stretch gap-4 md:grid-cols-3">
          {budgetOptions.map((option) => (
            <OptionCard
              key={option.label}
              label={option.label}
              description={option.description}
              icon={option.icon}
              selected={preferences.budget === option.label}
              onClick={() => updatePreference('budget', option.label)}
            />
          ))}
        </div>
      );
    }

    const addNoteSuggestion = (suggestion: string) => {
      const current = preferences.notes.trim();
      if (current.toLowerCase().includes(suggestion.toLowerCase())) {
        return;
      }
      const next = current ? `${current}, ${suggestion.toLowerCase()}` : suggestion;
      updatePreference('notes', next);
    };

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

        <div>
          <p className="text-sm font-semibold text-text-muted">
            Quick add
          </p>
          <div className="mt-2 flex flex-wrap gap-2">
            {noteSuggestions.map((suggestion) => (
              <button
                key={suggestion}
                type="button"
                onClick={() => addNoteSuggestion(suggestion)}
                className="inline-flex items-center gap-1.5 rounded-full border border-border-base bg-surface-raised px-3 py-2 text-xs font-bold text-text-muted transition hover:-translate-y-0.5 hover:border-accent-strong hover:text-wandr-copy focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-accent-soft"
              >
                <Plus className="h-3 w-3" />
                {suggestion}
              </button>
            ))}
          </div>
        </div>

        <button
          type="button"
          aria-pressed={preferences.avoidTouristTraps}
          onClick={() =>
            updatePreference(
              'avoidTouristTraps',
              !preferences.avoidTouristTraps
            )
          }
          className={`flex w-full items-center justify-between gap-4 rounded-3xl border p-4 text-left transition focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-accent-soft ${preferences.avoidTouristTraps
            ? 'border-wandr-copy bg-wandr-copy text-white'
            : 'border-border-base bg-surface-raised text-text-base hover:border-accent-strong hover:bg-surface-muted'
            }`}
        >
          <span className="flex items-center gap-3">
            <span
              className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl transition ${preferences.avoidTouristTraps ? 'bg-white/20 text-white' : 'bg-surface-muted text-wandr-copy'
                }`}
            >
              <MapPinOff className="h-5 w-5" />
            </span>
            <span>
              <span className="block font-bold">Avoid tourist traps</span>
              <span className="mt-1 block text-sm opacity-75">
                Prioritize local, characterful places when possible.
              </span>
            </span>
          </span>
          <span
            className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full border ${preferences.avoidTouristTraps
              ? 'border-white bg-white text-wandr-copy'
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
  icon: Icon,
  selected,
  onClick,
}: {
  label: string;
  description?: string;
  icon?: LucideIcon;
  selected: boolean;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      aria-pressed={selected}
      onClick={onClick}
      className={`${styles.optionShell} group flex h-full min-h-32 flex-col justify-between border p-4 text-left transition hover:-translate-y-0.5 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-accent-soft ${selected
        ? 'border-wandr-copy bg-wandr-copy text-white shadow-[0_18px_42px_var(--shadow-strong)]'
        : 'border-border-base bg-surface-raised text-text-base hover:border-accent-strong hover:bg-surface-muted'
        }`}
    >
      <span className="flex items-start justify-between gap-3">
        <span className="flex items-center gap-3">
          {Icon ? (
            <span
              className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl transition ${selected ? 'bg-white/20 text-white' : 'bg-surface-muted text-wandr-copy'
                }`}
            >
              <Icon className="h-5 w-5" />
            </span>
          ) : null}
          <span className="text-lg font-bold">{label}</span>
        </span>
        <span
          className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full border transition ${selected
            ? 'border-white bg-white text-wandr-copy'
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
  icon: Icon,
  selected,
  onClick,
}: {
  label: string;
  icon: LucideIcon;
  selected: boolean;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      aria-pressed={selected}
      onClick={onClick}
      className={`inline-flex items-center gap-2 rounded-full border px-4 py-3 text-sm font-bold transition hover:-translate-y-0.5 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-accent-soft ${selected
        ? 'border-wandr-copy bg-wandr-copy text-white shadow-[0_14px_30px_var(--shadow-soft)]'
        : 'border-border-base bg-surface-raised text-text-base hover:border-accent-strong hover:bg-surface-muted'
        }`}
    >
      <span
        className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full transition ${selected ? 'bg-white/20 text-white' : 'bg-surface-muted text-wandr-copy'
          }`}
      >
        {selected ? <Check className="h-3.5 w-3.5" /> : <Icon className="h-3.5 w-3.5" />}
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
      className={`${styles.routePanel} ${className} border border-white/10 bg-primary-base p-4 text-white shadow-[0_18px_55px_var(--shadow-strong)] lg:p-5`}
    >
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-accent-soft">
            Trip route
          </p>
          <h2 className="mt-1 text-lg font-bold leading-tight">
            {preferences.destination || 'Your itinerary'}
          </h2>
       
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
              className={`${styles.routeItem} flex items-start gap-3 rounded-2xl px-2.5 py-1.5 ${isCurrent ? 'bg-white/8' : ''
                }`}
            >
              <span
                className={`relative z-10 mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full border text-[11px] font-bold ${isComplete
                  ? 'border-wandr-copy bg-wandr-copy text-white'
                  : isCurrent
                    ? 'border-accent-soft bg-accent-soft text-primary-base'
                    : 'border-white/25 bg-white/8 text-white/45'
                  }`}
              >
                {isComplete ? <Check className="h-3.5 w-3.5" /> : index + 1}
              </span>
              <span className="min-w-0 flex-1">
                <span
                  className={`block text-[11px] font-bold uppercase tracking-[0.1em] ${isComplete || isCurrent ? 'text-accent-soft' : 'text-white/45'
                    }`}
                >
                  {label}
                </span>
                <span
                  className={`mt-0.5 block truncate text-sm font-semibold ${isComplete ? 'text-white' : isCurrent ? 'text-white/80' : 'text-white/40'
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
        className="inline-flex min-h-12 items-center justify-center gap-2 rounded-2xl px-5 py-3 text-sm font-bold text-text-muted transition hover:bg-surface-muted hover:text-text-base focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-accent-soft disabled:cursor-not-allowed disabled:text-text-subtle disabled:hover:bg-transparent"
      >
        <ArrowLeft className="h-4 w-4" />
        Back
      </button>

      <button
        type="button"
        onClick={onContinue}
        disabled={!canContinue}
        className="inline-flex min-h-12 items-center justify-center gap-2 rounded-2xl bg-wandr-copy px-6 py-3 text-sm font-bold text-white shadow-[0_18px_40px_var(--shadow-soft)] transition hover:-translate-y-0.5 hover:bg-primary-strong focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-accent-soft disabled:cursor-not-allowed disabled:bg-border-base disabled:text-text-subtle disabled:shadow-none disabled:hover:translate-y-0"
      >
        {isFinalStep ? 'Generate my itinerary' : 'Continue'}
        <ArrowRight className="h-4 w-4" />
      </button>
    </div>
  );
}

const loadingBeats = [
  { icon: Compass, text: 'Mapping the best routes...' },
  { icon: Gem, text: 'Scouting hidden gems...' },
  { icon: Coffee, text: 'Finding your kind of breakfast spot...' },
  { icon: Sparkles, text: 'Sprinkling in some local magic...' },
  { icon: Wand2, text: 'Wrapping up your itinerary...' },
];

export function LoadingItineraryState() {
  const [beatIndex, setBeatIndex] = useState(0);

  useEffect(() => {
    const interval = window.setInterval(() => {
      setBeatIndex((index) => (index + 1) % loadingBeats.length);
    }, 500);
    return () => window.clearInterval(interval);
  }, []);

  const { icon: BeatIcon, text } = loadingBeats[beatIndex];

  return (
    <main className="flex min-h-screen items-center justify-center bg-primary-base px-4 text-white">
      <section
        className={`${styles.loadingShell} w-full max-w-xl border border-white/12 bg-primary-soft/58 p-8 text-center shadow-[0_24px_80px_var(--shadow-strong)] backdrop-blur-xl`}
      >
        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-white/10 text-accent-base">
          <BeatIcon key={beatIndex} className="h-8 w-8 animate-popIn" />
        </div>
        <p className="mt-6 text-sm font-bold uppercase tracking-[0.18em] text-accent-strong">
          Wandr is planning
        </p>
        <h1
          key={beatIndex}
          className="mt-3 min-h-10 text-3xl font-bold tracking-normal text-white animate-fadeIn"
        >
          {text}
        </h1>
        <div className="mx-auto mt-6 h-1.5 w-full max-w-xs overflow-hidden rounded-full bg-white/10">
          <div className="h-full animate-loadingFill rounded-full bg-accent-strong" />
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


