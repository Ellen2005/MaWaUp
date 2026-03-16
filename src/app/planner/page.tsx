'use client';

import { useState, useMemo, useEffect } from 'react';
import Link from 'next/link';
import { useUser, useFirestore, useCollection } from '@/firebase';
import { collection, addDoc, deleteDoc, doc, Timestamp, query, orderBy, serverTimestamp, updateDoc } from 'firebase/firestore';
import { useToast } from '@/hooks/use-toast';
import { add, format, differenceInDays } from 'date-fns';

import { Card, CardHeader, CardTitle, CardContent, CardDescription, CardFooter } from "@/components/ui/card";
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from '@/components/ui/dialog';
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Progress } from '@/components/ui/progress';
import { Badge } from '@/components/ui/badge';
import { Calendar as CalendarIcon, CalendarDays, PlusCircle, Book, Target, Trash2, Loader2, BookCheck, ClipboardList, Edit } from "lucide-react";
import { Textarea } from '@/components/ui/textarea';
import { Slider } from '@/components/ui/slider';
import { ScrollArea } from '@/components/ui/scroll-area';
import { cn } from '@/lib/utils';


// Data Types
type Goal = {
    id: string;
    title: string;
    priority: 'High' | 'Medium' | 'Low';
    deadline: Timestamp;
    progress: number;
    userId: string;
};

type Course = {
    id: string;
    name: string;
    code?: string;
    instructor?: string;
    credits?: number;
    difficulty?: 'Easy' | 'Medium' | 'Hard';
    userId: string;
};

type Assignment = {
    id: string;
    title: string;
    courseId: string;
    deadline: Timestamp;
    status: 'Not Started' | 'In Progress' | 'Completed';
    userId: string;
};

type Exam = {
    id: string;
    name: string;
    courseId: string;
    date: Timestamp;
    type: 'Midterm' | 'Final' | 'Quiz';
    preparationLevel: number;
    userId: string;
};

// Dialog Components
function AddCourseDialog({ open, onOpenChange, onCourseAdded }: { open: boolean, onOpenChange: (open: boolean) => void, onCourseAdded: () => void }) {
    const { user } = useUser();
    const firestore = useFirestore();
    const { toast } = useToast();
    const [name, setName] = useState('');
    const [code, setCode] = useState('');
    const [instructor, setInstructor] = useState('');
    const [credits, setCredits] = useState<number | ''>('');
    const [difficulty, setDifficulty] = useState<'Easy' | 'Medium' | 'Hard'>('Medium');
    const [isSaving, setIsSaving] = useState(false);

    const handleSubmit = async () => {
        if (!name.trim() || !user || !firestore) return;
        setIsSaving(true);
        try {
            await addDoc(collection(firestore, 'users', user.uid, 'courses'), {
                name, code, instructor, credits: Number(credits) || 0, difficulty, userId: user.uid, createdAt: serverTimestamp(),
            });
            toast({ title: 'Course Added!' });
            onCourseAdded(); onOpenChange(false);
            setName(''); setCode(''); setInstructor(''); setCredits(''); setDifficulty('Medium');
        } catch (e: any) { toast({ variant: 'destructive', title: 'Error', description: e.message }); }
        setIsSaving(false);
    };

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="sm:max-w-lg max-h-[90vh] flex flex-col">
                <DialogHeader><DialogTitle>Add a New Course</DialogTitle></DialogHeader>
                 <ScrollArea className="flex-1 -mx-6 px-6">
                    <div className="space-y-4 py-4">
                        <div className="space-y-2"><Label>Course Name</Label><Input value={name} onChange={e => setName(e.target.value)} /></div>
                        <div className="grid grid-cols-2 gap-4">
                            <div className="space-y-2"><Label>Course Code</Label><Input value={code} onChange={e => setCode(e.target.value)} /></div>
                            <div className="space-y-2"><Label>Credit Units</Label><Input type="number" value={credits} onChange={e => setCredits(e.target.value === '' ? '' : Number(e.target.value))} /></div>
                        </div>
                        <div className="space-y-2"><Label>Instructor</Label><Input value={instructor} onChange={e => setInstructor(e.target.value)} /></div>
                        <div className="space-y-2"><Label>Difficulty</Label><Select value={difficulty} onValueChange={(v: any) => setDifficulty(v)}><SelectTrigger><SelectValue /></SelectTrigger><SelectContent><SelectItem value="Easy">Easy</SelectItem><SelectItem value="Medium">Medium</SelectItem><SelectItem value="Hard">Hard</SelectItem></SelectContent></Select></div>
                    </div>
                </ScrollArea>
                <DialogFooter className="mt-auto border-t pt-6 -mx-6 px-6"><Button variant="outline" onClick={() => onOpenChange(false)}>Cancel</Button><Button onClick={handleSubmit} disabled={isSaving}>{isSaving && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}Add Course</Button></DialogFooter>
            </DialogContent>
        </Dialog>
    );
}

