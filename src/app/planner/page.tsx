'use client';

import { useState, useMemo, FormEvent } from 'react';
import Link from 'next/link';
import { useUser, useFirestore, useCollection } from '@/firebase';
import { collection, addDoc, deleteDoc, doc, Timestamp, query, orderBy, serverTimestamp } from 'firebase/firestore';
import { useToast } from '@/hooks/use-toast';
import { add, format } from 'date-fns';

import { Card, CardHeader, CardTitle, CardContent, CardDescription, CardFooter } from "@/components/ui/card";
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from '@/components/ui/dialog';
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Calendar } from '@/components/ui/calendar';
import { Progress } from '@/components/ui/progress';
import { Badge } from '@/components/ui/badge';
import { CalendarDays, PlusCircle, Book, Target, Trash2, Loader2 } from "lucide-react";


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
        if (!name.trim()) {
            toast({ variant: 'destructive', title: 'Course name is required' });
            return;
        }
        if (!user || !firestore) return;

        setIsSaving(true);
        try {
            await addDoc(collection(firestore, 'users', user.uid, 'courses'), {
                name,
                code,
                instructor,
                credits: Number(credits) || 0,
                difficulty,
                userId: user.uid,
                createdAt: serverTimestamp(),
            });
            toast({ title: 'Course Added!', description: `"${name}" has been added to your planner.` });
            onCourseAdded();
            onOpenChange(false);
            // Reset form
            setName(''); setCode(''); setInstructor(''); setCredits(''); setDifficulty('Medium');
        } catch (error: any) {
            toast({ variant: 'destructive', title: 'Error', description: error.message });
        }
        setIsSaving(false);
    };

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent>
                <DialogHeader>
                    <DialogTitle>Add a New Course</DialogTitle>
                    <DialogDescription>Track a new course for this semester.</DialogDescription>
                </DialogHeader>
                <div className="space-y-4 py-4">
                    <div className="space-y-2">
                        <Label htmlFor="course-name">Course Name</Label>
                        <Input id="course-name" value={name} onChange={e => setName(e.target.value)} placeholder="e.g., Introduction to AI" />
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-2">
                            <Label htmlFor="course-code">Course Code</Label>
                            <Input id="course-code" value={code} onChange={e => setCode(e.target.value)} placeholder="e.g., CS101" />
                        </div>
                        <div className="space-y-2">
                            <Label htmlFor="course-credits">Credit Units</Label>
                            <Input id="course-credits" type="number" value={credits} onChange={e => setCredits(e.target.value === '' ? '' : Number(e.target.value))} placeholder="e.g., 3" />
                        </div>
                    </div>
                    <div className="space-y-2">
                        <Label htmlFor="course-instructor">Instructor</Label>
                        <Input id="course-instructor" value={instructor} onChange={e => setInstructor(e.target.value)} placeholder="e.g., Dr. Alan Turing" />
                    </div>
                    <div className="space-y-2">
                        <Label htmlFor="course-difficulty">Difficulty</Label>
                        <Select value={difficulty} onValueChange={(v: any) => setDifficulty(v)}>
                            <SelectTrigger><SelectValue /></SelectTrigger>
                            <SelectContent>
                                <SelectItem value="Easy">Easy</SelectItem>
                                <SelectItem value="Medium">Medium</SelectItem>
                                <SelectItem value="Hard">Hard</SelectItem>
                            </SelectContent>
                        </Select>
                    </div>
                </div>
                <DialogFooter>
                    <Button variant="outline" onClick={() => onOpenChange(false)}>Cancel</Button>
                    <Button onClick={handleSubmit} disabled={isSaving}>
                        {isSaving && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                        Add Course
                    </Button>
                </DialogFooter>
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
        if (!title.trim()) {
            toast({ variant: 'destructive', title: 'Goal title is required' });
            return;
        }
        if (!deadline) {
            toast({ variant: 'destructive', title: 'Goal deadline is required' });
            return;
        }
        if (!user || !firestore) return;

        setIsSaving(true);
        try {
            await addDoc(collection(firestore, 'users', user.uid, 'goals'), {
                title,
                priority,
                deadline: Timestamp.fromDate(deadline),
                progress,
                userId: user.uid,
                createdAt: serverTimestamp(),
            });
            toast({ title: 'Goal Added!', description: `You are now tracking "${title}".` });
            onGoalAdded();
            onOpenChange(false);
            // Reset form
            setTitle(''); setPriority('Medium'); setDeadline(add(new Date(), { months: 1 })); setProgress(0);
        } catch (error: any) {
            toast({ variant: 'destructive', title: 'Error', description: error.message });
        }
        setIsSaving(false);
    };

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent>
                <DialogHeader>
                    <DialogTitle>Add a New Academic Goal</DialogTitle>
                    <DialogDescription>Define what you want to achieve this semester.</DialogDescription>
                </DialogHeader>
                <div className="space-y-4 py-4">
                    <div className="space-y-2">
                        <Label htmlFor="goal-title">Goal</Label>
                        <Input id="goal-title" value={title} onChange={e => setTitle(e.target.value)} placeholder="e.g., Master Data Structures" />
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-2">
                            <Label htmlFor="goal-priority">Priority</Label>
                            <Select value={priority} onValueChange={(v: any) => setPriority(v)}>
                                <SelectTrigger><SelectValue /></SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="High">High</SelectItem>
                                    <SelectItem value="Medium">Medium</SelectItem>
                                    <SelectItem value="Low">Low</SelectItem>
                                </SelectContent>
                            </Select>
                        </div>
                        <div className="space-y-2">
                            <Label htmlFor="goal-progress">Initial Progress (%)</Label>
                            <Input id="goal-progress" type="number" value={progress} min={0} max={100} onChange={e => setProgress(Number(e.target.value))} />
                        </div>
                    </div>
                     <div className="space-y-2">
                        <Label>Deadline</Label>
                        <Calendar mode="single" selected={deadline} onSelect={setDeadline} className="rounded-md border"/>
                    </div>
                </div>
                <DialogFooter>
                    <Button variant="outline" onClick={() => onOpenChange(false)}>Cancel</Button>
                    <Button onClick={handleSubmit} disabled={isSaving}>
                        {isSaving && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                        Add Goal
                    </Button>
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
    
    // Data fetching
    const coursesQuery = useMemo(() => user && firestore ? query(collection(firestore, 'users', user.uid, 'courses'), orderBy('createdAt', 'desc')) : null, [user, firestore]);
    const goalsQuery = useMemo(() => user && firestore ? query(collection(firestore, 'users', user.uid, 'goals'), orderBy('createdAt', 'desc')) : null, [user, firestore]);
    
    const { data: courses, isLoading: coursesLoading } = useCollection<Course>(coursesQuery);
    const { data: goals, isLoading: goalsLoading } = useCollection<Goal>(goalsQuery);
    
    const handleDelete = async (collectionName: string, id: string) => {
        if (!user || !firestore) return;
        try {
            await deleteDoc(doc(firestore, 'users', user.uid, collectionName, id));
            toast({ title: 'Item removed' });
        } catch (error: any) {
            toast({ variant: 'destructive', title: 'Error', description: error.message });
        }
    };
    
    if (userLoading) {
        return <div className="flex h-full w-full items-center justify-center"><Loader2 className="h-10 w-10 animate-spin"/></div>
    }

    if (!user) {
        return (
            <div className="flex h-full w-full items-center justify-center">
                 <Card className="max-w-md text-center">
                    <CardHeader>
                        <CardTitle>Plan Your Success</CardTitle>
                        <CardDescription>Log in to access your Academic Planner and organize your entire academic life.</CardDescription>
                    </CardHeader>
                    <CardContent>
                        <Button asChild className="mt-4"><Link href="/login">Log In or Sign Up</Link></Button>
                    </CardContent>
                </Card>
            </div>
        )
    }

    return (
        <div className="container mx-auto p-4">
            <AddCourseDialog open={isAddCourseOpen} onOpenChange={setIsAddCourseOpen} onCourseAdded={() => {}} />
            <AddGoalDialog open={isAddGoalOpen} onOpenChange={setIsAddGoalOpen} onGoalAdded={() => {}} />

            <header className="text-center mb-8">
                <CalendarDays className="h-16 w-16 text-primary mx-auto mb-4" />
                <h1 className="text-4xl font-bold tracking-tight">Academic Planner</h1>
                <p className="text-lg text-muted-foreground mt-2 max-w-2xl mx-auto">
                    Organize your courses, set your goals, and track your academic life.
                </p>
            </header>
            
            <Tabs defaultValue="courses" className="w-full">
                <TabsList className="grid w-full grid-cols-3">
                    <TabsTrigger value="courses"><Book className="w-4 h-4 mr-2"/>Courses</TabsTrigger>
                    <TabsTrigger value="goals"><Target className="w-4 h-4 mr-2"/>Goals</TabsTrigger>
                    <TabsTrigger value="calendar"><CalendarDays className="w-4 h-4 mr-2"/>Calendar</TabsTrigger>
                </TabsList>

                <TabsContent value="courses" className="mt-6">
                    <Card>
                        <CardHeader className="flex flex-row items-center justify-between">
                            <div>
                                <CardTitle>My Courses</CardTitle>
                                <CardDescription>All the courses you are tracking this semester.</CardDescription>
                            </div>
                            <Button onClick={() => setIsAddCourseOpen(true)}><PlusCircle className="mr-2 h-4 w-4" /> Add Course</Button>
                        </CardHeader>
                        <CardContent>
                            {coursesLoading ? <Loader2 className="animate-spin mx-auto" /> :
                            courses && courses.length > 0 ? (
                                <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
                                    {courses.map(course => (
                                        <Card key={course.id} className="flex flex-col">
                                            <CardHeader>
                                                <div className="flex justify-between items-start">
                                                    <CardTitle className="text-lg">{course.name}</CardTitle>
                                                    <Badge variant="outline">{course.difficulty}</Badge>
                                                </div>
                                                <CardDescription>{course.code}</CardDescription>
                                            </CardHeader>
                                            <CardContent className="flex-grow">
                                                <p className="text-sm text-muted-foreground">Instructor: {course.instructor || 'N/A'}</p>
                                                <p className="text-sm text-muted-foreground">Credits: {course.credits || 'N/A'}</p>
                                            </CardContent>
                                            <CardFooter>
                                                <Button variant="ghost" size="icon" onClick={() => handleDelete('courses', course.id)}>
                                                    <Trash2 className="h-4 w-4 text-red-500" />
                                                </Button>
                                            </CardFooter>
                                        </Card>
                                    ))}
                                </div>
                            ) : (
                                <p className="text-center text-muted-foreground py-8">You haven't added any courses yet.</p>
                            )}
                        </CardContent>
                    </Card>
                </TabsContent>
                
                <TabsContent value="goals" className="mt-6">
                     <Card>
                        <CardHeader className="flex flex-row items-center justify-between">
                            <div>
                                <CardTitle>My Goals</CardTitle>
                                <CardDescription>Your academic goals for this semester.</CardDescription>
                            </div>
                            <Button onClick={() => setIsAddGoalOpen(true)}><PlusCircle className="mr-2 h-4 w-4" /> Add Goal</Button>
                        </CardHeader>
                        <CardContent>
                            {goalsLoading ? <Loader2 className="animate-spin mx-auto" /> :
                            goals && goals.length > 0 ? (
                                <div className="space-y-4">
                                    {goals.map(goal => (
                                        <Card key={goal.id}>
                                            <CardContent className="pt-6">
                                                <div className="flex justify-between items-start">
                                                    <div>
                                                        <p className="font-semibold">{goal.title}</p>
                                                        <p className="text-sm text-muted-foreground">Deadline: {format(goal.deadline.toDate(), 'PPP')}</p>
                                                    </div>
                                                    <div className="flex items-center gap-2">
                                                        <Badge variant={goal.priority === 'High' ? 'destructive' : goal.priority === 'Medium' ? 'default' : 'secondary'}>
                                                            {goal.priority}
                                                        </Badge>
                                                        <Button variant="ghost" size="icon" onClick={() => handleDelete('goals', goal.id)}>
                                                          <Trash2 className="h-4 w-4 text-red-500" />
                                                        </Button>
                                                    </div>
                                                </div>
                                                <div className="mt-4 flex items-center gap-4">
                                                    <Progress value={goal.progress} className="w-full" />
                                                    <span className="text-sm font-semibold">{goal.progress}%</span>
                                                </div>
                                            </CardContent>
                                        </Card>
                                    ))}
                                </div>
                            ) : (
                                <p className="text-center text-muted-foreground py-8">You haven't set any goals yet.</p>
                            )}
                        </CardContent>
                    </Card>
                </TabsContent>

                <TabsContent value="calendar" className="mt-6">
                     <Card>
                        <CardHeader>
                            <CardTitle>Calendar View</CardTitle>
                            <CardDescription>All your assignments, exams, and study sessions in one place. This will be integrated soon.</CardDescription>
                        </CardHeader>
                        <CardContent className="flex justify-center">
                            <Calendar
                                mode="single"
                                className="rounded-md border"
                            />
                        </CardContent>
                    </Card>
                </TabsContent>
            </Tabs>
        </div>
    );
}

    