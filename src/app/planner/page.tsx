'use client';

import { useState, useMemo } from 'react';
import { Card, CardHeader, CardTitle, CardContent, CardDescription, CardFooter } from "@/components/ui/card";
import { CalendarDays, Plus, Trash2 } from "lucide-react";
import { Calendar } from '@/components/ui/calendar';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogFooter } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { isSameDay, format } from 'date-fns';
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
        { id: 1, date: new Date(), title: 'Finish Calculus homework', type: 'assignment' },
        { id: 2, date: new Date(), title: 'Prepare for Physics quiz', type: 'study' },
    ]);
    const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
    const { toast } = useToast();

    const [newEventTitle, setNewEventTitle] = useState('');
    const [newEventDate, setNewEventDate] = useState<Date | undefined>(new Date());
    const [newEventType, setNewEventType] = useState<EventType>('assignment');

    const handleAddEvent = () => {
        if (!newEventTitle.trim() || !newEventDate) {
            toast({
                variant: 'destructive',
                title: 'Missing information',
                description: 'Please provide a title and date for the event.',
            });
            return;
        }

        const newEvent: Event = {
            id: Date.now(),
            title: newEventTitle,
            date: newEventDate,
            type: newEventType,
        };
        setEvents([...events, newEvent]);
        setNewEventTitle('');
        setIsAddDialogOpen(false);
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
            
            <div className="grid md:grid-cols-3 gap-6">
                <Card className="md:col-span-2">
                    <CardHeader>
                        <CardTitle>Calendar</CardTitle>
                    </CardHeader>
                    <CardContent className="flex justify-center">
                        <Calendar
                            mode="single"
                            selected={selectedDate}
                            onSelect={setSelectedDate}
                            className="p-0"
                            modifiers={{
                                hasEvent: events.map(e => e.date),
                            }}
                            modifiersStyles={{
                                hasEvent: {
                                    border: '2px solid hsl(var(--primary))',
                                    borderRadius: '9999px',
                                }
                            }}
                        />
                    </CardContent>
                </Card>

                <Card>
                    <CardHeader>
                        <div className="flex justify-between items-center">
                           <CardTitle>Schedule for {selectedDate ? format(selectedDate, 'PPP') : 'Today'}</CardTitle>
                            <Dialog open={isAddDialogOpen} onOpenChange={setIsAddDialogOpen}>
                                <DialogTrigger asChild>
                                    <Button size="sm" onClick={() => setNewEventDate(selectedDate || new Date())}>
                                        <Plus className="h-4 w-4 mr-2" />
                                        Add Event
                                    </Button>
                                </DialogTrigger>
                                <DialogContent>
                                    <DialogHeader>
                                        <DialogTitle>Add a New Event</DialogTitle>
                                    </DialogHeader>
                                    <div className="grid gap-4 py-4">
                                        <div className="grid gap-2">
                                            <Label htmlFor="event-title">Title</Label>
                                            <Input id="event-title" value={newEventTitle} onChange={e => setNewEventTitle(e.target.value)} />
                                        </div>
                                        <div className="grid gap-2">
                                            <Label>Date</Label>
                                            <Calendar mode="single" selected={newEventDate} onSelect={setNewEventDate} className="rounded-md border" />
                                        </div>
                                        <div className="grid gap-2">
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
                                    </div>
                                    <DialogFooter>
                                        <Button onClick={handleAddEvent}>Save Event</Button>
                                    </DialogFooter>
                                </DialogContent>
                            </Dialog>
                        </div>
                    </CardHeader>
                    <CardContent>
                        {eventsForSelectedDay.length > 0 ? (
                            <ul className="space-y-3">
                                {eventsForSelectedDay.map(event => (
                                    <li key={event.id} className={`flex items-center justify-between p-3 rounded-lg ${eventTypeStyles[event.type].bg} ${eventTypeStyles[event.type].text}`}>
                                        <div className="flex items-center gap-3">
                                            <div className={`w-1.5 h-8 rounded-full ${eventTypeStyles[event.type].border.replace('border-', 'bg-')}`}></div>
                                            <span className="font-medium">{event.title}</span>
                                        </div>
                                        <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => handleDeleteEvent(event.id)}>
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
    );
}