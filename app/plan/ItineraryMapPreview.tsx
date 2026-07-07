'use client';

import { useEffect, useMemo, useRef, useState, type CSSProperties } from 'react';
import Link from 'next/link';
import dayjs from 'dayjs';
import { DatePicker } from 'antd';
import {
  DndContext,
  DragOverlay,
  KeyboardSensor,
  PointerSensor,
  closestCenter,
  useDroppable,
  useSensor,
  useSensors,
  type DragEndEvent,
  type DragOverEvent,
  type DragStartEvent,
} from '@dnd-kit/core';
import {
  SortableContext,
  arrayMove,
  sortableKeyboardCoordinates,
  useSortable,
  verticalListSortingStrategy,
} from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import {
  Bus,
  Camera,
  Car,
  Flag,
  Footprints,
  Gem,
  GripVertical,
  ChevronLeft,
  ChevronRight,
  Landmark,
  LayoutGrid,
  MapPin,
  Minus,
  Music,
  Plus,
  Rows3,
  ShoppingBag,
  SquareArrowOutUpRight,
  Trees,
  Utensils,
  X,
} from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import { SiteFooter } from '@/components/footer/SiteFooter';
import { SiteNavbar } from '@/components/navigation/SiteNavbar';
import previewStyles from './ItineraryMapPreview.module.css';
import type { TripPreferences } from './TripPlannerPage';
import {
  generateItineraryDays,
  isKnownDestination,
  resolveActivitiesPerDay,
  MAX_ACTIVITIES_PER_DAY,
  MIN_ACTIVITIES_PER_DAY,
  type ItineraryDay,
  type Stop,
  type StopCategory,
} from './itineraryStops';
import { ItineraryMap, buildDirectionsWebUrl, type TravelMode } from './ItineraryMap';

const { RangePicker } = DatePicker;

const CATEGORY_META: Record<StopCategory, { icon: LucideIcon; label: string; color: string }> = {
  food: { icon: Utensils, label: 'Food', color: '#ff6eb4' },
  culture: { icon: Landmark, label: 'Culture', color: '#c084fc' },
  nature: { icon: Trees, label: 'Nature', color: '#34d399' },
  nightlife: { icon: Music, label: 'Nightlife', color: '#818cf8' },
  shopping: { icon: ShoppingBag, label: 'Shopping', color: '#fb923c' },
  viewpoint: { icon: Camera, label: 'Viewpoint', color: '#38bdf8' },
  'hidden-gem': { icon: Gem, label: 'Hidden gem', color: '#f472b6' },
  landmark: { icon: Landmark, label: 'Landmark', color: '#eab308' },
};

const TRAVEL_MODES: Array<{ value: TravelMode; label: string; icon: LucideIcon }> = [
  { value: 'driving', label: 'Driving', icon: Car },
  { value: 'walking', label: 'Walking', icon: Footprints },
  { value: 'transit', label: 'Transit', icon: Bus },
];

function formatDayDate(dateString: string): string {
  return new Intl.DateTimeFormat('en', { month: 'short', day: 'numeric' }).format(
    new Date(dateString)
  );
}