function AddGoalDialog({ open, onOpenChange, onGoalAdded }: { open: boolean, onOpenChange: (open: boolean) => void, onGoalAdded: () => void }) {
    const { user } = useUser();
    const firestore = useFirestore();
    const { toast } = useToast();
    const [title, setTitle] = useState('');
    const [priority, setPriority] = useState<'High' | 'Medium' | 'Low'>('Medium');
    const [deadline, setDeadline] = useState<Date | undefined>(add(new Date(), { months: 1 }));
    const [progress, setProgress] = useState(0);
    const [isSaving, setIsSaving] = useState(false);

    const handleSubmit = async () => {
        if (!title.trim() || !deadline || !user || !firestore) return;
        setIsSaving(true);
        try {
            await addDoc(collection(firestore, 'users', user.uid, 'goals'), {
                title, priority, deadline: Timestamp.fromDate(deadline), progress, userId: user.uid, createdAt: serverTimestamp(),
            });
            toast({ title: 'Goal Added!' });
            onGoalAdded(); onOpenChange(false);
            setTitle(''); setPriority('Medium'); setDeadline(add(new Date(), { months: 1 })); setProgress(0);
        } catch (e: any) { toast({ variant: 'destructive', title: 'Error', description: e.message }); }
        setIsSaving(false);
    };

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="sm:max-w-lg max-h-[90vh] flex flex-col">
                <DialogHeader><DialogTitle>Add a New Academic Goal</DialogTitle></DialogHeader>
                <ScrollArea className="flex-1 -mx-6 px-6">
                    <div className="space-y-4 py-4">
                        <div className="space-y-2"><Label>Goal</Label><Input value={title} onChange={e => setTitle(e.target.value)} /></div>
                        <div className="grid grid-cols-2 gap-4">
                            <div className="space-y-2"><Label>Priority</Label><Select value={priority} onValueChange={(v: any) => setPriority(v)}><SelectTrigger><SelectValue /></SelectTrigger><SelectContent><SelectItem value="High">High</SelectItem><SelectItem value="Medium">Medium</SelectItem><SelectItem value="Low">Low</SelectItem></SelectContent></Select></div>
                            <div className="space-y-2"><Label>Initial Progress (%)</Label><Input type="number" value={progress} min={0} max={100} onChange={e => setProgress(Number(e.target.value))} /></div>
                        </div>
                        <div className="space-y-2">
                          <Label>Deadline</Label>
                          <Popover>
                            <PopoverTrigger asChild>
                              <Button variant={"outline"} className={cn("w-full justify-start text-left font-normal", !deadline && "text-muted-foreground")}>
                                <CalendarIcon className="mr-2 h-4 w-4" />
                                {deadline ? format(deadline, "PPP") : <span>Pick a date</span>}
                              </Button>
                            </PopoverTrigger>
                            <PopoverContent className="w-auto p-0">
                                <Input
                                    type="date"
                                    value={deadline ? format(deadline, 'yyyy-MM-dd') : ''}
                                    onChange={(e) => setDeadline(e.target.value ? new Date(e.target.value) : undefined)}
                                    className="block w-full"
                                />
                            </PopoverContent>
                          </Popover>
                        </div>
                    </div>
                </ScrollArea>
                <DialogFooter className="mt-auto border-t pt-6 -mx-6 px-6">
                    <Button variant="outline" onClick={() => onOpenChange(false)}>Cancel</Button>
                    <Button onClick={handleSubmit} disabled={isSaving}>{isSaving && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}Add Goal</Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
}

