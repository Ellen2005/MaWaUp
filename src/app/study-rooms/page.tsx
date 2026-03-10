'use client';

import { useState } from 'react';
import Link from 'next/link';
import { Card, CardHeader, CardTitle, CardContent, CardDescription, CardFooter } from "@/components/ui/card";
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from '@/components/ui/dialog';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { UsersRound, PlusCircle, Lock, Globe, Star, Mail } from "lucide-react";
import { Badge } from '@/components/ui/badge';
import { useToast } from '@/hooks/use-toast';
import { Separator } from '@/components/ui/separator';

const initialRooms = [
    { id: 1, name: 'Quantum Mechanics Study Sesh', members: 12, isPublic: true, subject: 'Physics', isMember: false },
    { id: 2, name: 'Calculus Cram Crew', members: 8, isPublic: false, subject: 'Mathematics', isMember: true },
    { id: 3, name: 'Organic Chemistry Help', members: 21, isPublic: true, subject: 'Chemistry', isMember: false },
    { id: 4, name: 'CS Algorithms & Data Structures', members: 5, isPublic: true, subject: 'Computer Science', isMember: true },
];

export default function StudyRoomsPage() {
    const [rooms, setRooms] = useState(initialRooms);
    const [isCreateOpen, setIsCreateOpen] = useState(false);
    const [isInviteOpen, setIsInviteOpen] = useState(false);
    const [newRoomName, setNewRoomName] = useState('');
    const [newRoomSubject, setNewRoomSubject] = useState('');
    const { toast } = useToast();

    const handleCreateRoom = () => {
        if (!newRoomName.trim() || !newRoomSubject.trim()) {
            toast({
                variant: 'destructive',
                title: 'Missing Information',
                description: 'Please provide a name and subject for the room.'
            });
            return;
        }
        const newRoom = {
            id: rooms.length + 1,
            name: newRoomName,
            subject: newRoomSubject,
            members: 1,
            isPublic: true,
            isMember: true,
        };
        setRooms(prev => [newRoom, ...prev]);
        setNewRoomName('');
        setNewRoomSubject('');
        setIsCreateOpen(false);
        toast({
            title: 'Room Created!',
            description: `"${newRoomName}" is now open.`
        });
    };
    
    const handleSendInvite = () => {
        toast({ title: 'Invite Sent', description: 'Your invitation has been sent to the user.' });
        setIsInviteOpen(false);
    };

    const myRooms = rooms.filter(r => r.isMember);
    const publicRooms = rooms.filter(r => r.isPublic && !r.isMember);

  return (
    <div className="container mx-auto p-4">
        {/* Create Room Dialog */}
        <Dialog open={isCreateOpen} onOpenChange={setIsCreateOpen}>
            <DialogContent>
                <DialogHeader>
                    <DialogTitle>Create a New Study Room</DialogTitle>
                    <DialogDescription>Set up a space for you and your peers to collaborate.</DialogDescription>
                </DialogHeader>
                <div className="grid gap-4 py-4">
                    <div className="space-y-2">
                        <Label htmlFor="room-name">Room Name</Label>
                        <Input id="room-name" placeholder="e.g., Final Exam Prep" value={newRoomName} onChange={e => setNewRoomName(e.target.value)} />
                    </div>
                     <div className="space-y-2">
                        <Label htmlFor="room-subject">Subject</Label>
                        <Input id="room-subject" placeholder="e.g., Biology" value={newRoomSubject} onChange={e => setNewRoomSubject(e.target.value)} />
                    </div>
                </div>
                <DialogFooter>
                    <Button variant="outline" onClick={() => setIsCreateOpen(false)}>Cancel</Button>
                    <Button onClick={handleCreateRoom}>Create Room</Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
        
        {/* Invite Dialog */}
        <Dialog open={isInviteOpen} onOpenChange={setIsInviteOpen}>
            <DialogContent>
                <DialogHeader>
                    <DialogTitle>Invite to Study Room</DialogTitle>
                    <DialogDescription>Send an invitation to a user via their MaWaUp email.</DialogDescription>
                </DialogHeader>
                <div className="grid gap-4 py-4">
                    <div className="space-y-2">
                        <Label htmlFor="invite-email">User Email</Label>
                        <Input id="invite-email" placeholder="user@mawaup.com" />
                    </div>
                </div>
                <DialogFooter>
                    <Button variant="outline" onClick={() => setIsInviteOpen(false)}>Cancel</Button>
                    <Button onClick={handleSendInvite}><Mail className="mr-2 h-4 w-4" /> Send Invite</Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>

        <header className="text-center mb-8">
            <UsersRound className="h-16 w-16 text-primary mx-auto mb-4" />
            <h1 className="text-4xl font-bold tracking-tight">Collaborative Study Rooms</h1>
            <p className="text-lg text-muted-foreground mt-2 max-w-2xl mx-auto">
              Join or create study rooms to collaborate with peers in real-time.
            </p>
        </header>

        <div className="flex justify-center mb-8">
             <Button onClick={() => setIsCreateOpen(true)}>
                <PlusCircle className="mr-2 h-4 w-4" />
                Create New Room
            </Button>
        </div>
        
        <div className='space-y-12'>
            {/* My Rooms */}
            <div>
                <h2 className="text-2xl font-bold mb-4">My Rooms</h2>
                {myRooms.length > 0 ? (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                        {myRooms.map(room => (
                            <Card key={room.id} className="flex flex-col hover:shadow-lg transition-shadow">
                                <CardHeader>
                                    <CardTitle className="flex items-start justify-between">
                                        <span>{room.name}</span>
                                        <Badge variant={room.isPublic ? "secondary" : "outline"} className="flex items-center gap-1.5">
                                            {room.isPublic ? <Globe className="h-3 w-3"/> : <Lock className="h-3 w-3"/>}
                                            {room.isPublic ? "Public" : "Private"}
                                        </Badge>
                                    </CardTitle>
                                    <CardDescription>{room.subject}</CardDescription>
                                </CardHeader>
                                <CardContent className="flex-grow">
                                     <div className="flex -space-x-2 overflow-hidden">
                                        {Array.from({ length: Math.min(room.members, 5) }).map((_, i) => (
                                            <Avatar key={i} className="inline-block h-8 w-8 rounded-full ring-2 ring-background">
                                                 <AvatarImage src={`https://picsum.photos/seed/${room.id + i}/40/40`} />
                                                 <AvatarFallback>P</AvatarFallback>
                                            </Avatar>
                                        ))}
                                          {room.members > 5 && <Avatar className="h-8 w-8 border-2 border-dashed flex items-center justify-center bg-muted">
                                            <AvatarFallback className="text-xs">+{room.members - 5}</AvatarFallback>
                                        </Avatar>}
                                    </div>
                                    <p className="text-sm text-muted-foreground mt-2">{room.members} members currently in room</p>
                                </CardContent>
                                <CardFooter className="flex gap-2">
                                    <Button asChild className="w-full">
                                        <Link href={`/study-rooms/${room.id}`}>Enter Room</Link>
                                    </Button>
                                    <Button variant="outline" onClick={() => setIsInviteOpen(true)}>Invite</Button>
                                </CardFooter>
                            </Card>
                        ))}
                    </div>
                ) : (
                    <p className="text-muted-foreground">You haven't joined any rooms yet.</p>
                )}
            </div>

            <Separator />

            {/* Public Rooms */}
            <div>
                 <h2 className="text-2xl font-bold mb-4">Discover Public Rooms</h2>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {publicRooms.map(room => (
                        <Card key={room.id} className="flex flex-col hover:shadow-lg transition-shadow">
                            <CardHeader>
                                <CardTitle>{room.name}</CardTitle>
                                <CardDescription>{room.subject}</CardDescription>
                            </CardHeader>
                            <CardContent className="flex-grow">
                                <div className="flex -space-x-2 overflow-hidden">
                                    {Array.from({ length: Math.min(room.members, 5) }).map((_, i) => (
                                        <Avatar key={i} className="inline-block h-8 w-8 rounded-full ring-2 ring-background">
                                            <AvatarImage src={`https://picsum.photos/seed/${room.id + i}/40/40`} />
                                            <AvatarFallback>P</AvatarFallback>
                                        </Avatar>
                                    ))}
                                    {room.members > 5 && <Avatar className="h-8 w-8 border-2 border-dashed flex items-center justify-center bg-muted">
                                        <AvatarFallback className="text-xs">+{room.members - 5}</AvatarFallback>
                                    </Avatar>}
                                </div>
                                <p className="text-sm text-muted-foreground mt-2">{room.members} members</p>
                            </CardContent>
                            <CardFooter>
                                <Button asChild className="w-full" variant="secondary">
                                    <Link href={`/study-rooms/${room.id}`}>Join Room</Link>
                                </Button>
                            </CardFooter>
                        </Card>
                    ))}
                </div>
            </div>
        </div>
    </div>
  );
}
