'use client';

import { useState, useMemo, FormEvent } from 'react';
import { Card, CardHeader, CardTitle, CardContent, CardDescription, CardFooter } from "@/components/ui/card";
import { CalendarDays, Plus, Trash2, Loader2 } from "lucide-react";
import { Calendar } from '@/components/ui/calendar';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { isSameDay, format, startOfDay } from 'date-fns';
import { useToast } from '@/hooks/use-toast';
import { useUser, useFirestore, useCollection } from '@/firebase';
import { collection, addDoc, deleteDoc, doc, Timestamp, query, orderBy } from 'firebase/firestore';
import Link from 'next/link';

type EventType = 'assignment' | 'exam' | 'study';

type Event = {
    id: string;
    date: Date;
    title: string;
    type: EventType;
};

type FirestoreEvent = Omit<Event, 'date' | 'id'> & {
    id: string;
    date: Timestamp;
}

const eventTypeStyles: Record<EventType, { bg: string, text: string, border: string }> = {
    assignment: { bg: 'bg-blue-100 dark:bg-blue-900/50', text: 'text-blue-700 dark:text-blue-300', border: 'border-blue-500' },
    exam: { bg: 'bg-red-100 dark:bg-red-900/50', text: 'text-red-700 dark:text-red-300', border: 'border-red-500' },
    study: { bg: 'bg-green-100 dark:bg-green-900/50', text: 'text-green-700 dark:text-green-300', border: 'border-green-500' }
};

