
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
        href: '/competitors/me', 
        icon: Car,
    },
    {
        name: 'Organizer',
        description: 'Set up events, manage entries, and oversee the rally.',
        href: '/competitors/me',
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
                    <div className="text-center">
                        <h1 className="text-3xl font-bold tracking-tight">How will you use RallyStream?</h1>
                        <p className="text-muted-foreground">Select your primary role. You can request additional roles later.</p>
                    </div>
                    <div className="flex flex-wrap justify-center gap-4">
                        {roles.map((role) => {
                            const Icon = role.icon;
                            return (
                                <Link href={role.href} key={role.name} className="group flex w-full md:w-[calc(50%-0.5rem)] lg:w-[calc(33.33%-1rem)]">
                                <Card className="flex w-full flex-col transition-all group-hover:border-primary group-hover:shadow-lg group-hover:-translate-y-1">
                                    <CardHeader className="flex-row items-center justify-between gap-4">
                                        <div className="flex items-center gap-4">
                                            <div className="rounded-full border bg-muted p-2 transition-transform duration-300 group-hover:scale-110 group-hover:rotate-6">
                                                <Icon className="h-6 w-6 text-primary" />
                                            </div>
                                            <CardTitle>{role.name}</CardTitle>
                                        </div>
                                        <ArrowRight className="h-5 w-5 text-muted-foreground opacity-0 transition-opacity group-hover:opacity-100" />
                                    </CardHeader>
                                    <CardContent className="flex-1">
                                        <CardDescription>{role.description}</CardDescription>
                                    </CardContent>
                                </Card>
                                </Link>
                            )
                        })}
                    </div>
                 </section>
            </main>
        </div>
    )
}
