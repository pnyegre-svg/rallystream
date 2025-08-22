
'use client';

import Image from 'next/image';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  ChevronRight,
} from 'lucide-react';
import { GoogleAuthProvider, signInWithPopup, AuthError } from 'firebase/auth';
import { auth } from '@/lib/firebase.client';
import { useToast } from '@/hooks/use-toast';


import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Icons } from '@/components/icons';
import {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
} from '@/components/ui/carousel';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';

const featuredEvents = [
  {
    name: 'Rally Finland',
    status: 'Live' as const,
    date: 'August 1-4, 2024',
    location: 'Jyväskylä, Finland',
    href: '/events/rally-finland-2024',
    image: 'https://placehold.co/600x400.png',
    aiHint: 'rally car finland',
  },
  {
    name: 'Acropolis Rally Greece',
    status: 'Upcoming' as const,
    date: 'September 5-8, 2024',
    location: 'Lamia, Greece',
    href: '#',
    image: 'https://placehold.co/600x400.png',
    aiHint: 'rally car greece',
  },
  {
    name: 'Rally Chile',
    status: 'Upcoming' as const,
    date: 'September 26-29, 2024',
    location: 'Biobío, Chile',
    href: '#',
    image: 'https://placehold.co/600x400.png',
    aiHint: 'rally car chile',
  },
  {
    name: 'Safari Rally Kenya',
    status: 'Recap' as const,
    date: 'June 27-30, 2024',
    location: 'Naivasha, Kenya',
    href: '#',
    image: 'https://placehold.co/600x400.png',
    aiHint: 'rally car kenya',
  },
];