function EditGoalDialog({ open, onOpenChange, goal }: { open: boolean, onOpenChange: (open: boolean) => void, goal: Goal | null }) {
    const { user } = useUser();
    const firestore = useFirestore();
    const { toast } = useToast();
    const [title, setTitle] = useState('');
    const [priority, setPriority] = useState<'High' | 'Medium' | 'Low'>('Medium');
    const [deadline, setDeadline] = useState<Date | undefined>();
    const [progress, setProgress] = useState(0);
    const [isSaving, setIsSaving] = useState(false);
    
    useEffect(() => {
        if(goal) {
            setTitle(goal.title);
            setPriority(goal.priority);
            setDeadline(goal.deadline.toDate());
            setProgress(goal.progress);
        }
    }, [goal]);

    const handleSubmit = async () => {
        if (!title.trim() || !deadline || !user || !firestore || !goal) return;
        setIsSaving(true);
        try {
            await updateDoc(doc(firestore, 'users', user.uid, 'goals', goal.id), {
                title, priority, deadline: Timestamp.fromDate(deadline), progress,
            });
            toast({ title: 'Goal Updated!' });
            onOpenChange(false);
        } catch (e: any) { toast({ variant: 'destructive', title: 'Error', description: e.message }); }
        setIsSaving(false);
    };

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="sm:max-w-lg max-h-[90vh] flex flex-col">
                <DialogHeader><DialogTitle>Edit Academic Goal</DialogTitle></DialogHeader>
                <ScrollArea className="flex-1 -mx-6 px-6">
                    <div className="space-y-4 py-4">
                        <div className="space-y-2"><Label>Goal</Label><Input value={title} onChange={e => setTitle(e.target.value)} /></div>
                        <div className="space-y-2"><Label>Priority</Label><Select value={priority} onValueChange={(v: any) => setPriority(v)}><SelectTrigger><SelectValue /></SelectTrigger><SelectContent><SelectItem value="High">High</SelectItem><SelectItem value="Medium">Medium</SelectItem><SelectItem value="Low">Low</SelectItem></SelectContent></Select></div>
                        <div className="space-y-2">
                          <Label>Deadline</Label>
                          <Popover>
                            <PopoverTrigger asChild>
                              <Button variant={"outline"} className={cn("w-full justify-start text-left font-normal", !deadline && "text-muted-foreground")}>
                                <CalendarIcon className="mr-2 h-4 w-4" />
                                {deadline ? format(deadline, "PPP") : <span>Pick a date</span>}
                              </Button>
                            </PopoverTrigger>
                            <PopoverContent className="w-auto p-0">
                                <Input
                                    type="date"
                                    value={deadline ? format(deadline, 'yyyy-MM-dd') : ''}
                                    onChange={(e) => setDeadline(e.target.value ? new Date(e.target.value) : undefined)}
                                    className="block w-full"
                                />
                            </PopoverContent>
                          </Popover>
                        </div>
                        <div className="space-y-4 pt-2">
                            <Label>Progress: {progress}%</Label>
                            <Slider value={[progress]} onValueChange={(v) => setProgress(v[0])} max={100} step={5} />
                        </div>
                    </div>
                </ScrollArea>
                <DialogFooter className="mt-auto border-t pt-6 -mx-6 px-6">
                    <Button variant="outline" onClick={() => onOpenChange(false)}>Cancel</Button>
                    <Button onClick={handleSubmit} disabled={isSaving}>{isSaving && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}Save Changes</Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
}

