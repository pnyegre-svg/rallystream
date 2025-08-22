
import type { Metadata } from 'next';
import { Award, BarChart2, Car, MapPin, Shield, Trophy } from 'lucide-react';
import { User, getAuth } from 'firebase/auth';
import { auth as adminAuth } from '@/lib/firebase.server';

import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Separator } from '@/components/ui/separator';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from '@/components/ui/tooltip';
import { cookies } from 'next/headers';
import { app } from '@/lib/firebase.client';


const getCompetitorData = async (competitorId: string) => {
  const auth = getAuth(app);
  const cookieStore = cookies();
  const idToken = cookieStore.get('idToken')?.value
  const user = idToken ? await adminAuth.verifyIdToken(idToken) : null;
  // If the ID is 'me', we show a generic user profile.
  // Otherwise, we show a sample profile (Kalle's).
  if (competitorId === 'me' && user) {
    return {
      id: 'me',
      name: user.name || 'New User',
      country: 'N/A',
      avatarUrl: user.picture || 'https://placehold.co/128x128.png',
      team: 'RallyStream Motorsport',
      vehicle: {
        make: 'Your Make',
        model: 'Your Model',
        class: 'Rally2',
      },
      bio: 'This is your competitor profile. Update your bio, vehicle, and stats from the settings page.',
      stats: [
        { label: 'Rallies', value: '0', icon: Trophy },
        { label: 'Wins', value: '0', icon: Award },
        { label: 'Podiums', value: '0', icon: BarChart2 },
        { label: 'Stage Wins', value: '0', icon: Car },
      ],
      achievements: [],
      historicalResults: [],
    };
  }
  
  // Default to Kalle's profile for other IDs for demonstration
  return {
    id: competitorId,
    name: 'Kalle Rovanperä',
    country: 'FIN',
    avatarUrl: 'https://placehold.co/128x128.png',
    team: 'Toyota Gazoo Racing WRT',
    vehicle: {
      make: 'Toyota',
      model: 'GR Yaris Rally1',
      class: 'Rally1',
    },
    bio: 'Kalle Rovanperä is a Finnish rally driver. The son of former World Rally Championship driver Harri Rovanperä, he is the 2022 and 2023 World Rally Champion.',
    stats: [
      { label: 'Championships', value: '2', icon: Trophy },
      { label: 'Wins', value: '11', icon: Award },
      { label: 'Podiums', value: '20', icon: BarChart2 },
      { label: 'Stage Wins', value: '150+', icon: Car },
    ],
    achievements: [
      { name: '2023 WRC Champion', icon: Shield },
      { name: '2022 WRC Champion', icon: Shield },
      { name: 'Stage Winner', count: 3, icon: Car },
      { name: 'Power Stage Winner', count: 5, icon: Car },
    ],
    historicalResults: [
      { eventName: 'Rally Finland', year: 2023, position: 1, class: 'Rally1' },
      { eventName: 'Acropolis Rally', year: 2023, position: 1, class: 'Rally1' },
      { eventName: 'Rally Sweden', year: 2023, position: 4, class: 'Rally1' },
      { eventName: 'Monte Carlo Rally', year: 2023, position: 2, class: 'Rally1' },
      { eventName: 'Rally New Zealand', year: 2022, position: 1, class: 'Rally1' },
    ],
  };
};

export async function generateMetadata({ params }: { params: { competitorId: string } }): Promise<Metadata> {
  const competitor = await getCompetitorData(params.competitorId);
  const title = params.competitorId === 'me' ? 'My Profile' : competitor.name;
  return {
    title: `${title} | Competitor Profile`,
    description: `View the rally career, results, and achievements of ${competitor.name}.`,
  };
}