export default function PlannerPage() {
    const { user, isLoading: userLoading } = useUser();
    const firestore = useFirestore();

    const [selectedDate, setSelectedDate] = useState<Date | undefined>(new Date());
    const { toast } = useToast();

    const [newEventTitle, setNewEventTitle] = useState('');
    const [newEventType, setNewEventType] = useState<EventType>('assignment');

    const eventsQuery = useMemo(() => {
        if (!user || !firestore) return null;
        return query(collection(firestore, 'users', user.uid, 'events'), orderBy('date', 'asc'));
    }, [user, firestore]);

    const { data: firestoreEvents, isLoading: eventsLoading } = useCollection<FirestoreEvent>(eventsQuery);

    const events: Event[] = useMemo(() => {
        if (!firestoreEvents) return [];
        return firestoreEvents.map(event => ({
            ...event,
            date: event.date.toDate(),
        }));
    }, [firestoreEvents]);
    
    const handleAddEvent = async (e: FormEvent) => {
        e.preventDefault();
        if (!newEventTitle.trim() || !selectedDate) {
            toast({
                variant: 'destructive',
                title: 'Missing information',
                description: 'Please select a date and provide a title for the event.',
            });
            return;
        }

        if (!user || !firestore) {
            toast({ variant: 'destructive', title: 'You must be logged in to add an event.' });
            return;
        }

        const newEvent = {
            title: newEventTitle,
            date: Timestamp.fromDate(startOfDay(selectedDate)),
            type: newEventType,
        };
        try {
            await addDoc(collection(firestore, 'users', user.uid, 'events'), newEvent);
            setNewEventTitle('');
            toast({
                title: 'Event added!',
                description: `Successfully scheduled "${newEvent.title}".`,
            });
        } catch (error: any) {
            toast({ variant: 'destructive', title: 'Error', description: error.message });
        }
    };

    const handleDeleteEvent = async (id: string) => {
        if (!user || !firestore) return;
        try {
            await deleteDoc(doc(firestore, 'users', user.uid, 'events', id));
            toast({ title: 'Event removed' });
        } catch (error: any) {
            toast({ variant: 'destructive', title: 'Error', description: error.message });
        }
    };

    const eventsForSelectedDay = useMemo(() => {
        return selectedDate ? events.filter(event => isSameDay(event.date, selectedDate)) : [];
    }, [events, selectedDate]);

    return (
        <div className="container mx-auto p-4">
            <div className="text-center mb-8">
                <CalendarDays className="h-16 w-16 text-primary mx-auto mb-4" />
                <h1 className="text-4xl font-bold tracking-tight">Academic Planner</h1>
                <p className="text-lg text-muted-foreground mt-2 max-w-2xl mx-auto">
                    Organize your tasks, deadlines, and study sessions with ease.
                </p>
            </div>
            
            {userLoading ? (
                <div className="flex justify-center items-center py-16">
                    <Loader2 className="h-12 w-12 animate-spin text-primary" />
                </div>
            ) : !user ? (
                <Card className="max-w-lg mx-auto">
                    <CardHeader>
                        <CardTitle>Log in to get started</CardTitle>
                        <CardDescription>Your planner events will be saved to your account.</CardDescription>
                    </CardHeader>
                    <CardContent>
                        <Button asChild className="w-full">
                            <Link href="/login">Log In or Sign Up</Link>
                        </Button>
                    </CardContent>
                </Card>
            ) : (
                <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6 items-start">
                    <Card className="lg:col-span-2">
                        <CardHeader>
                            <CardTitle>Calendar</CardTitle>
                        </CardHeader>
                        <CardContent>
                            <Calendar
                                mode="single"
                                selected={selectedDate}
                                onSelect={setSelectedDate}
                                className="rounded-md border w-full"
                                classNames={{
                                    months: "w-full",
                                    month: "w-full space-y-4 p-3",
                                    caption: "flex justify-center pt-1 relative items-center",
                                    caption_label: "text-sm font-medium",
                                    nav: "space-x-1 flex items-center",
                                    nav_button: "h-7 w-7 bg-transparent p-0 opacity-50 hover:opacity-100",
                                    nav_button_previous: "absolute left-1",
                                    nav_button_next: "absolute right-1",
                                    table: "w-full border-collapse",
                                    head_row: "flex w-full",
                                    head_cell: "flex-1 text-center text-muted-foreground text-[0.8rem] font-normal py-2",
                                    row: "flex w-full mt-1",
                                    cell: "flex-1 text-center text-sm p-0 relative",
                                    day: "w-full h-9 flex items-center justify-center rounded-md hover:bg-accent font-normal aria-selected:opacity-100",
                                    day_selected: "bg-primary text-primary-foreground hover:bg-primary hover:text-primary-foreground focus:bg-primary focus:text-primary-foreground",
                                    day_today: "bg-accent text-accent-foreground",
                                    day_outside: "text-muted-foreground opacity-50",
                                    day_disabled: "text-muted-foreground opacity-50",
                                    day_hidden: "invisible",
                                }}
                                modifiers={{
                                    hasEvent: events.map(e => e.date),
                                }}
                                modifiersStyles={{
                                    hasEvent: {
                                        fontWeight: 'bold',
                                        textDecoration: 'underline',
                                        textDecorationColor: 'hsl(var(--primary))',
                                    }
                                }}
                            />
                        </CardContent>
                    </Card>

                    <div className="space-y-6">
                        <Card>
                            <CardHeader>
                                <CardTitle>Add Event for {selectedDate ? format(selectedDate, 'PPP') : '...'}</CardTitle>
                            </CardHeader>
                            <CardContent>
                                <form onSubmit={handleAddEvent} className="space-y-4">
                                    <div className="space-y-2">
                                        <Label htmlFor="event-title">Title</Label>
                                        <Input
                                            id="event-title"
                                            value={newEventTitle}
                                            onChange={e => setNewEventTitle(e.target.value)}
                                            placeholder="e.g., Chapter 5 revision"
                                        />
                                    </div>
                                    <div className="space-y-2">
                                        <Label htmlFor="event-type">Type</Label>
                                        <Select value={newEventType} onValueChange={(v: EventType) => setNewEventType(v)}>
                                            <SelectTrigger id="event-type"><SelectValue /></SelectTrigger>
                                            <SelectContent>
                                                <SelectItem value="assignment">Assignment</SelectItem>
                                                <SelectItem value="exam">Exam</SelectItem>
                                                <SelectItem value="study">Study Session</SelectItem>
                                            </SelectContent>
                                        </Select>
                                    </div>
                                    <Button type="submit" className="w-full" disabled={!selectedDate}>
                                        <Plus className="h-4 w-4 mr-2" />
                                        Add Event
                                    </Button>
                                </form>
                            </CardContent>
                        </Card>

                        <Card>
                            <CardHeader>
                                <CardTitle>Schedule</CardTitle>
                                <CardDescription>Events for {selectedDate ? format(selectedDate, 'PPP') : 'selected date'}</CardDescription>
                            </CardHeader>
                            <CardContent>
                                {eventsLoading ? (
                                    <div className="flex justify-center items-center py-8">
                                        <Loader2 className="h-8 w-8 animate-spin text-primary" />
                                    </div>
                                ) : eventsForSelectedDay.length > 0 ? (
                                    <ul className="space-y-3">
                                        {eventsForSelectedDay.map(event => (
                                            <li key={event.id} className={`flex items-center justify-between p-3 rounded-lg ${eventTypeStyles[event.type].bg} ${eventTypeStyles[event.type].text}`}>
                                                <div className="flex items-center gap-3">
                                                    <div className={`w-1.5 h-full rounded-full ${eventTypeStyles[event.type].border.replace('border-', 'bg-')}`}></div>
                                                    <span className="font-medium">{event.title}</span>
                                                </div>
                                                <Button variant="ghost" size="icon" className="h-8 w-8 text-current" onClick={() => handleDeleteEvent(event.id)}>
                                                    <Trash2 className="h-4 w-4" />
                                                </Button>
                                            </li>
                                        ))}
                                    </ul>
                                ) : (
                                    <p className="text-muted-foreground text-center py-8">No events for this day.</p>
                                )}
                            </CardContent>
                        </Card>
                    </div>
                </div>
            )}
        </div>
    );
}