function AddAssignmentDialog({ open, onOpenChange, courses }: { open: boolean, onOpenChange: (open: boolean) => void, courses: Course[] }) {
    const { user } = useUser();
    const firestore = useFirestore();
    const { toast } = useToast();
    const [title, setTitle] = useState('');
    const [courseId, setCourseId] = useState('');
    const [deadline, setDeadline] = useState<Date | undefined>(add(new Date(), { weeks: 1 }));
    const [status, setStatus] = useState<'Not Started' | 'In Progress' | 'Completed'>('Not Started');
    const [isSaving, setIsSaving] = useState(false);

    const handleSubmit = async () => {
        if (!title.trim() || !courseId || !deadline || !user || !firestore) {
            toast({ variant: 'destructive', title: 'Please fill all required fields.' }); return;
        }
        setIsSaving(true);
        try {
            await addDoc(collection(firestore, 'users', user.uid, 'assignments'), {
                title, courseId, deadline: Timestamp.fromDate(deadline), status, userId: user.uid
            });
            toast({ title: 'Assignment Added!' }); onOpenChange(false);
            setTitle(''); setCourseId(''); setDeadline(add(new Date(), { weeks: 1 })); setStatus('Not Started');
        } catch (e: any) { toast({ variant: 'destructive', title: 'Error', description: e.message }); }
        setIsSaving(false);
    };

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="sm:max-w-lg max-h-[90vh] flex flex-col">
                <DialogHeader><DialogTitle>Add New Assignment</DialogTitle></DialogHeader>
                <ScrollArea className="flex-1 -mx-6 px-6">
                    <div className="space-y-4 py-4">
                        <div className="space-y-2"><Label>Title</Label><Input value={title} onChange={e => setTitle(e.target.value)} /></div>
                        <div className="space-y-2"><Label>Course</Label><Select value={courseId} onValueChange={setCourseId}><SelectTrigger><SelectValue placeholder="Select a course" /></SelectTrigger><SelectContent>{courses.map(c => <SelectItem key={c.id} value={c.id}>{c.name}</SelectItem>)}</SelectContent></Select></div>
                        <div className="space-y-2"><Label>Status</Label><Select value={status} onValueChange={(v:any) => setStatus(v)}><SelectTrigger><SelectValue/></SelectTrigger><SelectContent><SelectItem value="Not Started">Not Started</SelectItem><SelectItem value="In Progress">In Progress</SelectItem><SelectItem value="Completed">Completed</SelectItem></SelectContent></Select></div>
                        <div className="space-y-2">
                          <Label>Deadline</Label>
                          <Popover>
                            <PopoverTrigger asChild>
                              <Button variant={"outline"} className={cn("w-full justify-start text-left font-normal", !deadline && "text-muted-foreground")}>
                                <CalendarIcon className="mr-2 h-4 w-4" />
                                {deadline ? format(deadline, "PPP") : <span>Pick a date</span>}
                              </Button>
                            </PopoverTrigger>
                            <PopoverContent className="w-auto p-0">
                                <Input
                                    type="date"
                                    value={deadline ? format(deadline, 'yyyy-MM-dd') : ''}
                                    onChange={(e) => setDeadline(e.target.value ? new Date(e.target.value) : undefined)}
                                    className="block w-full"
                                />
                            </PopoverContent>
                          </Popover>
                        </div>
                    </div>
                </ScrollArea>
                <DialogFooter className="mt-auto border-t pt-6 -mx-6 px-6">
                    <Button variant="outline" onClick={() => onOpenChange(false)}>Cancel</Button>
                    <Button onClick={handleSubmit} disabled={isSaving}>{isSaving && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}Add Assignment</Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
}

