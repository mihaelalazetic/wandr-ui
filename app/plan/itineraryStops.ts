import type { TripPreferences } from './TripPlannerPage';

export type StopCategory =
  | 'food'
  | 'culture'
  | 'nature'
  | 'nightlife'
  | 'shopping'
  | 'viewpoint'
  | 'hidden-gem'
  | 'landmark';

export type Stop = {
  id: string;
  dayNumber: number;
  order: number;
  name: string;
  category: StopCategory;
  lat: number;
  lng: number;
  timeOfDay: 'Morning' | 'Afternoon' | 'Evening';
  reason: string;
};

export type StartingPoint = {
  label: string;
  lat: number;
  lng: number;
};

export type ItineraryDay = {
  dayNumber: number;
  date: string | null;
  stops: Stop[];
  startingPoint: StartingPoint | null;
};

type Coordinate = { lat: number; lng: number };

const CITY_CENTERS: Record<string, Coordinate> = {
  porto: { lat: 41.1579, lng: -8.6291 },
  lisbon: { lat: 38.7223, lng: -9.1393 },
  rome: { lat: 41.9028, lng: 12.4964 },
  barcelona: { lat: 41.3874, lng: 2.1686 },
  paris: { lat: 48.8566, lng: 2.3522 },
};

const FALLBACK_CENTER: Coordinate = CITY_CENTERS.lisbon;

const STOP_OFFSETS: Coordinate[] = [
  { lat: 0, lng: 0 },
  { lat: 0.0065, lng: 0.0105 },
  { lat: -0.008, lng: 0.006 },
  { lat: 0.0105, lng: -0.0065 },
  { lat: -0.006, lng: -0.0105 },
  { lat: 0.009, lng: 0.003 },
  { lat: -0.0045, lng: 0.0115 },
  { lat: 0.0025, lng: -0.0095 },
];

const TIME_SEQUENCE: Stop['timeOfDay'][] = ['Morning', 'Afternoon', 'Evening'];

type Template = {
  interest?: string;
  category: StopCategory;
  name: (destination: string) => string;
  reason: (destination: string) => string;
};

const INTEREST_TEMPLATES: Template[] = [
  {
    interest: 'Food',
    category: 'food',
    name: (d) => `${d} Tasting Lane`,
    reason: () => 'A stop built around your love of good food.',
  },
  {
    interest: 'Museums',
    category: 'culture',
    name: (d) => `${d} Museum Quarter`,
    reason: () => 'Museums came up as a must, so this anchors the day.',
  },
  {
    interest: 'Nature',
    category: 'nature',
    name: (d) => `${d} Green Escape`,
    reason: () => 'A breather in the green, since nature was on your list.',
  },
  {
    interest: 'Nightlife',
    category: 'nightlife',
    name: (d) => `${d} After-Dark Strip`,
    reason: () => 'For the nightlife you asked for once the sun goes down.',
  },
  {
    interest: 'Shopping',
    category: 'shopping',
    name: (d) => `${d} Market Streets`,
    reason: () => 'Browsing time, since shopping made your interest list.',
  },
  {
    interest: 'Beaches',
    category: 'nature',
    name: (d) => `${d} Waterfront`,
    reason: () => 'Coastal air, because beaches were part of the plan.',
  },
  {
    interest: 'Hidden gems',
    category: 'hidden-gem',
    name: (d) => `${d} Secret Corner`,
    reason: () => 'Off the main path, just like you wanted.',
  },
  {
    interest: 'Photography',
    category: 'viewpoint',
    name: (d) => `${d} Skyline Viewpoint`,
    reason: () => 'A view worth the photo, since that was on your list.',
  },
  {
    interest: 'Local culture',
    category: 'culture',
    name: (d) => `${d} Old Town`,
    reason: () => 'Local culture, up close, exactly as requested.',
  },
  {
    interest: 'History',
    category: 'landmark',
    name: (d) => `${d} Historic Quarter`,
    reason: () => "History was on the list, so this one's a given.",
  },
];

const GENERIC_TEMPLATES: Template[] = [
  {
    category: 'landmark',
    name: (d) => `${d} Old Quarter`,
    reason: () => 'A classic first stop to get your bearings.',
  },
  {
    category: 'viewpoint',
    name: (d) => `${d} Sunset Point`,
    reason: () => 'A view that sums up the city in one look.',
  },
  {
    category: 'food',
    name: (d) => `${d} Corner Bistro`,
    reason: () => 'A well-loved local spot, good for any traveler.',
  },
  {
    category: 'nature',
    name: (d) => `${d} Riverside Path`,
    reason: () => 'A calmer pocket of the city to slow down in.',
  },
  {
    category: 'hidden-gem',
    name: (d) => `${d} Backstreet Find`,
    reason: () => 'A quieter find, away from the main crowds.',
  },
];

const PACE_ACTIVITIES_PER_DAY: Record<string, number> = {
  Relaxed: 3,
  Balanced: 4,
  Packed: 5,
};

