'use client';

import { useState, useMemo, FormEvent } from 'react';
import { Card, CardHeader, CardTitle, CardContent, CardDescription, CardFooter } from "@/components/ui/card";
import { CalendarDays, Plus, Trash2 } from "lucide-react";
import { Calendar } from '@/components/ui/calendar';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { isSameDay, format, startOfDay } from 'date-fns';
import { useToast } from '@/hooks/use-toast';

type EventType = 'assignment' | 'exam' | 'study';

type Event = {
    id: number;
    date: Date;
    title: string;
    type: EventType;
};

const eventTypeStyles: Record<EventType, { bg: string, text: string, border: string }> = {
    assignment: { bg: 'bg-blue-100 dark:bg-blue-900/50', text: 'text-blue-700 dark:text-blue-300', border: 'border-blue-500' },
    exam: { bg: 'bg-red-100 dark:bg-red-900/50', text: 'text-red-700 dark:text-red-300', border: 'border-red-500' },
    study: { bg: 'bg-green-100 dark:bg-green-900/50', text: 'text-green-700 dark:text-green-300', border: 'border-green-500' }
};

export default function PlannerPage() {
    const [selectedDate, setSelectedDate] = useState<Date | undefined>(new Date());
    const [events, setEvents] = useState<Event[]>([
        { id: 1, date: startOfDay(new Date()), title: 'Finish Calculus homework', type: 'assignment' },
        { id: 2, date: startOfDay(new Date()), title: 'Prepare for Physics quiz', type: 'study' },
    ]);
    const { toast } = useToast();

    const [newEventTitle, setNewEventTitle] = useState('');
    const [newEventType, setNewEventType] = useState<EventType>('assignment');

    const handleAddEvent = (e: FormEvent) => {
        e.preventDefault();
        if (!newEventTitle.trim() || !selectedDate) {
            toast({
                variant: 'destructive',
                title: 'Missing information',
                description: 'Please select a date and provide a title for the event.',
            });
            return;
        }

        const newEvent: Event = {
            id: Date.now(),
            title: newEventTitle,
            date: startOfDay(selectedDate),
            type: newEventType,
        };
        setEvents(prev => [...prev, newEvent].sort((a,b) => a.date.getTime() - b.date.getTime()));
        setNewEventTitle('');
        toast({
            title: 'Event added!',
            description: `Successfully scheduled "${newEvent.title}".`,
        });
    };

    const handleDeleteEvent = (id: number) => {
        setEvents(events.filter(event => event.id !== id));
        toast({
            title: 'Event removed',
        });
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
            
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6 items-start">
                <Card className="lg:col-span-2">
                    <CardHeader>
                        <CardTitle>Calendar</CardTitle>
                    </CardHeader>
                    <CardContent className="flex justify-center">
                        <Calendar
                            mode="single"
                            selected={selectedDate}
                            onSelect={setSelectedDate}
                            className="p-0 rounded-md border"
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
                                    <Input id="event-title" value={newEventTitle} onChange={e => setNewEventTitle(e.target.value)} placeholder="e.g., Chapter 5 revision" />
                                </div>
                                <div className="space-y-2">
                                    <Label htmlFor="event-type">Type</Label>
                                    <Select value={newEventType} onValueChange={(v: EventType) => setNewEventType(v)}>
                                        <SelectTrigger id="event-type"><SelectValue/></SelectTrigger>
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
                            {eventsForSelectedDay.length > 0 ? (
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
                        <CardFooter>
                            <p className="text-xs text-muted-foreground">Disclaimer: Events are stored in your browser and will be lost on refresh.</p>
                        </CardFooter>
                    </Card>
                </div>
            </div>
        </div>
    );
}
