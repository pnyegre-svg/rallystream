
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

      <main id="main" className="flex-1"></main>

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
