
import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import {
  Calendar,
  Flag,
  ListOrdered,
  Newspaper,
  Users,
  Video,
  Wrench,
  ArrowRight,
} from 'lucide-react';

import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { DashboardPageContent } from '@/components/dashboard-page-content';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Live Dashboard | RallyStream',
  description: 'Live results, streaming, and event information.',
};

const leaderboardData = [
  { pos: 1, name: 'K. Rovanperä', car: 'Toyota GR Yaris Rally1', time: '1:12:45.3' },
  { pos: 2, name: 'S. Ogier', car: 'Toyota GR Yaris Rally1', time: '+0:12.1' },
  { pos: 3, name: 'T. Neuville', car: 'Hyundai i20 N Rally1', time: '+0:25.7' },
  { pos: 4, name: 'O. Tänak', car: 'Hyundai i20 N Rally1', time: '+0:45.2' },
  { pos: 5, name: 'E. Evans', car: 'Toyota GR Yaris Rally1', time: '+1:02.0' },
] as const;

const scheduleData = [
  { stage: 'SS1', name: 'Mountain Pass', time: '10:00', status: 'Completed' },
  { stage: 'SS2', name: 'Forest Sprint', time: '11:30', status: 'Live' },
  { stage: 'SS3', name: 'Lakeside', time: '14:00', status: 'Upcoming' },
  { stage: 'SS4', name: 'Night Stage', time: '19:00', status: 'Upcoming' },
] as const;

const roleInfo = {
  fan: { title: 'Fan Dashboard', description: 'Welcome! Follow the live action.' },
  competitor: { title: 'Competitor Dashboard', description: 'Good luck! Here is your live data.' },
  organizer: { title: 'Organizer Dashboard', description: 'Manage your event in real-time.' },
  timekeeper: { title: 'Timekeeper Dashboard', description: 'Log times with precision.' },
  default: { title: 'Live Dashboard', description: 'Follow the rally in real-time.' },
} as const;

interface DashboardPageProps {
  searchParams?: Record<string, string | string[] | undefined>;
}

