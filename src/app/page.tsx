'use client';

import { useMemo } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { ArrowRight, BrainCircuit, CalendarDays, Sparkles, Loader2, CheckCircle, Upload, BookOpen } from "lucide-react";
import Link from "next/link";
import { useUser, useCollection, useFirestore } from "@/firebase";
import { collection, query, orderBy, limit, Timestamp } from "firebase/firestore";
import { formatDistanceToNow } from 'date-fns';

type Event = { id: string, title: string, date: Timestamp, type: 'event' };
type QuizResult = { id: string, topic: string, score: number, createdAt: Timestamp, type: 'quiz' };
type VaultFile = { id: string, name: string, createdAt: Timestamp, type: 'vault' };

type ActivityItem = {
    id: string;
    type: 'event' | 'quiz' | 'vault';
    title: string;
    description: string;
    timestamp: Timestamp;
    icon: React.ReactNode;
};

function RecentActivity() {
    const { user } = useUser();
    const firestore = useFirestore();

    const eventsQuery = useMemo(() => user && firestore ? query(collection(firestore, `users/${user.uid}/events`), orderBy("date", "desc"), limit(3)) : null, [user, firestore]);
    const quizzesQuery = useMemo(() => user && firestore ? query(collection(firestore, `users/${user.uid}/quizResults`), orderBy("createdAt", "desc"), limit(3)) : null, [user, firestore]);
    const vaultQuery = useMemo(() => user && firestore ? query(collection(firestore, `users/${user.uid}/vaultFiles`), orderBy("createdAt", "desc"), limit(3)) : null, [user, firestore]);

    const { data: events, isLoading: eventsLoading } = useCollection(eventsQuery);
    const { data: quizzes, isLoading: quizzesLoading } = useCollection(quizzesQuery);
    const { data: vaultFiles, isLoading: vaultLoading } = useCollection(vaultQuery);

    const combinedActivity: ActivityItem[] = useMemo(() => {
        const activities: ActivityItem[] = [];

        events?.forEach(item => activities.push({
            id: item.id,
            type: 'event',
            title: `Scheduled: ${item.title}`,
            description: `For ${item.date.toDate().toLocaleDateString()}`,
            timestamp: item.date,
            icon: <CalendarDays className="text-yellow-600 dark:text-yellow-400" />
        }));

        quizzes?.forEach(item => activities.push({
            id: item.id,
            type: 'quiz',
            title: `Completed quiz on "${item.topic}"`,
            description: `Scored ${item.score}%`,
            timestamp: item.createdAt,
            icon: <CheckCircle className="text-green-600 dark:text-green-400" />
        }));

        vaultFiles?.forEach(item => activities.push({
            id: item.id,
            type: 'vault',
            title: `Uploaded: ${item.name}`,
            description: 'Added to Knowledge Vault',
            timestamp: item.createdAt,
            icon: <Upload className="text-blue-600 dark:text-blue-400" />
        }));
        
        return activities.sort((a, b) => b.timestamp.toMillis() - a.timestamp.toMillis()).slice(0, 3);

    }, [events, quizzes, vaultFiles]);
    
    if (eventsLoading || quizzesLoading || vaultLoading) {
        return <div className="flex justify-center items-center h-24"><Loader2 className="animate-spin" /></div>;
    }

    if (combinedActivity.length === 0) {
        return <p className="text-sm text-muted-foreground text-center py-8">No recent activity. Try taking a quiz or adding an event to your planner!</p>
    }

    return (
        <ul className="space-y-4 text-sm">
            {combinedActivity.map(item => (
                <li key={item.id} className="flex items-center">
                    <div className="bg-muted p-2 rounded-full mr-3">{item.icon}</div>
                    <div>
                        <p>{item.title}</p>
                        <p className="text-xs text-muted-foreground">{item.description} - {formatDistanceToNow(item.timestamp.toDate(), { addSuffix: true })}</p>
                    </div>
                </li>
            ))}
        </ul>
    );
}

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
              <BookOpen className="h-20 w-20 text-primary-foreground/30" />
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
            <p className="text-muted-foreground">Organize your schedule, track deadlines, and plan your study sessions.</p>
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

      <div className="grid gap-4">
        <Card>
          <CardHeader>
            <CardTitle>Recent Activity</CardTitle>
          </CardHeader>
          <CardContent>
            {user ? <RecentActivity /> : <p className="text-sm text-muted-foreground">Log in to see your recent activity.</p>}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