export const MIN_ACTIVITIES_PER_DAY = 2;
export const MAX_ACTIVITIES_PER_DAY = 6;
const DEFAULT_DAY_COUNT = 1;
// A generous ceiling (~2 months) rather than a tight one -- long trips (a
// month or more) should still generate a full day-by-day breakdown instead
// of silently truncating.
const MAX_DAYS = 60;

const BUDGET_FLAVOR: Record<string, string> = {
  'Budget-friendly': ' Kept local and easy on the wallet.',
  'Mid-range': ' Comfortable without overdoing it.',
  Premium: ' Leaning into a more boutique, elevated pick.',
};

function resolveCenter(destination: string): Coordinate {
  const key = destination.trim().toLowerCase();
  return CITY_CENTERS[key] ?? FALLBACK_CENTER;
}

export function isKnownDestination(destination: string): boolean {
  return destination.trim().toLowerCase() in CITY_CENTERS;
}

export function resolveActivitiesPerDay(preferences: TripPreferences): number {
  if (preferences.activitiesPerDay > 0) {
    return Math.min(
      Math.max(preferences.activitiesPerDay, MIN_ACTIVITIES_PER_DAY),
      MAX_ACTIVITIES_PER_DAY
    );
  }
  return PACE_ACTIVITIES_PER_DAY[preferences.pace] ?? 3;
}

function tripDayCount(preferences: TripPreferences): number {
  const { start, end } = preferences.dateRange;
  if (!start || !end) {
    return DEFAULT_DAY_COUNT;
  }

  const startDate = new Date(start);
  const endDate = new Date(end);
  const difference = endDate.getTime() - startDate.getTime();

  if (Number.isNaN(difference) || difference < 0) {
    return DEFAULT_DAY_COUNT;
  }

  const days = Math.floor(difference / 86_400_000) + 1;
  return Math.min(Math.max(days, 1), MAX_DAYS);
}

function addDays(dateString: string, days: number): string {
  const date = new Date(dateString);
  date.setDate(date.getDate() + days);
  return date.toISOString().slice(0, 10);
}

export function generateItineraryDays(preferences: TripPreferences): ItineraryDay[] {
  const center = resolveCenter(preferences.destination);
  // Falls back to "Lisbon" (not a generic "This city") so stop names read
  // naturally -- it matches FALLBACK_CENTER, so the label and the actual
  // pinned coordinates always agree.
  const destinationLabel = preferences.destination.trim() || 'Lisbon';
  const dayCount = tripDayCount(preferences);
  const activitiesPerDay = resolveActivitiesPerDay(preferences);

  const matchedTemplates = INTEREST_TEMPLATES.filter(
    (template) => template.interest && preferences.interests.includes(template.interest)
  );
  // Prioritize templates tied to the traveler's own selected interests, then
  // pad out with the generic pool -- combining (rather than falling back to
  // generic only) keeps every stop distinct even when few/no interests
  // were selected, since the combined pool is always >= 5 entries.
  const pool = matchedTemplates.length > 0 ? [...matchedTemplates, ...GENERIC_TEMPLATES] : GENERIC_TEMPLATES;
  const hiddenGemTemplate = INTEREST_TEMPLATES.find((t) => t.category === 'hidden-gem');
  const budgetFlavor = BUDGET_FLAVOR[preferences.budget] ?? '';

  // No real geocoding for a free-typed starting point (hotel/Airbnb address)
  // -- anchor it at the city center, same as every other mock coordinate.
  // Same starting point every day, since it's where each day's route begins.
  const startingPointLabel = preferences.startingPoint.trim();
  const startingPoint: StartingPoint | null = startingPointLabel
    ? { label: startingPointLabel, lat: center.lat, lng: center.lng }
    : null;

  const days: ItineraryDay[] = [];
  let globalIndex = 0;

  for (let day = 0; day < dayCount; day += 1) {
    const stops: Stop[] = [];

    for (let i = 0; i < activitiesPerDay; i += 1) {
      const isLastStopOfTrip = day === dayCount - 1 && i === activitiesPerDay - 1;
      const template =
        preferences.avoidTouristTraps && isLastStopOfTrip && hiddenGemTemplate
          ? hiddenGemTemplate
          : pool[globalIndex % pool.length];
      // Rotate which offset a day starts from so consecutive days don't
      // scatter their pins in the exact same pattern.
      const offset = STOP_OFFSETS[(globalIndex + day) % STOP_OFFSETS.length];

      stops.push({
        id: `day${day + 1}-stop${i + 1}`,
        dayNumber: day + 1,
        order: i + 1,
        name: template.name(destinationLabel),
        category: template.category,
        lat: center.lat + offset.lat,
        lng: center.lng + offset.lng,
        timeOfDay: TIME_SEQUENCE[i % TIME_SEQUENCE.length],
        reason: `${template.reason(destinationLabel)}${budgetFlavor}`,
      });

      globalIndex += 1;
    }

    days.push({
      dayNumber: day + 1,
      date: preferences.dateRange.start ? addDays(preferences.dateRange.start, day) : null,
      stops,
      startingPoint,
    });
  }

  return days;
}
