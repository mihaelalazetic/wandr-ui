export const mockDestinations = [
  { 
    name: 'Paris', 
    image: 'https://images.unsplash.com/photo-1502602898657-3e91760cbb34?w=400&h=300&fit=crop', 
    description: 'City of Love & Art' 
  },
  { 
    name: 'Tokyo', 
    image: 'https://images.unsplash.com/photo-1540959375944-7049f642e9ad?w=400&h=300&fit=crop', 
    description: 'Modern & Traditional' 
  },
  { 
    name: 'Barcelona', 
    image: 'https://images.unsplash.com/photo-1579934328381-ddda3e7e79d9?w=400&h=300&fit=crop', 
    description: 'Art & Architecture' 
  },
  { 
    name: 'New York', 
    image: 'https://images.unsplash.com/photo-1496442226666-8d4d0e62e6e9?w=400&h=300&fit=crop', 
    description: 'The City That Never Sleeps' 
  },
  { 
    name: 'Dubai', 
    image: 'https://images.unsplash.com/photo-1512453316268-88fe1d18ce2d?w=400&h=300&fit=crop', 
    description: 'Luxury & Desert' 
  },
  { 
    name: 'Bali', 
    image: 'https://images.unsplash.com/photo-1537225228614-b4551eb1d444?w=400&h=300&fit=crop', 
    description: 'Tropical Paradise' 
  },
];

export const mockTrips = [
  {
    id: '1',
    destination: 'Paris',
    startDate: '2024-06-15',
    endDate: '2024-06-20',
    days: 6,
    travelStyle: 'couple',
    pace: 'balanced',
    interests: ['food', 'museums', 'monuments', 'photography'],
    budget: 'medium',
    image: 'https://images.unsplash.com/photo-1502602898657-3e91760cbb34?w=800&h=600&fit=crop',
  },
];

export const mockPlaces = [
  {
    id: '1',
    name: 'Eiffel Tower',
    category: 'monuments',
    description: 'Iconic iron lattice tower on Champ de Mars',
    image: 'https://images.unsplash.com/photo-1502602898657-3e91760cbb34?w=500&h=500&fit=crop',
    rating: 4.7,
    estimatedVisitTime: 120,
    estimatedCost: 25,
    coordinates: { lat: 48.8584, lng: 2.2945 },
  },
];