function AddExamDialog({ open, onOpenChange, courses }: { open: boolean, onOpenChange: (open: boolean) => void, courses: Course[] }) {
    const { user } = useUser();
    const firestore = useFirestore();
    const { toast } = useToast();
    const [name, setName] = useState('');
    const [courseId, setCourseId] = useState('');
    const [date, setDate] = useState<Date | undefined>(add(new Date(), { weeks: 2 }));
    const [type, setType] = useState<'Midterm' | 'Final' | 'Quiz'>('Quiz');
    const [preparationLevel, setPreparationLevel] = useState(0);
    const [isSaving, setIsSaving] = useState(false);
    
    const handleSubmit = async () => {
        if (!name.trim() || !courseId || !date || !user || !firestore) {
            toast({ variant: 'destructive', title: 'Please fill all required fields.' }); return;
        }
        setIsSaving(true);
        try {
            await addDoc(collection(firestore, 'users', user.uid, 'exams'), {
                name, courseId, date: Timestamp.fromDate(date), type, preparationLevel, userId: user.uid
            });
            toast({ title: 'Exam Added!' }); onOpenChange(false);
            setName(''); setCourseId(''); setDate(add(new Date(), { weeks: 2 })); setType('Quiz'); setPreparationLevel(0);
        } catch (e: any) { toast({ variant: 'destructive', title: 'Error', description: e.message }); }
        setIsSaving(false);
    };

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="sm:max-w-lg max-h-[90vh] flex flex-col">
                <DialogHeader><DialogTitle>Add New Exam</DialogTitle></DialogHeader>
                <ScrollArea className="flex-1 -mx-6 px-6">
                    <div className="space-y-4 py-4">
                        <div className="space-y-2"><Label>Exam Name</Label><Input value={name} onChange={e => setName(e.target.value)} placeholder="e.g. Midterm"/></div>
                        <div className="space-y-2"><Label>Course</Label><Select value={courseId} onValueChange={setCourseId}><SelectTrigger><SelectValue placeholder="Select a course" /></SelectTrigger><SelectContent>{courses.map(c => <SelectItem key={c.id} value={c.id}>{c.name}</SelectItem>)}</SelectContent></Select></div>
                        <div className="space-y-2"><Label>Type</Label><Select value={type} onValueChange={(v:any) => setType(v)}><SelectTrigger><SelectValue/></SelectTrigger><SelectContent><SelectItem value="Midterm">Midterm</SelectItem><SelectItem value="Final">Final</SelectItem><SelectItem value="Quiz">Quiz</SelectItem></SelectContent></Select></div>
                        <div className="space-y-2">
                          <Label>Date</Label>
                          <Popover>
                            <PopoverTrigger asChild>
                              <Button variant={"outline"} className={cn("w-full justify-start text-left font-normal", !date && "text-muted-foreground")}>
                                <CalendarIcon className="mr-2 h-4 w-4" />
                                {date ? format(date, "PPP") : <span>Pick a date</span>}
                              </Button>
                            </PopoverTrigger>
                            <PopoverContent className="w-auto p-0">
                                <Input
                                    type="date"
                                    value={date ? format(date, 'yyyy-MM-dd') : ''}
                                    onChange={(e) => setDate(e.target.value ? new Date(e.target.value) : undefined)}
                                    className="block w-full"
                                />
                            </PopoverContent>
                          </Popover>
                        </div>
                    </div>
                </ScrollArea>
                <DialogFooter className="mt-auto border-t pt-6 -mx-6 px-6">
                    <Button variant="outline" onClick={() => onOpenChange(false)}>Cancel</Button>
                    <Button onClick={handleSubmit} disabled={isSaving}>{isSaving && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}Add Exam</Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
}

