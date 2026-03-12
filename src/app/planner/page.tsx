'use client';

import { useState, useMemo, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Calendar } from '@/components/ui/calendar';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useToast } from '@/hooks/use-toast';
import { format } from 'date-fns';
import { PlusCircle, BookOpen, PenSquare, TestTube, Trash2, Loader2, CalendarDays } from 'lucide-react';
import { useUser, useFirestore, useCollection } from '@/firebase';
import { collection, addDoc, serverTimestamp, Timestamp, query, deleteDoc, doc } from 'firebase/firestore';
import Link from 'next/link';
import { errorEmitter } from '@/firebase/error-emitter';
import { FirestorePermissionError } from '@/firebase/errors';

type EventType = 'assignment' | 'exam' | 'study';

type Event = {
  id: string;
  title: string;
  date: Timestamp;
  type: EventType;
};

const eventTypeIcons: Record<EventType, React.ReactNode> = {
  assignment: <PenSquare className="h-4 w-4 text-blue-500" />,
  exam: <TestTube className="h-4 w-4 text-red-500" />,
  study: <BookOpen className="h-4 w-4 text-green-500" />,
};

function AddEventDialog({ isOpen, onOpenChange, selectedDate, onEventAdd }: { isOpen: boolean, onOpenChange: (open: boolean) => void, selectedDate: Date, onEventAdd: () => void }) {
    const { user } = useUser();
    const firestore = useFirestore();
    const { toast } = useToast();
    const [title, setTitle] = useState('');
    const [type, setType] = useState<EventType>('assignment');
    const [isLoading, setIsLoading] = useState(false);

    const handleSubmit = async () => {
        if (!title.trim()) {
            toast({ variant: 'destructive', title: 'Title is required' });
            return;
        }
        if (!user || !firestore) return;
        
        setIsLoading(true);
        const eventData = {
            title,
            type,
            date: Timestamp.fromDate(selectedDate),
            createdAt: serverTimestamp(),
        };
        const eventsCollectionRef = collection(firestore, 'users', user.uid, 'events');
        
        try {
            await addDoc(eventsCollectionRef, eventData);
            toast({ title: 'Event added successfully!' });
            onEventAdd();
            onOpenChange(false);
            setTitle('');
        } catch (error: any) {
            toast({ variant: 'destructive', title: 'Failed to add event', description: error.message });
            errorEmitter.emit('permission-error', new FirestorePermissionError({
                path: eventsCollectionRef.path,
                operation: 'create',
                requestResourceData: eventData,
            }));
        }
        setIsLoading(false);
    };

    return (
        <Dialog open={isOpen} onOpenChange={onOpenChange}>
            <DialogContent>
                <DialogHeader>
                    <DialogTitle>Add New Event for {format(selectedDate, 'PPP')}</DialogTitle>
                </DialogHeader>
                <div className="space-y-4 py-4">
                    <div className="space-y-2">
                        <Label htmlFor="title">Event Title</Label>
                        <Input id="title" value={title} onChange={e => setTitle(e.target.value)} placeholder="e.g., Biology Midterm" />
                    </div>
                    <div className="space-y-2">
                        <Label htmlFor="type">Event Type</Label>
                        <Select value={type} onValueChange={(value: EventType) => setType(value)}>
                            <SelectTrigger>
                                <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value="assignment">Assignment</SelectItem>
                                <SelectItem value="exam">Exam</SelectItem>
                                <SelectItem value="study">Study Session</SelectItem>
                            </SelectContent>
                        </Select>
                    </div>
                </div>
                <DialogFooter>
                    <Button variant="outline" onClick={() => onOpenChange(false)}>Cancel</Button>
                    <Button onClick={handleSubmit} disabled={isLoading}>
                         {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin"/>}
                        Add Event
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
}

export default function PlannerPage() {
    const { user, isLoading: isUserLoading } = useUser();
    const firestore = useFirestore();
    const { toast } = useToast();
    const [date, setDate] = useState<Date | undefined>(new Date());
    const [isAddEventOpen, setIsAddEventOpen] = useState(false);

    const eventsQuery = useMemo(() => {
        if (!user || !firestore) return null;
        return query(collection(firestore, 'users', user.uid, 'events'));
    }, [user, firestore]);

    const { data: allEvents, isLoading: isEventsLoading } = useCollection<Event>(eventsQuery);

    const eventsByDate = useMemo(() => {
        const grouped: { [key: string]: Event[] } = {};
        allEvents?.forEach(event => {
            const eventDate = event.date.toDate();
            const dayKey = format(eventDate, 'yyyy-MM-dd');
            if (!grouped[dayKey]) {
                grouped[dayKey] = [];
            }
            grouped[dayKey].push(event);
        });
        return grouped;
    }, [allEvents]);

    const selectedDayEvents = date ? eventsByDate[format(date, 'yyyy-MM-dd')] || [] : [];
    
    const handleDeleteEvent = async (eventId: string) => {
        if (!user || !firestore) return;
        const eventDocRef = doc(firestore, 'users', user.uid, 'events', eventId);
        try {
            await deleteDoc(eventDocRef);
            toast({ title: 'Event deleted.' });
        } catch (error: any) {
            toast({ variant: 'destructive', title: 'Failed to delete event', description: error.message });
            errorEmitter.emit('permission-error', new FirestorePermissionError({
                path: eventDocRef.path,
                operation: 'delete',
            }));
        }
    }
    
    if (isUserLoading) {
        return <div className="flex h-full w-full items-center justify-center"><Loader2 className="h-10 w-10 animate-spin"/></div>
    }

    if (!user) {
        return (
            <div className="flex h-full w-full items-center justify-center">
                 <Card className="max-w-md text-center">
                     <CardHeader>
                        <CardTitle>Plan Your Success</CardTitle>
                     </CardHeader>
                    <CardContent>
                        <p>Log in to manage your academic calendar and never miss a deadline.</p>
                        <Button asChild className="mt-4"><Link href="/login">Log In</Link></Button>
                    </CardContent>
                </Card>
            </div>
        )
    }

    return (
        <div className="container mx-auto p-4">
             <AddEventDialog 
                isOpen={isAddEventOpen}
                onOpenChange={setIsAddEventOpen}
                selectedDate={date || new Date()}
                onEventAdd={() => {}} // The hook will refetch automatically
            />
            <div className="text-center mb-8">
                <CalendarDays className="h-16 w-16 text-primary mx-auto mb-4" />
                <h1 className="text-4xl font-bold tracking-tight">Academic Planner</h1>
                <p className="text-lg text-muted-foreground mt-2 max-w-2xl mx-auto">
                    Organize your assignments, exams, and study sessions all in one place.
                </p>
            </div>

            <div className="grid md:grid-cols-2 lg:grid-cols-[1fr_400px] gap-8">
                <Card className="flex justify-center items-center p-2">
                    <Calendar
                        mode="single"
                        selected={date}
                        onSelect={setDate}
                        className="p-0"
                        modifiers={{
                            hasEvent: Object.keys(eventsByDate).map(dateStr => new Date(dateStr))
                        }}
                        modifiersClassNames={{
                            hasEvent: 'bg-primary/20 rounded-full'
                        }}
                    />
                </Card>

                <Card>
                    <CardHeader>
                        <div className="flex justify-between items-center">
                             <div>
                                <CardTitle>Events for {date ? format(date, 'PPP') : 'Today'}</CardTitle>
                                <CardDescription>Your schedule for the selected day.</CardDescription>
                            </div>
                             <Button size="icon" onClick={() => setIsAddEventOpen(true)} disabled={!date}>
                                <PlusCircle className="h-4 w-4"/>
                            </Button>
                        </div>
                    </CardHeader>
                    <CardContent>
                        {isEventsLoading ? (
                            <div className="flex justify-center items-center h-40">
                                <Loader2 className="animate-spin" />
                            </div>
                        ) : selectedDayEvents.length > 0 ? (
                            <ul className="space-y-3">
                                {selectedDayEvents.sort((a,b) => a.date.toMillis() - b.date.toMillis()).map(event => (
                                    <li key={event.id} className="flex items-center justify-between p-3 bg-muted/50 rounded-md">
                                        <div className="flex items-center gap-3">
                                            {eventTypeIcons[event.type]}
                                            <div>
                                                <p className="font-semibold">{event.title}</p>
                                                <p className="text-sm capitalize text-muted-foreground">{event.type}</p>
                                            </div>
                                        </div>
                                         <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => handleDeleteEvent(event.id)}>
                                            <Trash2 className="h-4 w-4 text-red-500"/>
                                        </Button>
                                    </li>
                                ))}
                            </ul>
                        ) : (
                            <div className="text-center py-10">
                                <p className="text-muted-foreground">No events scheduled for this day.</p>
                                <Button variant="link" onClick={() => setIsAddEventOpen(true)} disabled={!date}>Add an event</Button>
                            </div>
                        )}
                    </CardContent>
                </Card>
            </div>
        </div>
    );
}