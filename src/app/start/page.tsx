
'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Icons } from '@/components/icons';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { BarChart, Car, Gavel, Heart, Settings, ArrowRight } from 'lucide-react';
import Link from 'next/link';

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
    const [selectedRole, setSelectedRole] = useState<string | null>(null);
    const router = useRouter();

    const handleContinue = () => {
        const role = roles.find(r => r.name === selectedRole);
        if (role) {
            router.push(role.href);
        }
    };
    
    const selectedRoleData = roles.find(r => r.name === selectedRole);
    const Icon = selectedRoleData?.icon;

    return (
        <div className="flex min-h-screen flex-col gradient-background">
            <header className="sticky top-0 z-50 w-full border-b border-border/40 bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
                <div className="container flex h-14 max-w-screen-2xl items-center justify-between">
                <Link href="/" className="mr-6 flex items-center space-x-2">
                    <Icons.logo className="h-6 w-6" aria-hidden />
                    <span className="font-bold">RallyStream</span>
                </Link>
                </div>
            </header>
            <main className="flex flex-1 flex-col items-center justify-center p-4">
                 <section className="w-full max-w-md">
                    <Card className="shadow-2xl shadow-primary/10">
                        <CardHeader className="text-center">
                            <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-primary/10 text-primary">
                               {Icon ? <Icon className="h-8 w-8" /> : <Settings className="h-8 w-8" />}
                            </div>
                            <CardTitle className="text-3xl font-bold tracking-tight">Choose Your Role</CardTitle>
                            <CardDescription className="text-base">How will you use RallyStream? This helps us tailor your experience.</CardDescription>
                        </CardHeader>
                        <CardContent className="space-y-6">
                            <Select onValueChange={setSelectedRole} value={selectedRole ?? ''}>
                                <SelectTrigger className="h-12 text-base">
                                    <SelectValue placeholder="Select your primary role..." />
                                </SelectTrigger>
                                <SelectContent>
                                    {roles.map((role) => {
                                        const RoleIcon = role.icon;
                                        return (
                                            <SelectItem key={role.name} value={role.name}>
                                                <div className="flex items-center gap-3">
                                                    <RoleIcon className="h-5 w-5 text-muted-foreground" />
                                                    <div>
                                                        <p className="font-semibold">{role.name}</p>
                                                        <p className="text-xs text-muted-foreground">{role.description}</p>
                                                    </div>
                                                </div>
                                            </SelectItem>
                                        )
                                    })}
                                </SelectContent>
                            </Select>
                            <Button 
                                onClick={handleContinue} 
                                disabled={!selectedRole}
                                className="w-full h-12 text-lg"
                                size="lg"
                            >
                                Continue <ArrowRight className="ml-2 h-5 w-5" />
                            </Button>
                        </CardContent>
                    </Card>
                 </section>
            </main>
        </div>
    )
}