export function ItineraryMapPreview({
  preferences,
  updatePreference,
  updateDateRange,
  onRefine,
}: {
  preferences: TripPreferences;
  updatePreference: <Key extends keyof TripPreferences>(
    key: Key,
    value: TripPreferences[Key]
  ) => void;
  updateDateRange: (key: keyof TripPreferences['dateRange'], value: string) => void;
  onRefine: () => void;
}) {
  const initialDays = useMemo(() => generateItineraryDays(preferences), [preferences]);
  const activitiesPerDay = resolveActivitiesPerDay(preferences);

  // Editable copy of the generated days -- lets remove/add/reorder mutate
  // directly. Resyncs whenever the underlying preferences regenerate a new
  // base (e.g. dates or activities-per-day changed), which means manual
  // edits don't survive a base regeneration -- an accepted trade-off for a
  // mock preview. Adjusting state during render (rather than in an Effect)
  // avoids an extra cascading render pass -- the React-recommended pattern
  // for "reset state when an upstream value changes."
  const [days, setDays] = useState<ItineraryDay[]>(initialDays);
  const [syncedInitialDays, setSyncedInitialDays] = useState(initialDays);
  if (syncedInitialDays !== initialDays) {
    setSyncedInitialDays(initialDays);
    setDays(initialDays);
  }

  const [activeDayIndex, setActiveDayIndex] = useState(0);
  const safeActiveDayIndex = Math.min(activeDayIndex, days.length - 1);
  const activeDay = days[safeActiveDayIndex];
  const [showAllDays, setShowAllDays] = useState(false);
  const [travelMode, setTravelMode] = useState<TravelMode>('driving');
  const [addStopInputs, setAddStopInputs] = useState<Record<number, string>>({});

  const [hoveredStopId, setHoveredStopId] = useState<string | null>(null);
  // Browsers re-fire mouseenter for whatever now sits under a stationary
  // cursor right after a layout change (e.g. clicking "Generate my
  // itinerary" leaves the cursor in place, and a stop card can render
  // underneath it) -- ignore mouse-driven hover for a brief settle window
  // after mount, so the map doesn't open already "zoomed" on load. Keyboard
  // focus is never gated, since it can't suffer from stale-cursor residue.
  const [isSettled, setIsSettled] = useState(false);

  useEffect(() => {
    const timeout = window.setTimeout(() => setIsSettled(true), 500);
    return () => window.clearTimeout(timeout);
  }, []);

  const handleHoverStop = (stop: Stop | null, source: 'mouse' | 'focus') => {
    if (source === 'mouse' && !isSettled) {
      return;
    }
    setHoveredStopId(stop?.id ?? null);
    if (stop) {
      setActiveDayIndex(stop.dayNumber - 1);
    }
  };

  const handleRemoveStop = (dayNumber: number, stopId: string) => {
    setDays((current) =>
      current.map((day) =>
        day.dayNumber === dayNumber
          ? { ...day, stops: day.stops.filter((stop) => stop.id !== stopId) }
          : day
      )
    );
  };

  // Drag-and-drop: reorder within a day, or drag a card into a different
  // day's section to move it there. `findStopLocation` resolves an id back
  // to (dayNumber, index) since dnd-kit only gives us ids.
  //
  // The list is NOT mutated during onDragOver -- only on drop (onDragEnd).
  // Moving items live as you merely hover over a different day shrinks the
  // source day's height mid-drag, which shifts everything below it and
  // makes the card feel like it "jumps" out from under the cursor. Instead,
  // onDragOver only tracks which day is currently hovered (for a subtle
  // highlight), and the actual move happens once, cleanly, on release.
  const [draggedStop, setDraggedStop] = useState<Stop | null>(null);
  const [dragOverDayNumber, setDragOverDayNumber] = useState<number | null>(null);
  const dndSensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 4 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates })
  );

  const findStopLocation = (list: ItineraryDay[], stopId: string) => {
    for (const day of list) {
      const index = day.stops.findIndex((stop) => stop.id === stopId);
      if (index !== -1) {
        return { dayNumber: day.dayNumber, index };
      }
    }
    return null;
  };

  const resolveDayNumberFromId = (list: ItineraryDay[], idString: string): number | null => {
    if (idString.startsWith('day-container-')) {
      return Number(idString.replace('day-container-', ''));
    }
    return findStopLocation(list, idString)?.dayNumber ?? null;
  };

  const handleDragStart = (event: DragStartEvent) => {
    setDraggedStop(allStops.find((stop) => stop.id === event.active.id) ?? null);
  };

  const handleDragOver = (event: DragOverEvent) => {
    const { over } = event;
    setDragOverDayNumber(over ? resolveDayNumberFromId(days, String(over.id)) : null);
  };

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    setDraggedStop(null);
    setDragOverDayNumber(null);
    if (!over) {
      return;
    }
    const activeId = String(active.id);
    const overIdString = String(over.id);

    setDays((current) => {
      const activeLocation = findStopLocation(current, activeId);
      if (!activeLocation) {
        return current;
      }

      let overDayNumber: number;
      let overIndex: number;

      if (overIdString.startsWith('day-container-')) {
        overDayNumber = Number(overIdString.replace('day-container-', ''));
        overIndex = current.find((day) => day.dayNumber === overDayNumber)?.stops.length ?? 0;
      } else {
        const overLocation = findStopLocation(current, overIdString);
        if (!overLocation) {
          return current;
        }
        overDayNumber = overLocation.dayNumber;
        overIndex = overLocation.index;
      }

      if (activeLocation.dayNumber === overDayNumber) {
        if (overIndex === activeLocation.index) {
          return current;
        }
        return current.map((day) => {
          if (day.dayNumber !== activeLocation.dayNumber) {
            return day;
          }
          const reordered = arrayMove(day.stops, activeLocation.index, overIndex);
          return { ...day, stops: reordered.map((stop, index) => ({ ...stop, order: index + 1 })) };
        });
      }

      const sourceDay = current.find((day) => day.dayNumber === activeLocation.dayNumber);
      const movingStop = sourceDay?.stops[activeLocation.index];
      if (!movingStop) {
        return current;
      }

      return current.map((day) => {
        if (day.dayNumber === activeLocation.dayNumber) {
          const stops = day.stops.filter((stop) => stop.id !== movingStop.id);
          return { ...day, stops: stops.map((stop, index) => ({ ...stop, order: index + 1 })) };
        }
        if (day.dayNumber === overDayNumber) {
          const stops = [...day.stops];
          stops.splice(overIndex, 0, { ...movingStop, dayNumber: overDayNumber });
          return { ...day, stops: stops.map((stop, index) => ({ ...stop, order: index + 1 })) };
        }
        return day;
      });
    });
  };

  const handleAddStop = (day: ItineraryDay) => {
    const label = (addStopInputs[day.dayNumber] ?? '').trim();
    if (!label) {
      return;
    }
    const anchor = day.stops[0] ?? day.startingPoint ?? { lat: 0, lng: 0 };
    const newStop: Stop = {
      id: `custom-${day.dayNumber}-${Date.now()}`,
      dayNumber: day.dayNumber,
      order: day.stops.length + 1,
      name: label,
      category: 'hidden-gem',
      lat: anchor.lat + 0.002,
      lng: anchor.lng - 0.002,
      timeOfDay: 'Afternoon',
      reason: 'Added by you.',
    };
    setDays((current) =>
      current.map((d) =>
        d.dayNumber === day.dayNumber ? { ...d, stops: [...d.stops, newStop] } : d
      )
    );
    setAddStopInputs((current) => ({ ...current, [day.dayNumber]: '' }));
  };

  const allStops = days.flatMap((day) => day.stops);
  const presentCategories = Array.from(new Set(allStops.map((stop) => stop.category)));
  const showsRepresentativeCity = !isKnownDestination(preferences.destination);

  const mapStops = showAllDays ? allStops : activeDay.stops;
  const directionsWebUrl = buildDirectionsWebUrl(mapStops, activeDay.startingPoint, travelMode);

  const dateRangeValue: [dayjs.Dayjs, dayjs.Dayjs] | null =
    preferences.dateRange.start && preferences.dateRange.end
      ? [dayjs(preferences.dateRange.start), dayjs(preferences.dateRange.end)]
      : null;

  return (
    <main className="min-h-screen bg-primary-base px-4 py-8 text-white sm:px-6 lg:px-8">
      <section className={`${previewStyles.previewShell} relative mx-auto max-w-7xl p-6 md:p-8`}>
        <div className={previewStyles.blobOne} aria-hidden="true" />
        <div className={previewStyles.blobTwo} aria-hidden="true" />

        <SiteNavbar
          navItems={[
            { href: '/', label: 'Home' },
            { href: '/plan', label: 'Plan' },
            { href: '#discover', label: 'Discover' },
          ]}
        />

        <p className="mt-8 text-sm font-bold uppercase tracking-[0.18em] text-accent-strong">
          Your preview is ready
        </p>
        <h1 className="mt-3 text-4xl font-bold tracking-normal text-white md:text-5xl">
          {preferences.destination || 'Your'} itinerary is taking shape.
        </h1>
        <p className="mt-4 max-w-2xl text-base leading-relaxed text-white/68">
          Here is a polished mock preview based on your choices.
          {showsRepresentativeCity
            ? ' The map below centers on a representative city since we didn’t catch a specific destination.'
            : ''}
        </p>

        {preferences.notes.trim() ? (
          <blockquote className="mt-4 rounded-2xl border border-white/12 bg-white/7 px-4 py-3 text-sm italic leading-relaxed text-white/76">
            &ldquo;{preferences.notes.trim()}&rdquo;
            <span className="mt-1 block text-xs font-bold not-italic uppercase tracking-[0.1em] text-accent-strong">
              Based on what you told us
            </span>
          </blockquote>
        ) : null}

        <div className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <label
            className={`${previewStyles.dateField} block rounded-2xl border border-white/12 bg-white/7 p-3`}
          >
            <span className="text-xs font-bold uppercase tracking-widest text-white/60">
              Travel dates
            </span>
            <RangePicker
              format="YYYY-MM-DD"
              value={dateRangeValue}
              onChange={(_, dateStrings) => {
                updateDateRange('start', dateStrings[0] ?? '');
                updateDateRange('end', dateStrings[1] ?? '');
              }}
              className="mt-2 w-full rounded-xl px-3 py-2 text-sm font-semibold"
            />
          </label>

          <label className="block rounded-2xl border border-white/12 bg-white/7 p-3">
            <span className="text-xs font-bold uppercase tracking-widest text-white/60">
              Starting point (optional)
            </span>
            <input
              value={preferences.startingPoint}
              onChange={(event) => updatePreference('startingPoint', event.target.value)}
              placeholder="Your hotel or Airbnb"
              className="mt-2 w-full rounded-xl border-0 bg-white/10 px-3 py-2 text-sm font-semibold text-white placeholder:text-white/40 focus:outline-none focus:ring-2 focus:ring-accent-soft"
            />
          </label>

          <div className="flex items-center justify-between rounded-2xl border border-white/12 bg-white/7 p-3">
            <span className="text-xs font-bold uppercase tracking-widest text-white/60">
              Activities / day
            </span>
            <div className="flex items-center gap-3">
              <button
                type="button"
                aria-label="Fewer activities per day"
                disabled={activitiesPerDay <= MIN_ACTIVITIES_PER_DAY}
                onClick={() =>
                  updatePreference(
                    'activitiesPerDay',
                    Math.max(activitiesPerDay - 1, MIN_ACTIVITIES_PER_DAY)
                  )
                }
                className="flex h-8 w-8 items-center justify-center rounded-full border border-white/20 bg-white/10 text-white transition hover:bg-white/20 disabled:cursor-not-allowed disabled:opacity-40"
              >
                <Minus className="h-4 w-4" />
              </button>
              <span className="w-4 text-center text-base font-bold text-white">
                {activitiesPerDay}
              </span>
              <button
                type="button"
                aria-label="More activities per day"
                disabled={activitiesPerDay >= MAX_ACTIVITIES_PER_DAY}
                onClick={() =>
                  updatePreference(
                    'activitiesPerDay',
                    Math.min(activitiesPerDay + 1, MAX_ACTIVITIES_PER_DAY)
                  )
                }
                className="flex h-8 w-8 items-center justify-center rounded-full border border-white/20 bg-white/10 text-white transition hover:bg-white/20 disabled:cursor-not-allowed disabled:opacity-40"
              >
                <Plus className="h-4 w-4" />
              </button>
            </div>
          </div>

          <div className="rounded-2xl border border-white/12 bg-white/7 p-3">
            <span className="text-xs font-bold uppercase tracking-widest text-white/60">
              Getting around
            </span>
            <div className="mt-2 flex gap-1.5">
              {TRAVEL_MODES.map((mode) => {
                const Icon = mode.icon;
                const selected = mode.value === travelMode;
                return (
                  <button
                    key={mode.value}
                    type="button"
                    onClick={() => setTravelMode(mode.value)}
                    aria-pressed={selected}
                    aria-label={mode.label}
                    className={`flex flex-1 items-center justify-center gap-1.5 rounded-xl py-1.5 text-xs font-bold transition ${selected
                      ? 'bg-accent-strong text-white'
                      : 'bg-white/10 text-white/60 hover:bg-white/16'
                      }`}
                  >
                    <Icon className="h-3.5 w-3.5" />
                    <span className="hidden sm:inline">{mode.label}</span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        <div className="mt-5 flex items-center gap-2">
          {days.length > 1 ? (
            days.length > 14 ? (
              <DayTabsScroller
                days={days}
                showAllDays={showAllDays}
                safeActiveDayIndex={safeActiveDayIndex}
                onSelectDay={(index) => {
                  setShowAllDays(false);
                  setActiveDayIndex(index);
                }}
              />
            ) : (
              <div className="flex flex-1 flex-wrap items-center gap-2">
                {days.map((day, index) => (
                  <DayTabButton
                    key={day.dayNumber}
                    day={day}
                    selected={!showAllDays && index === safeActiveDayIndex}
                    onClick={() => {
                      setShowAllDays(false);
                      setActiveDayIndex(index);
                    }}
                  />
                ))}
              </div>
            )
          ) : null}

          <button
            type="button"
            onClick={() => setShowAllDays((current) => !current)}
            className={`${previewStyles.dayTab} inline-flex shrink-0 items-center gap-1.5 rounded-full border px-4 py-2 text-sm font-bold ${showAllDays
              ? 'border-accent-strong bg-accent-strong text-white'
              : 'border-white/14 bg-white/7 text-white/72 hover:bg-white/12'
              }`}
          >
            {showAllDays ? <Rows3 className="h-4 w-4" /> : <LayoutGrid className="h-4 w-4" />}
            {showAllDays ? 'Show by day' : 'Show all places'}
          </button>
        </div>

        <div className="mt-4 flex flex-wrap gap-2" aria-label="Stop categories on this map">
          {presentCategories.map((category) => {
            const meta = CATEGORY_META[category];
            const Icon = meta.icon;
            return (
              <span
                key={category}
                className="inline-flex items-center gap-1.5 rounded-full border border-white/12 bg-white/7 px-3 py-1.5 text-xs font-bold text-white/76"
              >
                <Icon className="h-3.5 w-3.5" style={{ color: meta.color }} />
                {meta.label}
              </span>
            );
          })}
        </div>

        <div className="mt-6 grid gap-5 lg:grid-cols-[minmax(0,1fr)_minmax(320px,400px)] lg:items-start">
          <div className={`${previewStyles.mapFrame} h-105 md:h-135`}>
            <ItineraryMap
              stops={mapStops}
              startingPoint={activeDay.startingPoint}
              travelMode={travelMode}
              hoveredStopId={hoveredStopId}
            />
          </div>

          <StopDetailsList
            days={days}
            showAllDays={showAllDays}
            hoveredStopId={hoveredStopId}
            onHoverStop={handleHoverStop}
            onRemoveStop={handleRemoveStop}
            addStopInputs={addStopInputs}
            onChangeAddStopInput={(dayNumber, value) =>
              setAddStopInputs((current) => ({ ...current, [dayNumber]: value }))
            }
            onAddStop={handleAddStop}
            dndSensors={dndSensors}
            draggedStop={draggedStop}
            dragOverDayNumber={dragOverDayNumber}
            onDragStart={handleDragStart}
            onDragOver={handleDragOver}
            onDragEnd={handleDragEnd}
          />
        </div>

        <div className="mt-8 flex flex-col gap-3 sm:flex-row">
          <button
            type="button"
            onClick={onRefine}
            className="inline-flex items-center justify-center rounded-2xl bg-primary-base px-5 py-3 text-sm font-bold text-white transition hover:bg-accent-base"
          >
            Refine trip
          </button>
          <a
            href={directionsWebUrl}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center justify-center gap-2 rounded-2xl border border-white/14 px-5 py-3 text-sm font-bold text-white transition hover:border-accent-strong hover:bg-white/8"
          >
            {showAllDays ? 'Open all places' : `Open Day ${activeDay.dayNumber}`} in Google Maps
            <SquareArrowOutUpRight className="h-4 w-4" />
          </a>
          <Link
            href="/"
            className="inline-flex items-center justify-center rounded-2xl border border-white/14 px-5 py-3 text-sm font-bold text-white transition hover:border-accent-strong hover:bg-white/8"
          >
            Back to home
          </Link>
        </div>
      </section>
      <SiteFooter />
    </main>
  );
}

function DayTabButton({
  day,
  selected,
  onClick,
}: {
  day: ItineraryDay;
  selected: boolean;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      role="tab"
      aria-selected={selected}
      onClick={onClick}
      className={`${previewStyles.dayTab} shrink-0 rounded-full border px-4 py-2 text-sm font-bold ${selected
        ? 'border-accent-strong bg-accent-strong text-white'
        : 'border-white/14 bg-white/7 text-white/72 hover:bg-white/12'
        }`}
    >
      Day {day.dayNumber}
      {day.date ? ` · ${formatDayDate(day.date)}` : ''}
    </button>
  );
}

const DAY_TABS_SCROLL_STEP = 260;

function DayTabsScroller({
  days,
  showAllDays,
  safeActiveDayIndex,
  onSelectDay,
}: {
  days: ItineraryDay[];
  showAllDays: boolean;
  safeActiveDayIndex: number;
  onSelectDay: (index: number) => void;
}) {
  const scrollRef = useRef<HTMLDivElement>(null);
  const [canScrollLeft, setCanScrollLeft] = useState(false);
  const [canScrollRight, setCanScrollRight] = useState(false);

  const updateScrollState = () => {
    const el = scrollRef.current;
    if (!el) {
      return;
    }
    setCanScrollLeft(el.scrollLeft > 4);
    setCanScrollRight(el.scrollLeft < el.scrollWidth - el.clientWidth - 4);
  };

  useEffect(() => {
    updateScrollState();
  }, [days.length]);

  const scrollByAmount = (direction: 'left' | 'right') => {
    scrollRef.current?.scrollBy({
      left: direction === 'left' ? -DAY_TABS_SCROLL_STEP : DAY_TABS_SCROLL_STEP,
      behavior: 'smooth',
    });
  };

  return (
    <div className="relative min-w-0 flex-1">
      {canScrollLeft ? (
        <button
          type="button"
          aria-label="Scroll days left"
          onClick={() => scrollByAmount('left')}
          className="absolute left-0 top-1/2 z-10 flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-full border border-white/20 bg-primary-base/95 text-white shadow-[0_8px_24px_var(--shadow-strong)] backdrop-blur transition hover:scale-105 hover:bg-primary-strong"
        >
          <ChevronLeft className="h-4 w-4" />
        </button>
      ) : null}

      <div
        ref={scrollRef}
        onScroll={updateScrollState}
        className={`${previewStyles.dayTabScroller} flex gap-2 overflow-x-auto scroll-smooth`}
        style={{
          paddingLeft: canScrollLeft ? '2.5rem' : undefined,
          paddingRight: canScrollRight ? '2.5rem' : undefined,
          maskImage:
            canScrollLeft || canScrollRight
              ? `linear-gradient(to right, ${canScrollLeft ? 'transparent, black 2.5rem' : 'black'}, black ${canScrollRight ? 'calc(100% - 2.5rem)' : '100%'
              }, ${canScrollRight ? 'transparent' : 'black'})`
              : undefined,
        }}
      >
        {days.map((day, index) => (
          <DayTabButton
            key={day.dayNumber}
            day={day}
            selected={!showAllDays && index === safeActiveDayIndex}
            onClick={() => onSelectDay(index)}
          />
        ))}
      </div>

      {canScrollRight ? (
        <button
          type="button"
          aria-label="Scroll days right"
          onClick={() => scrollByAmount('right')}
          className="absolute right-0 top-1/2 z-10 flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-full border border-white/20 bg-primary-base/95 text-white shadow-[0_8px_24px_var(--shadow-strong)] backdrop-blur transition hover:scale-105 hover:bg-primary-strong"
        >
          <ChevronRight className="h-4 w-4" />
        </button>
      ) : null}
    </div>
  );
}

function StopCard({
  number,
  stop,
  isHovered,
  onHover,
  onRemove,
  dragHandleProps,
  isOverlay,
}: {
  number: number;
  stop: Stop;
  isHovered: boolean;
  onHover: (stop: Stop | null, source: 'mouse' | 'focus') => void;
  onRemove: () => void;
  dragHandleProps?: {
    attributes: ReturnType<typeof useSortable>['attributes'];
    listeners: ReturnType<typeof useSortable>['listeners'];
  };
  isOverlay?: boolean;
}) {
  const meta = CATEGORY_META[stop.category];
  const Icon = meta.icon;

  return (
    <article
      onMouseEnter={() => onHover(stop, 'mouse')}
      onMouseLeave={() => onHover(null, 'mouse')}
      onFocus={() => onHover(stop, 'focus')}
      onBlur={() => onHover(null, 'focus')}
      style={{ '--accent-category': meta.color } as CSSProperties}
      className={`${previewStyles.stopCard} p-4 text-left ${isHovered ? previewStyles.stopCardHovered : ''
        } ${isOverlay ? previewStyles.stopCardOverlay : ''}`}
    >
      <div className="flex items-start gap-3">
        {dragHandleProps ? (
          <button
            type="button"
            aria-label={`Reorder ${stop.name}`}
            {...dragHandleProps.attributes}
            {...dragHandleProps.listeners}
            className="mt-1 flex h-6 w-5 shrink-0 cursor-grab touch-none items-center justify-center text-white/30 transition hover:text-white active:cursor-grabbing"
          >
            <GripVertical className="h-4 w-4" />
          </button>
        ) : null}
        <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-white/20 bg-white/10 text-xs font-bold text-white">
          {number}
        </span>
        <div className="min-w-0 flex-1">
          <div className="flex items-center justify-between gap-2">
            <p className="text-[11px] font-bold uppercase tracking-[0.12em] text-accent-soft">
              {stop.timeOfDay}
            </p>
            <div className="flex items-center gap-1">
              <Icon className="h-4 w-4 shrink-0" style={{ color: meta.color }} />
              <button
                type="button"
                aria-label={`Remove ${stop.name}`}
                onClick={(event) => {
                  event.stopPropagation();
                  onRemove();
                }}
                className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-white/40 transition hover:bg-white/12 hover:text-white"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
          <div className="mt-1 flex items-center gap-1.5">
            <MapPin className="h-3.5 w-3.5 shrink-0 text-white/50" />
            <p className="truncate text-base font-bold text-white">{stop.name}</p>
          </div>
          <p className="mt-2 text-sm leading-relaxed text-white/68">{stop.reason}</p>
        </div>
      </div>
    </article>
  );
}

function SortableStopCard({
  number,
  stop,
  isHovered,
  onHover,
  onRemove,
}: {
  number: number;
  stop: Stop;
  isHovered: boolean;
  onHover: (stop: Stop | null, source: 'mouse' | 'focus') => void;
  onRemove: () => void;
}) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({
    id: stop.id,
  });

  const style: CSSProperties = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.35 : 1,
  };

  return (
    <div ref={setNodeRef} style={style}>
      <StopCard
        number={number}
        stop={stop}
        isHovered={isHovered}
        onHover={onHover}
        onRemove={onRemove}
        dragHandleProps={{ attributes, listeners }}
      />
    </div>
  );
}

function DaySortableSection({
  day,
  hoveredStopId,
  onHoverStop,
  onRemoveStop,
  addStopInputs,
  onChangeAddStopInput,
  onAddStop,
  isDragOverTarget,
}: {
  day: ItineraryDay;
  hoveredStopId: string | null;
  onHoverStop: (stop: Stop | null, source: 'mouse' | 'focus') => void;
  onRemoveStop: (dayNumber: number, stopId: string) => void;
  addStopInputs: Record<number, string>;
  onChangeAddStopInput: (dayNumber: number, value: string) => void;
  onAddStop: (day: ItineraryDay) => void;
  isDragOverTarget: boolean;
}) {
  const { setNodeRef } = useDroppable({ id: `day-container-${day.dayNumber}` });
  let number = day.startingPoint ? 2 : 1;

  return (
    <div
      className={`flex flex-col gap-3 rounded-2xl transition-shadow ${isDragOverTarget ? previewStyles.daySectionDropTarget : ''
        }`}
    >
      <p className="text-xs font-bold uppercase tracking-[0.14em] text-accent-soft">
        Day {day.dayNumber}
        {day.date ? ` · ${formatDayDate(day.date)}` : ''}
      </p>

      {day.startingPoint ? (
        <div className="flex items-center gap-2 rounded-2xl border border-dashed border-white/20 bg-white/5 px-4 py-2.5 text-sm font-semibold text-white/76">
          <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full border border-white/20 bg-white/10 text-xs font-bold text-white">
            1
          </span>
          <Flag className="h-4 w-4 shrink-0 text-accent-base" />
          Start: {day.startingPoint.label}
        </div>
      ) : null}

      <SortableContext
        items={day.stops.map((stop) => stop.id)}
        strategy={verticalListSortingStrategy}
      >
        <div ref={setNodeRef} data-day-number={day.dayNumber} className="flex min-h-8 flex-col gap-3">
          {day.stops.map((stop) => (
            <SortableStopCard
              key={stop.id}
              number={number++}
              stop={stop}
              isHovered={stop.id === hoveredStopId}
              onHover={onHoverStop}
              onRemove={() => onRemoveStop(day.dayNumber, stop.id)}
            />
          ))}
        </div>
      </SortableContext>

      <form
        onSubmit={(event) => {
          event.preventDefault();
          onAddStop(day);
        }}
        className="flex items-center gap-2"
      >
        <input
          value={addStopInputs[day.dayNumber] ?? ''}
          onChange={(event) => onChangeAddStopInput(day.dayNumber, event.target.value)}
          placeholder={`Add a place to Day ${day.dayNumber}`}
          className="min-h-10 flex-1 rounded-xl border border-white/14 bg-white/7 px-3 py-2 text-sm font-semibold text-white placeholder:text-white/40 focus:outline-none focus:ring-2 focus:ring-accent-soft"
        />
        <button
          type="submit"
          aria-label={`Add place to Day ${day.dayNumber}`}
          className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white/12 text-white transition hover:bg-white/20"
        >
          <Plus className="h-4 w-4" />
        </button>
      </form>
    </div>
  );
}

function StopDetailsList({
  days,
  showAllDays,
  hoveredStopId,
  onHoverStop,
  onRemoveStop,
  addStopInputs,
  onChangeAddStopInput,
  onAddStop,
  dndSensors,
  draggedStop,
  dragOverDayNumber,
  onDragStart,
  onDragOver,
  onDragEnd,
}: {
  days: ItineraryDay[];
  showAllDays: boolean;
  hoveredStopId: string | null;
  onHoverStop: (stop: Stop | null, source: 'mouse' | 'focus') => void;
  onRemoveStop: (dayNumber: number, stopId: string) => void;
  addStopInputs: Record<number, string>;
  onChangeAddStopInput: (dayNumber: number, value: string) => void;
  onAddStop: (day: ItineraryDay) => void;
  dndSensors: ReturnType<typeof useSensors>;
  draggedStop: Stop | null;
  dragOverDayNumber: number | null;
  onDragStart: (event: DragStartEvent) => void;
  onDragOver: (event: DragOverEvent) => void;
  onDragEnd: (event: DragEndEvent) => void;
}) {
  if (showAllDays) {
    const startingPoint = days.find((day) => day.startingPoint)?.startingPoint ?? null;
    let number = startingPoint ? 2 : 1;

    return (
      <div className="flex max-h-135 flex-col gap-3 overflow-y-auto pr-1">
        {startingPoint ? (
          <div className="flex items-center gap-2 rounded-2xl border border-dashed border-white/20 bg-white/5 px-4 py-2.5 text-sm font-semibold text-white/76">
            <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full border border-white/20 bg-white/10 text-xs font-bold text-white">
              1
            </span>
            <Flag className="h-4 w-4 shrink-0 text-accent-base" />
            Start: {startingPoint.label}
          </div>
        ) : null}
        {days.flatMap((day) =>
          day.stops.map((stop) => (
            <StopCard
              key={stop.id}
              number={number++}
              stop={stop}
              isHovered={stop.id === hoveredStopId}
              onHover={onHoverStop}
              onRemove={() => onRemoveStop(day.dayNumber, stop.id)}
            />
          ))
        )}
      </div>
    );
  }

  return (
    <DndContext
      sensors={dndSensors}
      collisionDetection={closestCenter}
      onDragStart={onDragStart}
      onDragOver={onDragOver}
      onDragEnd={onDragEnd}
    >
      <div className="flex max-h-135 flex-col gap-5 overflow-y-auto pr-1">
        {days.map((day) => (
          <DaySortableSection
            key={day.dayNumber}
            day={day}
            hoveredStopId={hoveredStopId}
            onHoverStop={onHoverStop}
            onRemoveStop={onRemoveStop}
            addStopInputs={addStopInputs}
            onChangeAddStopInput={onChangeAddStopInput}
            onAddStop={onAddStop}
            isDragOverTarget={dragOverDayNumber === day.dayNumber && draggedStop?.dayNumber !== day.dayNumber}
          />
        ))}
      </div>
      <DragOverlay>
        {draggedStop ? (
          <StopCard
            number={draggedStop.order}
            stop={draggedStop}
            isHovered={false}
            onHover={() => { }}
            onRemove={() => { }}
            isOverlay
          />
        ) : null}
      </DragOverlay>
    </DndContext>

  );
}
