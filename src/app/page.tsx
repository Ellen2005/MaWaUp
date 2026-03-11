'use client'; // <-- Add 'use client'

import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { ArrowRight, BrainCircuit, CalendarDays, Sparkles, Loader2 } from "lucide-react";
import Link from "next/link";
import { useUser } from "@/firebase";

export default function Dashboard() {
  const { user, isLoading } = useUser();

  if (isLoading) {
    return (
      <div className="flex h-[calc(100vh-10rem)] w-full items-center justify-center">
          <Loader2 className="h-8 w-8 animate-spin" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <Card className="bg-primary text-primary-foreground border-none shadow-lg overflow-hidden">
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="text-3xl font-bold">Welcome back, {user ? user.displayName : 'Student'}!</CardTitle>
              <CardDescription className="text-primary-foreground/80 mt-2">Ready to master your way up? Here's what you can do today.</CardDescription>
            </div>
            <div className="hidden sm:block opacity-80">
              <svg width="80" height="80" viewBox="0 0 40 40" fill="none" xmlns="http://www.w3.org/2000/svg">
                <rect width="40" height="40" rx="20" fill="hsl(var(--accent))"/>
                <rect x="10" y="16" width="6" height="8" rx="3" fill="hsl(var(--primary))"/>
                <rect x="24" y="16" width="6" height="8" rx="3" fill="hsl(var(--primary))"/>
                <path d="M14 28C14 26.8954 16.6863 26 20 26C23.3137 26 26 26.8954 26 28" stroke="hsl(var(--primary))" strokeWidth="2" strokeLinecap="round"/>
              </svg>
            </div>
          </div>
        </CardHeader>
      </Card>
      
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        <Card className="hover:shadow-md transition-shadow">
          <CardHeader>
            <div className="flex items-center gap-4">
              <div className="bg-accent/20 p-3 rounded-full">
                <CalendarDays className="h-6 w-6 text-accent-foreground" />
              </div>
              <CardTitle>Academic Planner</CardTitle>
            </div>
          </CardHeader>
          <CardContent>
            <p className="text-muted-foreground">You have 3 upcoming deadlines this week. Stay organized and on top of your tasks.</p>
            <Button asChild variant="link" className="px-0 mt-4 text-primary font-semibold">
              <Link href="/planner">Go to Planner <ArrowRight className="ml-2 h-4 w-4" /></Link>
            </Button>
          </CardContent>
        </Card>
        
        <Card className="hover:shadow-md transition-shadow">
          <CardHeader>
            <div className="flex items-center gap-4">
              <div className="bg-accent/20 p-3 rounded-full">
                <Sparkles className="h-6 w-6 text-accent-foreground" />
              </div>
              <CardTitle>MAWA Assistant</CardTitle>
            </div>
          </CardHeader>
          <CardContent>
            <p className="text-muted-foreground">Need help with a tough concept? Ask MAWA for explanations or summaries.</p>
            <Button asChild variant="link" className="px-0 mt-4 text-primary font-semibold">
              <Link href="/assistant">Ask MAWA <ArrowRight className="ml-2 h-4 w-4" /></Link>
            </Button>
          </CardContent>
        </Card>
        
        <Card className="hover:shadow-md transition-shadow">
          <CardHeader>
            <div className="flex items-center gap-4">
              <div className="bg-accent/20 p-3 rounded-full">
                <BrainCircuit className="h-6 w-6 text-accent-foreground" />
              </div>
              <CardTitle>Start a Quiz</CardTitle>
            </div>
          </CardHeader>
          <CardContent>
            <p className="text-muted-foreground">Test your knowledge with a dynamic quiz on your recent topics.</p>
            <Button asChild variant="link" className="px-0 mt-4 text-primary font-semibold">
              <Link href="/quizzes">Take a Quiz <ArrowRight className="ml-2 h-4 w-4" /></Link>
            </Button>
          </CardContent>
        </Card>
      </div>

       {!user && (
        <Card>
            <CardHeader>
                <CardTitle>Get Started with MaWaUp</CardTitle>
                <CardDescription>Create an account or log in to access all features.</CardDescription>
            </CardHeader>
            <CardContent className="flex gap-4">
                <Button asChild><Link href="/login">Login</Link></Button>
                <Button asChild variant="secondary"><Link href="/signup">Sign Up</Link></Button>
            </CardContent>
        </Card>
      )}

      <div className="grid gap-4 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Recent Activity</CardTitle>
          </CardHeader>
          <CardContent>
            <ul className="space-y-4 text-sm">
              <li className="flex items-center">
                <div className="bg-green-100 dark:bg-green-900/50 p-2 rounded-full mr-3"><span className="text-green-600 dark:text-green-400">✓</span></div>
                <div>Completed quiz on "Calculus" - <span className="font-semibold text-primary">85%</span></div>
              </li>
              <li className="flex items-center">
                <div className="bg-blue-100 dark:bg-blue-900/50 p-2 rounded-full mr-3"><span className="text-blue-600 dark:text-blue-400">＋</span></div>
                <div>Added new notes on "Linear Algebra"</div>
              </li>
              <li className="flex items-center">
                <div className="bg-yellow-100 dark:bg-yellow-900/50 p-2 rounded-full mr-3"><span className="text-yellow-600 dark:text-yellow-400">!</span></div>
                <div>Scheduled study session for "Physics"</div>
              </li>
            </ul>
          </CardContent>
        </Card>
        <Card>
            <CardHeader>
                <CardTitle>Your Progress</CardTitle>
            </CardHeader>
            <CardContent>
                <p className="text-muted-foreground mb-4">You are doing great! Keep up the momentum.</p>
                <div className="w-full bg-muted rounded-full h-2.5">
                    <div className="bg-primary h-2.5 rounded-full" style={{width: '75%'}}></div>
                </div>
                <div className="flex justify-between text-sm text-muted-foreground mt-2">
                    <span>Weekly Goal</span>
                    <span className="font-semibold">75% complete</span>
                </div>
            </CardContent>
        </Card>
      </div>
    </div>
  );
}