export default function PlannerPage() {
    const { user, isLoading: userLoading } = useUser();
    const firestore = useFirestore();
    const { toast } = useToast();

    const [isAddCourseOpen, setIsAddCourseOpen] = useState(false);
    const [isAddGoalOpen, setIsAddGoalOpen] = useState(false);
    const [isAddAssignmentOpen, setIsAddAssignmentOpen] = useState(false);
    const [isAddExamOpen, setIsAddExamOpen] = useState(false);
    const [isEditGoalOpen, setIsEditGoalOpen] = useState(false);
    const [editingGoal, setEditingGoal] = useState<Goal | null>(null);

    // Data fetching
    const coursesQuery = useMemo(() => user && firestore ? query(collection(firestore, 'users', user.uid, 'courses'), orderBy('createdAt', 'desc')) : null, [user, firestore]);
    const goalsQuery = useMemo(() => user && firestore ? query(collection(firestore, 'users', user.uid, 'goals'), orderBy('deadline', 'asc')) : null, [user, firestore]);
    const assignmentsQuery = useMemo(() => user && firestore ? query(collection(firestore, 'users', user.uid, 'assignments'), orderBy('deadline', 'asc')) : null, [user, firestore]);
    const examsQuery = useMemo(() => user && firestore ? query(collection(firestore, 'users', user.uid, 'exams'), orderBy('date', 'asc')) : null, [user, firestore]);
    
    const { data: courses, isLoading: coursesLoading } = useCollection<Course>(coursesQuery);
    const { data: goals, isLoading: goalsLoading } = useCollection<Goal>(goalsQuery);
    const { data: assignments, isLoading: assignmentsLoading } = useCollection<Assignment>(assignmentsQuery);
    const { data: exams, isLoading: examsLoading } = useCollection<Exam>(examsQuery);
    
    // Deadline notification logic
    useEffect(() => {
        if (!user || !firestore || (!assignments && !exams)) return;

        const checkDeadlines = async () => {
            const notifiedItemsKey = `mawaup-notified-${user.uid}`;
            const notifiedItems = JSON.parse(localStorage.getItem(notifiedItemsKey) || '[]');
            const newNotifiedItems = [...notifiedItems];

            const upcomingItems = [
                ...(assignments || []).map(a => ({ ...a, type: 'Assignment' })),
                ...(exams || []).map(e => ({ ...e, type: 'Exam', deadline: e.date }))
            ];

            for (const item of upcomingItems) {
                const daysUntil = differenceInDays(item.deadline.toDate(), new Date());

                if (daysUntil <= 3 && daysUntil >= 0 && !notifiedItems.includes(item.id)) {
                    const message = {
                        senderName: 'MaWaUp Assistant',
                        subject: `Reminder: ${item.type} due soon!`,
                        snippet: `${item.title} is due in ${daysUntil + 1} day(s).`,
                        body: `This is a reminder that your ${item.type.toLowerCase()} "${item.title}" is due on ${format(item.deadline.toDate(), 'PPP')}.`,
                        timestamp: serverTimestamp(),
                        isRead: false,
                        tag: 'reminder',
                        type: 'message',
                    };

                    try {
                        await addDoc(collection(firestore, 'users', user.uid, 'inbox'), message);
                        newNotifiedItems.push(item.id);
                    } catch (e) {
                        console.error("Failed to send reminder notification", e);
                    }
                }
            }
            localStorage.setItem(notifiedItemsKey, JSON.stringify(newNotifiedItems));
        };

        checkDeadlines();
    }, [user, firestore, assignments, exams]);


    const handleDelete = async (collectionName: string, id: string) => {
        if (!user || !firestore) return;
        try {
            await deleteDoc(doc(firestore, 'users', user.uid, collectionName, id));
            toast({ title: 'Item removed' });
        } catch (error: any) {
            toast({ variant: 'destructive', title: 'Error', description: error.message });
        }
    };
    
    const handleEditGoal = (goal: Goal) => {
        setEditingGoal(goal);
        setIsEditGoalOpen(true);
    };

    const handleUpdateAssignmentStatus = async (id: string, status: string) => {
        if (!user || !firestore) return;
        try {
            await updateDoc(doc(firestore, 'users', user.uid, 'assignments', id), { status });
            toast({ title: "Assignment status updated!" });
        } catch (error: any) {
            toast({ variant: 'destructive', title: 'Error', description: error.message });
        }
    };
    
    const handleUpdateExamPrep = async (id: string, value: number[]) => {
         if (!user || !firestore) return;
        try {
            await updateDoc(doc(firestore, 'users', user.uid, 'exams', id), { preparationLevel: value[0] });
        } catch (error: any) {
            // Only toast on error to avoid being noisy
            toast({ variant: 'destructive', title: 'Error updating preparation', description: error.message });
        }
    }
    
    if (userLoading) return <div className="flex h-full w-full items-center justify-center"><Loader2 className="h-10 w-10 animate-spin"/></div>
    if (!user) return <div className="flex h-full w-full items-center justify-center"><Card className="max-w-md text-center"><CardHeader><CardTitle>Plan Your Success</CardTitle></CardHeader><CardContent><Button asChild className="mt-4"><Link href="/login">Log In or Sign Up</Link></Button></CardContent></Card></div>

    return (
        <div className="container mx-auto p-4">
            <AddCourseDialog open={isAddCourseOpen} onOpenChange={setIsAddCourseOpen} onCourseAdded={() => {}} />
            <AddGoalDialog open={isAddGoalOpen} onOpenChange={setIsAddGoalOpen} onGoalAdded={() => {}} />
            <EditGoalDialog open={isEditGoalOpen} onOpenChange={setIsEditGoalOpen} goal={editingGoal} />
            <AddAssignmentDialog open={isAddAssignmentOpen} onOpenChange={setIsAddAssignmentOpen} courses={courses || []} />
            <AddExamDialog open={isAddExamOpen} onOpenChange={setIsAddExamOpen} courses={courses || []} />

            <header className="text-center mb-8">
                <CalendarDays className="h-16 w-16 text-primary mx-auto mb-4" />
                <h1 className="text-4xl font-bold tracking-tight">Academic Planner</h1>
                <p className="text-lg text-muted-foreground mt-2 max-w-2xl mx-auto">Organize your courses, set your goals, and track your academic life.</p>
            </header>
            
            <Tabs defaultValue="assignments" className="w-full">
                <TabsList className="grid w-full grid-cols-4">
                    <TabsTrigger value="assignments"><ClipboardList className="w-4 h-4 mr-2"/>Assignments</TabsTrigger>
                    <TabsTrigger value="exams"><BookCheck className="w-4 h-4 mr-2"/>Exams</TabsTrigger>
                    <TabsTrigger value="courses"><Book className="w-4 h-4 mr-2"/>Courses</TabsTrigger>
                    <TabsTrigger value="goals"><Target className="w-4 h-4 mr-2"/>Goals</TabsTrigger>
                </TabsList>

                <TabsContent value="assignments" className="mt-6">
                    <Card><CardHeader className="flex flex-row items-center justify-between"><div><CardTitle>My Assignments</CardTitle><CardDescription>All your assignments, sorted by deadline.</CardDescription></div><Button onClick={() => setIsAddAssignmentOpen(true)}><PlusCircle className="mr-2 h-4 w-4" /> Add Assignment</Button></CardHeader>
                        <CardContent>
                            {assignmentsLoading ? <Loader2 className="animate-spin mx-auto" /> : assignments && assignments.length > 0 ? (
                                <div className="space-y-4">{assignments.map(item => {
                                    const courseName = courses?.find(c => c.id === item.courseId)?.name || 'Unknown Course';
                                    return (<Card key={item.id}><CardContent className="pt-6">
                                        <div className="flex justify-between items-start"><div><p className="font-semibold">{item.title}</p><p className="text-sm text-muted-foreground">{courseName}</p><p className="text-sm text-muted-foreground">Due: {format(item.deadline.toDate(), 'PPP')}</p></div>
                                        <div className="flex items-center gap-2">
                                            <Select value={item.status} onValueChange={(v) => handleUpdateAssignmentStatus(item.id, v)}><SelectTrigger className="w-[130px]"><SelectValue /></SelectTrigger><SelectContent><SelectItem value="Not Started">Not Started</SelectItem><SelectItem value="In Progress">In Progress</SelectItem><SelectItem value="Completed">Completed</SelectItem></SelectContent></Select>
                                            <Button variant="ghost" size="icon" onClick={() => handleDelete('assignments', item.id)}><Trash2 className="h-4 w-4 text-red-500" /></Button>
                                        </div></div></CardContent></Card>)})}
                                </div>
                            ) : (<p className="text-center text-muted-foreground py-8">No assignments tracked yet.</p>)}
                        </CardContent></Card>
                </TabsContent>
                
                <TabsContent value="exams" className="mt-6">
                    <Card><CardHeader className="flex flex-row items-center justify-between"><div><CardTitle>My Exams</CardTitle><CardDescription>All your upcoming exams and quizzes.</CardDescription></div><Button onClick={() => setIsAddExamOpen(true)}><PlusCircle className="mr-2 h-4 w-4" /> Add Exam</Button></CardHeader>
                        <CardContent>
                            {examsLoading ? <Loader2 className="animate-spin mx-auto" /> : exams && exams.length > 0 ? (
                                <div className="space-y-4">{exams.map(item => {
                                    const courseName = courses?.find(c => c.id === item.courseId)?.name || 'Unknown Course';
                                    return (<Card key={item.id}><CardContent className="pt-6">
                                        <div className="flex justify-between items-start"><div><p className="font-semibold">{item.name} ({item.type})</p><p className="text-sm text-muted-foreground">{courseName}</p><p className="text-sm text-muted-foreground">Date: {format(item.date.toDate(), 'PPP')}</p></div>
                                        <Button variant="ghost" size="icon" onClick={() => handleDelete('exams', item.id)}><Trash2 className="h-4 w-4 text-red-500" /></Button></div>
                                        <div className="mt-4 space-y-2"><Label>Preparation Level: {item.preparationLevel}%</Label><Slider defaultValue={[item.preparationLevel]} max={100} step={10} onValueChange={(v) => handleUpdateExamPrep(item.id, v)} /></div>
                                    </CardContent></Card>)})}
                                </div>
                            ) : (<p className="text-center text-muted-foreground py-8">No exams tracked yet.</p>)}
                        </CardContent></Card>
                </TabsContent>

                <TabsContent value="courses" className="mt-6">
                    <Card><CardHeader className="flex flex-row items-center justify-between"><div><CardTitle>My Courses</CardTitle><CardDescription>All the courses you are tracking this semester.</CardDescription></div><Button onClick={() => setIsAddCourseOpen(true)}><PlusCircle className="mr-2 h-4 w-4" /> Add Course</Button></CardHeader>
                        <CardContent>
                            {coursesLoading ? <Loader2 className="animate-spin mx-auto" /> : courses && courses.length > 0 ? (
                                <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">{courses.map(course => (
                                    <Card key={course.id} className="flex flex-col"><CardHeader>
                                        <div className="flex justify-between items-start"><CardTitle className="text-lg">{course.name}</CardTitle><Badge variant="outline">{course.difficulty}</Badge></div>
                                        <CardDescription>{course.code}</CardDescription></CardHeader>
                                        <CardContent className="flex-grow"><p className="text-sm text-muted-foreground">Instructor: {course.instructor || 'N/A'}</p><p className="text-sm text-muted-foreground">Credits: {course.credits || 'N/A'}</p></CardContent>
                                        <CardFooter><Button variant="ghost" size="icon" onClick={() => handleDelete('courses', course.id)}><Trash2 className="h-4 w-4 text-red-500" /></Button></CardFooter>
                                    </Card>))}
                                </div>
                            ) : (<p className="text-center text-muted-foreground py-8">You haven't added any courses yet.</p>)}
                        </CardContent></Card>
                </TabsContent>
                
                <TabsContent value="goals" className="mt-6">
                     <Card><CardHeader className="flex flex-row items-center justify-between"><div><CardTitle>My Goals</CardTitle><CardDescription>Your academic goals for this semester.</CardDescription></div><Button onClick={() => setIsAddGoalOpen(true)}><PlusCircle className="mr-2 h-4 w-4" /> Add Goal</Button></CardHeader>
                        <CardContent>
                            {goalsLoading ? <Loader2 className="animate-spin mx-auto" /> : goals && goals.length > 0 ? (
                                <div className="space-y-4">{goals.map(goal => (
                                    <Card key={goal.id}><CardContent className="pt-6">
                                        <div className="flex justify-between items-start"><div><p className="font-semibold">{goal.title}</p><p className="text-sm text-muted-foreground">Deadline: {format(goal.deadline.toDate(), 'PPP')}</p></div>
                                            <div className="flex items-center gap-2">
                                                <Badge variant={goal.priority === 'High' ? 'destructive' : goal.priority === 'Medium' ? 'default' : 'secondary'}>{goal.priority}</Badge>
                                                <Button variant="ghost" size="icon" onClick={() => handleEditGoal(goal)}><Edit className="h-4 w-4" /></Button>
                                                <Button variant="ghost" size="icon" onClick={() => handleDelete('goals', goal.id)}><Trash2 className="h-4 w-4 text-red-500" /></Button>
                                            </div></div>
                                        <div className="mt-4 flex items-center gap-4"><Progress value={goal.progress} className="w-full" /><span className="text-sm font-semibold">{goal.progress}%</span></div>
                                    </CardContent></Card>))}
                                </div>
                            ) : (<p className="text-center text-muted-foreground py-8">You haven't set any goals yet.</p>)}
                        </CardContent></Card>
                </TabsContent>
            </Tabs>
        </div>
    );
}