export default function HomePage() {
  const router = useRouter();
  const { toast } = useToast();

  const handleGoogleSignIn = async () => {
    const provider = new GoogleAuthProvider();
    try {
      await signInWithPopup(auth, provider);
      router.push('/start');
    } catch (error) {
      const authError = error as AuthError;
      if (authError.code === 'auth/popup-closed-by-user' || authError.code === 'auth/cancelled-popup-request') {
        toast({
          title: 'Sign-in Cancelled',
          description: 'You closed the sign-in window before completing the process.',
          variant: 'default',
        });
      } else {
        console.error("Error signing in with Google: ", error);
        toast({
          title: 'Sign-in Error',
          description: 'An unexpected error occurred during sign-in. Please try again.',
          variant: 'destructive',
        });
      }
    }
  };

  return (
    <div className="flex min-h-screen flex-col bg-background">
      <header className="sticky top-0 z-50 w-full border-b border-border/40 bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
        <div className="container flex h-14 max-w-screen-2xl items-center">
          <Link href="/" className="mr-6 flex items-center space-x-2">
            <Icons.logo className="h-6 w-6" aria-hidden />
            <span className="font-bold">RallyStream</span>
          </Link>
          <div className="ml-auto flex items-center gap-2">
            <Button variant="ghost" asChild>
              <Link href="/login">Sign In</Link>
            </Button>
            <Dialog>
              <DialogTrigger asChild>
                <Button>Sign Up</Button>
              </DialogTrigger>
              <DialogContent className="sm:max-w-md">
                <DialogHeader>
                  <DialogTitle>Create an account</DialogTitle>
                  <DialogDescription>
                    Choose your preferred method to sign up for RallyStream.
                  </DialogDescription>
                </DialogHeader>
                <div className="grid gap-4">
                  <Button variant="outline" onClick={handleGoogleSignIn}>
                    <Icons.logo className="mr-2 h-4 w-4" />
                    Sign up with Google
                  </Button>
                  <div className="relative">
                    <div className="absolute inset-0 flex items-center">
                      <span className="w-full border-t" />
                    </div>
                    <div className="relative flex justify-center text-xs uppercase">
                      <span className="bg-background px-2 text-muted-foreground">
                        Or continue with
                      </span>
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="grid gap-2">
                      <Label htmlFor="first-name">First Name</Label>
                      <Input id="first-name" placeholder="Max" />
                    </div>
                    <div className="grid gap-2">
                      <Label htmlFor="last-name">Last Name</Label>
                      <Input id="last-name" placeholder="Power" />
                    </div>
                  </div>
                  <div className="grid gap-2">
                    <Label htmlFor="email">Email</Label>
                    <Input id="email" type="email" placeholder="m@example.com" />
                  </div>
                   <div className="grid gap-2">
                    <Label htmlFor="password">Password</Label>
                    <Input id="password" type="password" />
                  </div>
                  <Button asChild>
                    <Link href="/start">Create Account</Link>
                  </Button>
                </div>
                 <p className="px-8 text-center text-sm text-muted-foreground">
                    By clicking continue, you agree to our{' '}
                    <Link href="/terms" className="underline underline-offset-4 hover:text-primary">
                        Terms of Service
                    </Link>{' '}
                    and{' '}
                    <Link href="/privacy" className="underline underline-offset-4 hover:text-primary">
                        Privacy Policy
                    </Link>
                    .
                </p>
              </DialogContent>
            </Dialog>
          </div>
        </div>
      </header>
      <main className="flex-1">
        <section className="container space-y-6 py-8 text-center md:py-12 lg:py-16">
          <div className="mx-auto flex max-w-[58rem] flex-col items-center space-y-4 text-center">
            <h1 className="text-balance text-4xl font-bold leading-tight tracking-tighter md:text-6xl">
              Follow RallyStream Live
            </h1>
            <p className="max-w-[90%] text-balance text-muted-foreground sm:text-lg">
              The ultimate platform for the entire rally lifecycle. No account
              needed to follow live results.
            </p>
            <div className="flex gap-4">
               <Button asChild>
                <Link href="/start">Get Started</Link>
              </Button>
              <Button variant="outline" asChild>
                <Link href="/events/rally-finland-2024">
                  Follow Live <ChevronRight className="ml-2" />
                </Link>
              </Button>
            </div>
          </div>
        </section>

        <section
          id="featured-events"
          className="container space-y-6 py-8 md:py-12 lg:py-16"
        >
          <div className="mx-auto flex max-w-[58rem] flex-col items-center">
            <h2 className="text-3xl font-bold leading-[1.1] tracking-tighter sm:text-3xl md:text-5xl">
              Featured Events
            </h2>
          </div>
          <div className="w-full">
            <Carousel
              opts={{
                align: 'start',
                loop: true,
              }}
              className="w-full max-w-4xl mx-auto"
            >
              <CarouselContent>
                {featuredEvents.map((event) => (
                  <CarouselItem
                    key={event.name}
                    className="md:basis-1/2 lg:basis-1/3"
                  >
                    <div className="p-1">
                      <Card>
                        <CardHeader className="p-0">
                          <div className="relative h-64 w-full">
                            <Image
                              src={event.image}
                              alt={event.name}
                              fill
                              className="rounded-t-lg object-cover"
                              data-ai-hint={event.aiHint}
                            />
                          </div>
                        </CardHeader>
                        <CardContent className="p-6">
                          <div className="flex items-center justify-between">
                            <h3 className="text-xl font-semibold">
                              {event.name}
                            </h3>
                            <Badge
                              variant={
                                event.status === 'Live'
                                  ? 'destructive'
                                  : 'secondary'
                              }
                            >
                              {event.status}
                            </Badge>
                          </div>
                          <p className="mt-2 text-muted-foreground">
                            {event.date}
                          </p>
                          <p className="text-muted-foreground">
                            {event.location}
                          </p>
                          <Button asChild className="mt-4 w-full">
                            <Link href={event.href}>
                              {event.status === 'Recap'
                                ? 'View Results'
                                : 'Go to Event Hub'}
                            </Link>
                          </Button>
                        </CardContent>
                      </Card>
                    </div>
                  </CarouselItem>
                ))}
              </CarouselContent>
              <CarouselPrevious className="ml-12" />
              <CarouselNext className="mr-12" />
            </Carousel>
          </div>
        </section>
      </main>
    </div>
  );
}
