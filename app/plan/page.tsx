import type { Metadata } from 'next';
import { TripPlannerPage } from './TripPlannerPage';

export const metadata: Metadata = {
  title: 'Trip Builder | Wandr',
  description:
    'Build a personalized travel itinerary with Wandr in a guided step-by-step flow.',
};

export default function PlanPage() {
  return <TripPlannerPage />;
}