export default async function CompetitorProfilePage({ params }: { params: { competitorId: string } }) {
  const competitor = await getCompetitorData(params.competitorId);

  return (
    <div className="container mx-auto max-w-5xl py-8">
      <header className="flex flex-col items-center gap-6 sm:flex-row">
        <Avatar className="h-24 w-24 border-4 border-primary">
          <AvatarImage src={competitor.avatarUrl} alt={competitor.name} data-ai-hint="driver portrait" />
          <AvatarFallback>{competitor.name.charAt(0)}</AvatarFallback>
        </Avatar>
        <div className="text-center sm:text-left">
          <h1 className="text-4xl font-bold tracking-tight">{competitor.name}</h1>
          <p className="text-xl text-muted-foreground">{competitor.team}</p>
          <div className="mt-2 flex items-center justify-center gap-2 sm:justify-start">
            <MapPin className="h-5 w-5" />
            <span>{competitor.country}</span>
          </div>
        </div>
      </header>

      <Separator className="my-8" />

      <main className="grid grid-cols-1 gap-8 md:grid-cols-3">
        {/* Left column */}
        <div className="space-y-8 md:col-span-1">
          <Card>
            <CardHeader>
              <CardTitle>About</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-muted-foreground">{competitor.bio}</p>
            </CardContent>
          </Card>
          <Card>
            <CardHeader>
              <CardTitle>Vehicle</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2">
              <div className="flex items-center gap-2 font-semibold">
                <Car className="h-5 w-5 text-primary" />
                <span>
                  {competitor.vehicle.make} {competitor.vehicle.model}
                </span>
              </div>
              <Badge variant="secondary">{competitor.vehicle.class}</Badge>
            </CardContent>
          </Card>
           <Card>
            <CardHeader>
              <CardTitle>Badges & Achievements</CardTitle>
            </CardHeader>
            <CardContent>
                {competitor.achievements.length > 0 ? (
                  <TooltipProvider>
                    <div className="flex flex-wrap gap-2">
                      {competitor.achievements.map((ach, index) => {
                        const Icon = ach.icon;
                        return (
                          <Tooltip key={index}>
                            <TooltipTrigger>
                              <Badge variant="outline" className="flex items-center gap-1.5 p-2 text-sm">
                                <Icon className="h-4 w-4" />
                                {ach.name}
                                {ach.count && <span className="text-muted-foreground">x{ach.count}</span>}
                              </Badge>
                            </TooltipTrigger>
                            <TooltipContent>
                              <p>Achievement: {ach.name}</p>
                            </TooltipContent>
                          </Tooltip>
                        );
                      })}
                    </div>
                  </TooltipProvider>
                ) : (
                    <p className="text-sm text-muted-foreground">No achievements yet.</p>
                )}
            </CardContent>
          </Card>
        </div>

        {/* Right column */}
        <div className="space-y-8 md:col-span-2">
          <div className="grid grid-cols-2 gap-4 text-center sm:grid-cols-4">
            {competitor.stats.map((stat) => {
               const Icon = stat.icon;
              return (
              <Card key={stat.label} className="p-4">
                <Icon className="mx-auto h-8 w-8 text-primary" />
                <p className="mt-2 text-2xl font-bold">{stat.value}</p>
                <p className="text-sm text-muted-foreground">{stat.label}</p>
              </Card>
            )})}
          </div>
          <Card>
            <CardHeader>
              <CardTitle>Historical Results</CardTitle>
            </CardHeader>
            <CardContent>
                {competitor.historicalResults.length > 0 ? (
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Event</TableHead>
                        <TableHead>Year</TableHead>
                        <TableHead>Class</TableHead>
                        <TableHead className="text-right">Position</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {competitor.historicalResults.map((result, index) => (
                        <TableRow key={index}>
                          <TableCell className="font-medium">{result.eventName}</TableCell>
                          <TableCell>{result.year}</TableCell>
                          <TableCell>
                            <Badge variant="outline">{result.class}</Badge>
                          </TableCell>
                          <TableCell className="text-right font-bold">{result.position}</TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                ) : (
                    <p className="text-sm text-muted-foreground">No results to display.</p>
                )}
            </CardContent>
          </Card>
        </div>
      </main>
    </div>
  );
}
