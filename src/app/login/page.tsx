
'use client';

import Link from "next/link"
import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";

import { Button } from "@/components/ui/button"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Icons } from "@/components/icons"
import { useToast } from "@/hooks/use-toast";
import { sendSignInLink } from "./actions";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormMessage,
} from "@/components/ui/form";
import { Separator } from "@/components/ui/separator";


const emailLinkSchema = z.object({
    email: z.string().email({ message: "Please enter a valid email address." }),
});

type EmailLinkValues = z.infer<typeof emailLinkSchema>;

export default function LoginPage() {
    const [isSubmitting, setIsSubmitting] = useState(false);
    const { toast } = useToast();

    const form = useForm<EmailLinkValues>({
        resolver: zodResolver(emailLinkSchema),
        defaultValues: { email: "" },
    });
    
    const handleEmailLinkSubmit = async (values: EmailLinkValues) => {
        setIsSubmitting(true);
        try {
            await sendSignInLink(values.email);
            toast({
                title: 'Check your email',
                description: `A sign-in link has been sent to ${values.email}.`,
            });
            form.reset();
        } catch (error) {
            console.error("Failed to send sign-in link:", error);
            toast({
                variant: 'destructive',
                title: 'Error',
                description: 'Could not send sign-in link. Please try again.',
            });
        } finally {
            setIsSubmitting(false);
        }
    }


  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-background">
         <div className="absolute left-4 top-4">
            <Button variant="ghost" asChild>
                <Link href="/">&larr; Back to Home</Link>
            </Button>
        </div>
        <Card className="mx-auto max-w-sm w-full">
            <CardHeader>
                <CardTitle className="text-2xl">Login</CardTitle>
                <CardDescription>
                Sign in with a password or a secure link sent to your email.
                </CardDescription>
            </CardHeader>
            <CardContent>
                <div className="grid gap-4">
                    <Form {...form}>
                        <form onSubmit={form.handleSubmit(handleEmailLinkSubmit)} className="grid gap-4">
                            <FormField
                                control={form.control}
                                name="email"
                                render={({ field }) => (
                                    <FormItem>
                                    <Label htmlFor="email-link">Email</Label>
                                    <FormControl>
                                        <Input
                                            id="email-link"
                                            type="email"
                                            placeholder="m@example.com"
                                            {...field}
                                            disabled={isSubmitting}
                                        />
                                    </FormControl>
                                    <FormMessage />
                                    </FormItem>
                                )}
                            />
                             <Button type="submit" className="w-full" disabled={isSubmitting}>
                                {isSubmitting ? 'Sending...' : 'Email me a login link'}
                            </Button>
                        </form>
                    </Form>
                     <div className="relative">
                        <div className="absolute inset-0 flex items-center">
                            <span className="w-full border-t" />
                        </div>
                        <div className="relative flex justify-center text-xs uppercase">
                            <span className="bg-background px-2 text-muted-foreground">
                            Or
                            </span>
                        </div>
                    </div>
                    <Button variant="outline" className="w-full">
                        <Icons.logo className="mr-2 h-4 w-4" />
                        Sign in with Google
                    </Button>
                    <Separator />
                     <div className="grid gap-2">
                        <Label htmlFor="password-email">Sign in with password</Label>
                        <Input
                        id="password-email"
                        type="email"
                        placeholder="m@example.com"
                        required
                        />
                    </div>
                    <div className="grid gap-2">
                        <div className="flex items-center">
                        <Label htmlFor="password">Password</Label>
                        <Link href="#" className="ml-auto inline-block text-sm underline">
                            Forgot your password?
                        </Link>
                        </div>
                        <Input id="password" type="password" required />
                    </div>
                    <Button type="submit" className="w-full" variant="secondary">
                        Sign In
                    </Button>
                </div>
                <div className="mt-4 text-center text-sm">
                Don&apos;t have an account?{" "}
                <Link href="/start" className="underline">
                    Sign up
                </Link>
                </div>
            </CardContent>
        </Card>
    </div>
  )
}
