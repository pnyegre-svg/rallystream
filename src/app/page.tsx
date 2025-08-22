
import Link from "next/link";
import { Users, User, UserCog, Timer, ArrowRight, Car, GanttChartSquare, Wrench, Shield, Briefcase } from "lucide-react";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Icons } from "@/components/icons";

export const dynamic = "force-static";
export const revalidate = 3600;

const roles = [
  {
    name: "Fan",
    description: "Follow the action with live results, news, and community.",
    icon: GanttChartSquare,
    href: "/dashboard",
  },
  {
    name: "Competitor",
    description: "Manage your profile, track results, and view your history.",
    icon: User,
    href: "/competitors/kalle-rovanpera",
  },
  {
    name: "Organizer",
    description: "Set up events, manage entries, and oversee the rally.",
    icon: Briefcase,
    href: "/dashboard/ops?mode=organizer",
  },
  {
    name: "Timekeeper",
    description: "Capture start, intermediate, and finish times reliably.",
    icon: Timer,
    href: "/dashboard/ops?mode=timekeeper",
  },
  {
    name: "Steward",
    description: "Resolve conflicts, apply penalties, and ensure fairness.",
    icon: Shield,
    href: "/dashboard/ops?mode=steward",
  },
] as const;

export default function HomePage() {
  return (
    <div className="flex min-h-screen flex-col bg-background">
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[100] focus:rounded-md focus:bg-primary focus:px-3 focus:py-2 focus:text-primary-foreground"
      >
        Skip to main content
      </a>

      <header className="sticky top-0 z-50 w-full border-b border-border/40 bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
        <div className="container flex h-14 max-w-screen-2xl items-center">
          <Link href="/" className="mr-6 flex items-center space-x-2">
            <Icons.logo className="h-6 w-6" aria-hidden />
            <span className="font-bold">RallyStream</span>
            <span className="sr-only">Home</span>
          </Link>
        </div>
      </header>

      <main id="main" className="flex-1">
        <div className="container relative py-8 md:py-12 lg:py-16">
          <div className="grid items-start gap-12 lg:grid-cols-2">
            <section
              aria-labelledby="hero-title"
              className="flex flex-col items-start gap-2 text-left"
            >
              <Badge
                variant="secondary"
                className="rounded-full px-4 py-1 text-sm font-medium"
              >
                <Car className="mr-2 h-4 w-4" aria-hidden />
                The Heart of the Rally
              </Badge>

              <h1
                id="hero-title"
                className="text-3xl font-bold leading-tight tracking-tighter md:text-6xl lg:leading-[1.1]"
              >
                One Platform, Every Checkpoint
              </h1>

              <p className="max-w-[750px] text-lg text-muted-foreground sm:text-xl">
                From event discovery and live timing to a thriving fan community
                and marketplace, RallyStream handles the entire rally lifecycle.
              </p>

              <div className="flex w-full items-center justify-start gap-4 py-4 md:pb-10">
                <Button asChild>
                  <Link href="/dashboard" aria-label="Go to dashboard">
                    View Dashboard <ArrowRight className="ml-2 h-4 w-4" aria-hidden />
                  </Link>
                </Button>
              </div>
            </section>

            <section
              aria-labelledby="roles-title"
              className="space-y-6"
            >
              <div className="mx-auto flex max-w-5xl flex-col items-center space-y-4 text-center">
                <h2
                  id="roles-title"
                  className="text-3xl font-bold leading-[1.1] sm:text-3xl md:text-5xl"
                >
                  Find Your Role
                </h2>
                <p className="max-w-[85%] leading-normal text-muted-foreground sm:text-lg sm:leading-7">
                  Whether you&apos;re behind the wheel or behind the scenes,
                  RallyStream is built for you. Select your role to get started.
                </p>
              </div>

              <div className="mx-auto grid justify-center gap-4 sm:grid-cols-2 md:max-w-[64rem]">
                {roles.slice(0, 4).map((role) => {
                  const Icon = role.icon;
                  return (
                    <Link
                      href={role.href}
                      key={role.name}
                      aria-label={`Choose ${role.name} role`}
                      className="outline-none"
                    >
                      <Card className="h-full transform-gpu transition-all duration-300 ease-in-out hover:-translate-y-2 hover:shadow-xl focus-visible:ring-2 focus-visible:ring-primary">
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
                    </Link>
                  );
                })}
                 <Link
                      href={roles[4].href}
                      key={roles[4].name}
                      aria-label={`Choose ${roles[4].name} role`}
                      className="outline-none sm:col-span-2"
                    >
                      <Card className="h-full transform-gpu transition-all duration-300 ease-in-out hover:-translate-y-2 hover:shadow-xl focus-visible:ring-2 focus-visible:ring-primary">
                        <CardHeader>
                          <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-primary/10 text-primary">
                            <Shield className="h-6 w-6" aria-hidden />
                          </div>
                          <CardTitle>{roles[4].name}</CardTitle>
                        </CardHeader>
                        <CardContent>
                          <p className="text-muted-foreground">{roles[4].description}</p>
                        </CardContent>
                      </Card>
                    </Link>
              </div>
            </section>
          </div>
        </div>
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
      </main>

      <footer className="py-6 md:px-8 md:py-0">
        <div className="container flex flex-col items-center justify-between gap-4 md:h-24 md:flex-row">
          <p className="text-balance text-center text-sm leading-loose text-muted-foreground md:text-left">
            Built by enthusiasts, for enthusiasts.
          </p>
        </div>
      </footer>
    </div>
  );
}
