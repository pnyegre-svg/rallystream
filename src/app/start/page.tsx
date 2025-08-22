
'use client';

import { useState } from 'react';
import { Icons } from '@/components/icons';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { ArrowRight, BarChart, Car, Gavel, Heart, Settings } from 'lucide-react';
import type { Metadata } from 'next';
import Link from 'next/link';

// Note: Metadata export is not used in a client component, but good practice for potential future conversion
// export const metadata: Metadata = {
//     title: 'Get Started | RallyStream',
//     description: 'Choose your role and get started with RallyStream.',
// };

const roles = [
    {
        name: 'Fan',
        description: 'Follow the action with live results, news, and community.',
        href: '/dashboard',
        icon: Heart,
    },
    {
        name: 'Competitor',
        description: 'Manage your profile, track results, and view your history.',
        href: '/competitors/user-profile', // Changed from hardcoded profile
        icon: Car,
    },
    {
        name: 'Organizer',
        description: 'Set up events, manage entries, and oversee the rally.',
        href: '/dashboard/ops?mode=organizer',
        icon: Settings,
    },
    {
        name: 'Timekeeper',
        description: 'Capture start, intermediate, and finish times reliably.',
        href: '/dashboard/ops?mode=timekeeper',
        icon: BarChart,
    },
    {
        name: 'Steward',
        description: 'Resolve conflicts, apply penalties, and ensure fairness.',
        href: '/dashboard/ops?mode=steward',
        icon: Gavel,
    },
];


export default function StartPage() {
    const [isAuthenticated, setIsAuthenticated] = useState(false);

    return (
        <div className="flex min-h-screen flex-col">
            <header className="sticky top-0 z-50 w-full border-b border-border/40 bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
                <div className="container flex h-14 max-w-screen-2xl items-center justify-between">
                <Link href="/" className="mr-6 flex items-center space-x-2">
                    <Icons.logo className="h-6 w-6" aria-hidden />
                    <span className="font-bold">RallyStream</span>
                </Link>
                </div>
            </header>
            <main className="flex flex-1 flex-col items-center justify-center p-4">
                 <section id="roles" className="w-full max-w-4xl space-y-8">
                    {isAuthenticated ? (
                         <>
                            <div className="text-center">
                                <h1 className="text-3xl font-bold tracking-tight">How will you use RallyStream?</h1>
                                <p className="text-muted-foreground">Select your primary role. You can request additional roles later.</p>
                            </div>
                            <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
                                {roles.map((role) => {
                                    const Icon = role.icon;
                                    return (
                                        <Link href={role.href} key={role.name} className="flex">
                                        <Card className="flex flex-1 flex-col transition-all hover:border-primary hover:shadow-lg">
                                            <CardHeader className="flex-row items-center gap-4">
                                                <div className="rounded-full border bg-muted p-2">
                                                    <Icon className="h-6 w-6 text-primary" />
                                                </div>
                                                <CardTitle>{role.name}</CardTitle>
                                            </CardHeader>
                                            <CardContent className="flex-1">
                                                <CardDescription>{role.description}</CardDescription>
                                            </CardContent>
                                        </Card>
                                        </Link>
                                    )
                                })}
                            </div>
                        </>
                    ) : (
                        <div className="flex flex-col items-center gap-6 text-center">
                             <Icons.logo className="h-12 w-12" />
                             <h1 className="text-3xl font-bold tracking-tight">Welcome to RallyStream</h1>
                             <p className="max-w-md text-muted-foreground">
                                Sign in or create an account to manage events, track your performance, or get official access as a timekeeper or steward.
                             </p>
                             <Button size="lg" onClick={() => setIsAuthenticated(true)}>
                                Sign In or Create Account
                                <ArrowRight className="ml-2" />
                            </Button>
                            <Button variant="link" asChild>
                                <Link href="/">Or browse events as a guest</Link>
                            </Button>
                        </div>
                    )}
                 </section>
            </main>
        </div>
    )
}