export default function DashboardPage({ searchParams }: DashboardPageProps) {
  const roleParam = searchParams?.role;
  const role =
    (Array.isArray(roleParam) ? roleParam[0] : roleParam)?.toLowerCase() ?? 'default';

  return (
    <DashboardPageContent role={role} roleInfo={roleInfo}>
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        {/* Featured Event */}
        <Card className="col-span-1 md:col-span-2 lg:col-span-4" aria-labelledby="featured-event-title">
           <CardHeader>
            <CardTitle id="featured-event-title">Featured Event: Rally Finland</CardTitle>
            <CardDescription>
              Jump into the action. View the full schedule, map, and live feed.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Button asChild>
              <Link href="/events/rally-finland-2024">
                Go to Event Hub <ArrowRight className="ml-2 h-4 w-4" />
              </Link>
            </Button>
          </CardContent>
        </Card>

        {/* Live Stream */}
        <Card className="col-span-1 md:col-span-2 lg:col-span-2" aria-labelledby="live-stream-title">
          <CardHeader className="flex flex-row items-center justify-between">
            <div className="flex items-center gap-2">
              <Video className="h-5 w-5 text-primary" aria-hidden />
              <CardTitle id="live-stream-title">Live Stream</CardTitle>
            </div>
            <Badge variant="destructive" className="animate-pulse" aria-label="Live now">
              LIVE
            </Badge>
          </CardHeader>
          <CardContent>
            <div className="aspect-video w-full overflow-hidden rounded-lg bg-muted">
              <Image
                src="https://placehold.co/800x450.png"
                alt="Live stream placeholder"
                width={800}
                height={450}
                className="h-full w-full object-cover"
                data-ai-hint="rally car race"
              />
            </div>
          </CardContent>
        </Card>

        {/* Leaderboard */}
        <Card className="col-span-1 md:col-span-2 lg:col-span-2" aria-labelledby="leaderboard-title">
          <CardHeader>
            <div className="flex items-center gap-2">
              <ListOrdered className="h-5 w-5 text-primary" aria-hidden />
              <CardTitle id="leaderboard-title">Overall Leaderboard</CardTitle>
            </div>
            <CardDescription>Live standings after the latest stage.</CardDescription>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="w-[50px]">Pos</TableHead>
                  <TableHead>Driver</TableHead>
                  <TableHead>Car</TableHead>
                  <TableHead className="text-right">Time</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {leaderboardData.map((driver) => (
                  <TableRow key={driver.pos}>
                    <TableCell className="font-medium">{driver.pos}</TableCell>
                    <TableCell>{driver.name}</TableCell>
                    <TableCell className="hidden md:table-cell">{driver.car}</TableCell>
                    <TableCell className="text-right">{driver.time}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>

        {/* Schedule */}
        <Card aria-labelledby="schedule-title">
          <CardHeader>
            <div className="flex items-center gap-2">
              <Calendar className="h-5 w-5 text-primary" aria-hidden />
              <CardTitle id="schedule-title">Event Schedule</CardTitle>
            </div>
            <CardDescription>What's happening and when.</CardDescription>
          </CardHeader>
          <CardContent>
            {scheduleData.map((item) => (
              <div
                key={item.stage}
                className="mb-4 grid grid-cols-[25px_1fr] items-start pb-4 last:mb-0 last:pb-0"
              >
                <span className="flex h-2 w-2 translate-y-1 rounded-full bg-primary" />
                <div className="grid gap-1">
                  <p className="font-semibold">
                    {item.stage}: {item.name}
                  </p>
                  <div className="flex items-center justify-between">
                    <p className="text-sm text-muted-foreground">Start Time: {item.time}</p>
                    <Badge
                      variant={
                        item.status === 'Live'
                          ? 'destructive'
                          : item.status === 'Completed'
                          ? 'secondary'
                          : 'default'
                      }
                    >
                      {item.status}
                    </Badge>
                  </div>
                </div>
              </div>
            ))}
          </CardContent>
        </Card>

        {/* Role-specific cards */}
        {role === 'competitor' && (
          <Card aria-labelledby="perf-title">
            <CardHeader>
              <div className="flex items-center gap-2">
                <Flag className="h-5 w-5 text-primary" aria-hidden />
                <CardTitle id="perf-title">My Performance</CardTitle>
              </div>
              <CardDescription>Your latest stage results.</CardDescription>
            </CardHeader>
            <CardContent>
              <p>Stage SS2 Time: 12:01.5 (P2)</p>
              <p>Overall Position: 2nd</p>
            </CardContent>
          </Card>
        )}

        {role === 'organizer' && (
          <Card aria-labelledby="reg-title">
            <CardHeader>
              <div className="flex items-center gap-2">
                <Users className="h-5 w-5 text-primary" aria-hidden />
                <CardTitle id="reg-title">Registrations</CardTitle>
              </div>
              <CardDescription>Live entry statistics.</CardDescription>
            </CardHeader>
            <CardContent>
              <p>Total Entries: 85</p>
              <p>Checked In: 82</p>
              <p>On Stage: 75</p>
            </CardContent>
          </Card>
        )}

        {role === 'timekeeper' && (
          <Card aria-labelledby="timing-title">
            <CardHeader>
              <div className="flex items-center gap-2">
                <Wrench className="h-5 w-5 text-primary" aria-hidden />
                <CardTitle id="timing-title">Timing Control</CardTitle>
              </div>
              <CardDescription>Current stage assignment.</CardDescription>
            </CardHeader>
            <CardContent>
              <p>Current Stage: SS3 - Lakeside</p>
              <p>Status: Awaiting first car</p>
            </CardContent>
          </Card>
        )}

        {/* News */}
        <Card aria-labelledby="news-title">
          <CardHeader>
            <div className="flex items-center gap-2">
              <Newspaper className="h-5 w-5 text-primary" aria-hidden />
              <CardTitle id="news-title">Latest News</CardTitle>
            </div>
            <CardDescription>Updates from the rally.</CardDescription>
          </CardHeader>
          <CardContent className="grid gap-4">
            <div className="flex items-start gap-4">
              <Image
                src="https://placehold.co/100x100.png"
                alt="News"
                width={100}
                height={100}
                className="aspect-square w-20 rounded-md object-cover"
                data-ai-hint="rally media interview"
              />
              <div className="grid gap-1">
                <p className="font-semibold">Drama on Stage 2!</p>
                <p className="text-sm text-muted-foreground">Neuville reports suspension damage...</p>
              </div>
            </div>
            <div className="flex items-start gap-4">
              <Image
                src="https://placehold.co/100x100.png"
                alt="News"
                width={100}
                height={100}
                className="aspect-square w-20 rounded-md object-cover"
                data-ai-hint="rally driver helmet"
              />
              <div className="grid gap-1">
                <p className="font-semibold">Ogier pushes hard</p>
                <p className="text-sm text-muted-foreground">
                  The Frenchman is on a charge, closing the gap...
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </DashboardPageContent>
  );
}
