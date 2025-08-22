import dynamic from "next/dynamic";
import {
  Calendar,
  Cloud,
  Flag,
  MapPin,
  Newspaper,
  Wrench,
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
export const dynamic = "force-static";
export const revalidate = 120;

type Stage = { id:string; name:string; order:number; startTime?:{_seconds:number}; status:string; distanceKm?:number; startCoords?:{lat:number;lon:number}; finishCoords?:{lat:number;lon:number}; };
type EventDoc = { id:string; title:string; dateRange?:{start:{_seconds:number}; end:{_seconds:number}}; locationName?:string; coords?:{lat:number;lon:number}; servicePark?:{name:string;lat:number;lon:number;hours?:string}; };

async function fetchHub(eventId:string): Promise<{ event: EventDoc; stages: Stage[]; weather?: any } | null> {
  const base = process.env.NEXT_PUBLIC_FUNCTIONS_URL;
  if (!base) {
    console.error("NEXT_PUBLIC_FUNCTIONS_URL is not set");
    return null;
  }
  try {
    const res = await fetch(`${base}/getEventHub?eventId=${eventId}`, { next: { revalidate: 120 }});
    if (!res.ok) {
      console.error(`Failed to fetch event hub: ${res.status}`);
      return null;
    }
    return res.json();
  } catch (error) {
    console.error("Error fetching event hub:", error);
    return null;
  }
}

const MapClient = dynamic(() => import("./MapClient"), { ssr:false });
const LiveFeedClient = dynamic(() => import("./LiveFeedClient"), { ssr:false });

export default async function Page({ params }: { params:{ eventId:string }}) {
  const data = await fetchHub(params.eventId);
  if (!data) return <div className="container py-6">Event not found or failed to load.</div>;
  const { event, stages, weather } = data;

  const formatDate = (seconds: number) => new Date(seconds * 1000).toLocaleDateString(undefined, { month: 'long', day: 'numeric' });
  const formatTime = (seconds: number) => new Date(seconds * 1000).toLocaleTimeString(undefined, { hour: '2-digit', minute: '2-digit' });

  return (
    <div className="container space-y-6 py-6">
      {/* Header */}
      <header className="space-y-1">
        <h1 className="text-3xl font-bold tracking-tight">{event.title}</h1>
        <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-muted-foreground">
          <span>{event.locationName}</span>
          {event.dateRange && (
            <span>{formatDate(event.dateRange.start._seconds)} - {formatDate(event.dateRange.end._seconds)}</span>
          )}
        </div>
      </header>

      {/* Grid: schedule + map */}
      <section className="grid gap-6 md:grid-cols-5">
        {/* Schedule (RSC) */}
        <Card className="md:col-span-3">
          <CardHeader>
             <div className="flex items-center gap-2">
              <Calendar className="h-5 w-5" />
              <CardTitle>Schedule</CardTitle>
            </div>
          </CardHeader>
          <CardContent>
            <ul className="divide-y divide-border">
              {stages.map(s => (
                <li key={s.id} className="flex items-start justify-between gap-4 py-3">
                  <div className="flex items-center gap-3">
                    <div className="flex h-8 w-8 items-center justify-center rounded-full bg-primary/10 text-primary">
                      <Flag className="h-4 w-4" />
                    </div>
                    <div>
                      <div className="font-semibold">{s.order}. {s.name}</div>
                      <div className="text-sm text-muted-foreground">
                        {s.distanceKm ? `${s.distanceKm} km` : ""}
                        {s.startTime ? ` • ${formatTime(s.startTime._seconds)}` : ""}
                      </div>
                    </div>
                  </div>
                  <Badge variant={s.status === 'published' ? 'default' : 'secondary'} className="capitalize">{s.status}</Badge>
                </li>
              ))}
            </ul>
          </CardContent>
        </Card>

        {/* Map (client island) */}
        <Card className="md:col-span-2">
          <CardHeader>
            <div className="flex items-center gap-2">
              <MapPin className="h-5 w-5" />
              <CardTitle>Stages Map</CardTitle>
            </div>
          </CardHeader>
          <CardContent className="h-[360px] p-0">
            <MapClient event={event} stages={stages}/>
          </CardContent>
        </Card>
      </section>

      {/* Weather + Service Park */}
      <section className="grid gap-6 md:grid-cols-5">
        <Card className="md:col-span-2">
           <CardHeader>
             <div className="flex items-center gap-2">
              <Cloud className="h-5 w-5" />
              <CardTitle>Weather</CardTitle>
            </div>
          </CardHeader>
          <CardContent>
            {weather?.current ? (
              <div className="text-sm">
                <div className="font-bold text-2xl">{weather.current.temperature_2m}°C</div>
                <div>Wind: {weather.current.wind_speed_10m} m/s</div>
              </div>
            ) : (
              <div className="text-sm text-muted-foreground">No weather data available</div>
            )}
          </CardContent>
        </Card>

        <Card className="md:col-span-3">
          <CardHeader>
             <div className="flex items-center gap-2">
              <Wrench className="h-5 w-5" />
              <CardTitle>Service Park</CardTitle>
            </div>
          </CardHeader>
          <CardContent>
            {event.servicePark ? (
              <div className="text-sm">
                <div className="font-medium">{event.servicePark.name}</div>
                <div>{event.servicePark.hours ?? "Hours TBD"}</div>
                <div className="text-xs text-muted-foreground">Lat/Lon: {event.servicePark.lat}, {event.servicePark.lon}</div>
              </div>
            ) : (
              <div className="text-sm text-muted-foreground">No service park information</div>
            )}
          </CardContent>
        </Card>
      </section>

      {/* Live Feed (client island subscribes; pinned first) */}
      <Card>
        <CardHeader>
          <div className="flex items-center gap-2">
            <Newspaper className="h-5 w-5" />
            <CardTitle>Live Feed</CardTitle>
          </div>
        </CardHeader>
        <CardContent>
          <LiveFeedClient eventId={event.id}/>
        </CardContent>
      </Card>
    </div>
  );
}
