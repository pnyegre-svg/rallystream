
import Link from 'next/link';
import {
  ArrowRight,
  Calendar,
  Car,
  MapPin,
  Shield,
  Timer,
  User,
  Briefcase,
  GanttChartSquare,
} from 'lucide-react';
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Icons } from '@/components/icons';
import {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
} from '@/components/ui/carousel';

export const dynamic = 'force-static';
export const revalidate = 3600;

const featuredEvents = [
  {
    name: 'Rally Finland',
    date: 'August 1-4, 2024',
    location: 'Jyväskylä, Finland',
    status: 'Live',
    href: '/events/rally-finland-2024',
  },
  {
    name: 'Acropolis Rally Greece',
    date: 'September 5-8, 2024',
    location: 'Lamia, Greece',
    status: 'Upcoming',
    href: '#',
  },
  {
    name: 'Rally Chile',
    date: 'September 26-29, 2024',
    location: 'Biobío, Chile',
    status: 'Upcoming',
    href: '#',
  },
   {
    name: 'Safari Rally Kenya',
    date: 'June 27-30, 2024',
    location: 'Naivasha, Kenya',
    status: 'Recap',
    href: '#',
  },
];

const roles = [
  {
    name: 'Fan',
    description: 'Watch live. Zero friction.',
    icon: GanttChartSquare,
    href: '/dashboard',
  },
  {
    name: 'Competitor',
    description: 'Register, race, get official results.',
    icon: User,
    href: '/competitors/kalle-rovanpera',
  },
  {
    name: 'Organizer',
    description: 'Run your event—end-to-end.',
    icon: Briefcase,
    href: '/dashboard/ops?mode=organizer',
  },
  {
    name: 'Timekeeper',
    description: 'Capture times, even offline.',
    icon: Timer,
    href: '/dashboard/ops?mode=timekeeper',
  },
  {
    name: 'Steward',
    description: 'Make it fair. Publish official.',
    icon: Shield,
    href: '/dashboard/steward',
  },
] as const;

export default function HomePage() {
  return (
    <div className="flex min-h-screen flex-col bg-background">
      <header className="sticky top-0 z-50 w-full border-b border-border/40 bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
        <div className="container flex h-14 max-w-screen-2xl items-center">
          <Link href="/" className="mr-6 flex items-center space-x-2">
            <Icons.logo className="h-6 w-6" aria-hidden />
            <span className="font-bold">RallyStream</span>
          </Link>
          <div className="ml-auto flex items-center gap-2">
             <Button variant="ghost">Sign In</Button>
             <Button>Sign Up</Button>
          </div>
        </div>
      </header>

      <main id="main" className="flex-1">
        {/* Hero Section */}
        <section className="container py-12 text-center lg:py-20">
              <h1
                className="text-4xl font-bold leading-tight tracking-tighter md:text-6xl lg:leading-[1.1]"
              >
                Follow RallyStream Live
              </h1>
              <p className="mx-auto mt-4 max-w-[750px] text-lg text-muted-foreground sm:text-xl">
                The ultimate platform for the entire rally lifecycle. No account needed to follow live results.
              </p>
               <div className="mt-6 flex justify-center gap-4">
                <Button size="lg" asChild>
                    <Link href="/events/rally-finland-2024">
                        Follow Live <ArrowRight className="ml-2" />
                    </Link>
                </Button>
                <Button size="lg" variant="outline">
                    Browse All Events
                </Button>
            </div>
        </section>

        {/* Featured Events Section */}
        <section className="container py-8">
            <h2 className="mb-6 text-3xl font-bold">Featured Events</h2>
            <Carousel
              opts={{
                align: 'start',
                loop: true,
              }}
              className="w-full"
            >
              <CarouselContent>
                {featuredEvents.map((event, index) => (
                  <CarouselItem key={index} className="md:basis-1/2 lg:basis-1/3">
                    <div className="p-1">
                      <Card className="flex h-full flex-col">
                        <CardHeader>
                          <div className="flex items-center justify-between">
                            <CardTitle>{event.name}</CardTitle>
                            {event.status === 'Live' && <Badge variant="destructive" className="animate-pulse">Live</Badge>}
                            {event.status === 'Upcoming' && <Badge variant="secondary">Upcoming</Badge>}
                             {event.status === 'Recap' && <Badge variant="outline">Recap</Badge>}
                          </div>
                          <CardDescription className="flex items-center gap-2 pt-2">
                            <Calendar className="h-4 w-4" /> {event.date}
                          </CardDescription>
                          <CardDescription className="flex items-center gap-2">
                            <MapPin className="h-4 w-4" /> {event.location}
                          </CardDescription>
                        </CardHeader>
                        <CardContent className="flex-1"></CardContent>
                        <CardFooter>
                          <Button asChild className="w-full">
                            <Link href={event.href}>
                              {event.status === 'Recap' ? 'View Results' : 'Go to Event Hub'}
                              <ArrowRight className="ml-2 h-4 w-4" />
                            </Link>
                          </Button>
                        </CardFooter>
                      </Card>
                    </div>
                  </CarouselItem>
                ))}
              </CarouselContent>
              <CarouselPrevious />
              <CarouselNext />
            </Carousel>
        </section>

        {/* Roles Section */}
        <section className="container py-12">
           <div className="mx-auto max-w-3xl text-center">
             <h2 className="text-3xl font-bold sm:text-4xl">How will you use RallyStream?</h2>
             <p className="mt-4 text-muted-foreground">
                First, create an account. Then, select the role that best fits you. You can request additional roles later.
             </p>
              <Button size="lg" className="mt-6">
                Get Started <ArrowRight className="ml-2" />
              </Button>
           </div>

            <div className="mx-auto mt-12 grid max-w-5xl gap-4 sm:grid-cols-2 lg:grid-cols-3">
                 {roles.map((role) => {
                  const Icon = role.icon;
                  return (
                      <Card key={role.name} className="h-full text-left">
                        <CardHeader>
                          <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-primary/10 text-primary">
                            <Icon className="h-6 w-6" aria-hidden />
                          </div>
                          <CardTitle>{role.name}</CardTitle>
                        </CardHeader>
                        <CardContent>
                          <p className="text-muted-foreground">{role.description}</p>
                        </CardContent>
                      </Card>
                  );
                })}
            </div>
        </section>
      </main>

      <footer className="py-6 md:px-8 md:py-0">
        <div className="container flex flex-col items-center justify-between gap-4 md:h-24 md:flex-row">
          <p className="text-balance text-center text-sm leading-loose text-muted-foreground md:text-left">
            Built by enthusiasts, for enthusiasts.
          </p>
        </div>
      </footer>
       <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify({
              "@context": "https://schema.org",
              "@type": "WebSite",
              name: "RallyStream",
              url:
                (process.env.NEXT_PUBLIC_SITE_URL as string) ??
                "http://localhost:9002",
              description:
                "Live rally results, event discovery, and AI-powered highlights.",
            }),
          }}
        />
    </div>
  );
}
