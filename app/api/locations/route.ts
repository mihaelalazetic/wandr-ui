import { NextRequest, NextResponse } from 'next/server';

const BACKEND_BASE_URL = process.env.BACKEND_API_URL ?? 'http://localhost:8080';

export async function GET(request: NextRequest) {
  const location = request.nextUrl.searchParams.get('location') ?? '';
  return getLocations(location);
}

async function getLocations(location: string) {

  if (location.length < 3) {
    return NextResponse.json([]);
  }

  try {
    const res = await fetch(
      `${BACKEND_BASE_URL}/api/trips/locations?location=${encodeURIComponent(location)}`,
      {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
        },
        cache: 'no-store',
      }
    );

    if (!res.ok) {
      return NextResponse.json([], { status: res.status });
    }

    const cities: string[] = await res.json();
    return NextResponse.json(cities);
  } catch (error) {
    console.error('Failed to reach backend city search service', error);
    return NextResponse.json([], { status: 502 });
  }
}