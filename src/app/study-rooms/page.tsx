'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { Card, CardHeader, CardTitle, CardContent, CardDescription, CardFooter } from "@/components/ui/card";
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from '@/components/ui/dialog';
import { UsersRound, PlusCircle, Lock, Globe, Mail, Loader2 } from "lucide-react";
import { Badge } from '@/components/ui/badge';
import { useToast } from '@/hooks/use-toast';
import { Separator } from '@/components/ui/separator';
import { useUser, useFirestore } from '@/firebase';
import { collection, addDoc, serverTimestamp, query, where, getDocs, updateDoc, doc, arrayUnion, onSnapshot } from 'firebase/firestore';
import { Switch } from '@/components/ui/switch';

type StudyRoom = {
    id: string;
    name: string;
    subject: string;
    isPublic: boolean;
    adminId: string;
    members: string[];
}

function InviteDialog({ isOpen, onOpenChange, room }: { isOpen: boolean, onOpenChange: (open: boolean) => void, room: StudyRoom | null }) {
    const [inviteEmail, setInviteEmail] = useState('');
    const [isInviting, setIsInviting] = useState(false);
    const { user } = useUser();
    const firestore = useFirestore();
    const { toast } = useToast();

    const handleSendInvite = async () => {
        if (!inviteEmail.trim() || !user || !firestore || !room) {
            toast({ variant: 'destructive', title: 'Missing Information', description: 'Please provide a valid user email.' });
            return;
        }

        setIsInviting(true);
        try {
            const formattedEmail = inviteEmail.toLowerCase().trim();
            const userByEmailRef = doc(firestore, 'usersByEmail', formattedEmail);
            const userByEmailSnap = await getDocs(query(collection(firestore, 'users'), where('email', '==', formattedEmail)));

            if (userByEmailSnap.empty) {
                toast({ variant: 'destructive', title: 'User not found', description: `No user with the email ${inviteEmail} exists.` });
                setIsInviting(false);
                return;
            }

            const recipientDoc = userByEmailSnap.docs[0];
            const recipientId = recipientDoc.id;

            const inviteData = {
                senderName: user.displayName || 'Anonymous',
                senderId: user.uid,
                subject: `Invitation to join study room: ${room.name}`,
                snippet: `You've been invited to join a collaborative study session.`,
                body: `Hello! \n\nYou have been personally invited by ${user.displayName} to join the "${room.name}" study room. Join now to start collaborating!`,
                timestamp: serverTimestamp(),
                isRead: false,
                tag: 'invitation',
                type: 'invitation',
                invitationDetails: {
                    roomId: room.id,
                    roomName: room.name,
                    status: 'pending',
                }
            };

            // Write to recipient's inbox
            await addDoc(collection(firestore, 'users', recipientId, 'inbox'), inviteData);

            // Write a sent copy to sender's inbox for tracking
            await addDoc(collection(firestore, 'users', user.uid, 'inbox'), {
                ...inviteData,
                subject: `[Sent] Invitation to ${inviteEmail} for room: ${room.name}`,
                body: `You invited ${inviteEmail} to join the "${room.name}" study room.`,
                type: 'message',
                isRead: true,
            });

            toast({ title: 'Invite Sent', description: `Your invitation has been sent to ${inviteEmail}.` });
            onOpenChange(false);
            setInviteEmail('');
        } catch (error: any) {
            toast({ variant: 'destructive', title: 'Error sending invite', description: error.message });
        }
        setIsInviting(false);
    };

    return (
        <Dialog open={isOpen} onOpenChange={onOpenChange}>
            <DialogContent>
                <DialogHeader>
                    <DialogTitle>Invite to {room?.name}</DialogTitle>
                    <DialogDescription>Send an invitation to a user via their email.</DialogDescription>
                </DialogHeader>
                <div className="grid gap-4 py-4">
                    <div className="space-y-2">
                        <Label htmlFor="invite-email">User Email</Label>
                        <Input id="invite-email" placeholder="user@example.com" value={inviteEmail} onChange={(e) => setInviteEmail(e.target.value)} />
                    </div>
                </div>
                <DialogFooter>
                    <Button variant="outline" onClick={() => onOpenChange(false)}>Cancel</Button>
                    <Button onClick={handleSendInvite} disabled={isInviting}>
                        {isInviting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                        <Mail className="mr-2 h-4 w-4" /> Send Invite
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
}

export default function StudyRoomsPage() {
    const { user, isLoading: userLoading } = useUser();
    const firestore = useFirestore();

    const [isCreateOpen, setIsCreateOpen] = useState(false);
    const [isInviteOpen, setIsInviteOpen] = useState(false);
    const [selectedRoom, setSelectedRoom] = useState<StudyRoom | null>(null);

    const [newRoomName, setNewRoomName] = useState('');
    const [newRoomSubject, setNewRoomSubject] = useState('');
    const [isPublic, setIsPublic] = useState(true);
    const [isCreating, setIsCreating] = useState(false);
    const { toast } = useToast();

    const [myRooms, setMyRooms] = useState<StudyRoom[]>([]);
    const [publicRooms, setPublicRooms] = useState<StudyRoom[]>([]);
    const [roomsLoading, setRoomsLoading] = useState(true);

    useEffect(() => {
        if (!user || !firestore) {
            setRoomsLoading(false);
            return;
        }

        setRoomsLoading(true);
        const qMyRooms = query(collection(firestore, 'studyRooms'), where('members', 'array-contains', user.uid));

        const unsubMyRooms = onSnapshot(qMyRooms, (snapshot) => {
            const myRoomsData = snapshot.docs.map(doc => ({ ...doc.data(), id: doc.id })) as StudyRoom[];
            setMyRooms(myRoomsData);

            const qPublicRooms = query(collection(firestore, 'studyRooms'), where('isPublic', '==', true));
            const unsubPublicRooms = onSnapshot(qPublicRooms, (publicSnapshot) => {
                const publicRoomsData = publicSnapshot.docs.map(doc => ({ ...doc.data(), id: doc.id })) as StudyRoom[];
                const myRoomIds = new Set(myRoomsData.map(r => r.id));
                setPublicRooms(publicRoomsData.filter(r => !myRoomIds.has(r.id)));
                setRoomsLoading(false);
            }, (error) => {
                console.error("Error fetching public rooms: ", error);
                setRoomsLoading(false);
            });

            return () => unsubPublicRooms();
        }, (error) => {
            console.error("Error fetching user's rooms: ", error);
            setRoomsLoading(false);
        });

        return () => unsubMyRooms();
    }, [user, firestore]);

    const handleCreateRoom = async () => {
        if (!newRoomName.trim() || !newRoomSubject.trim()) {
            toast({ variant: 'destructive', title: 'Missing Information', description: 'Please provide a name and subject for the room.' });
            return;
        }
        if (!user || !firestore) {
            toast({ variant: 'destructive', title: 'Authentication Error', description: 'You must be logged in to create a room.' });
            return;
        }

        setIsCreating(true);
        const newRoom = {
            name: newRoomName,
            subject: newRoomSubject,
            isPublic: isPublic,
            adminId: user.uid,
            members: [user.uid],
            createdAt: serverTimestamp(),
        };

        try {
            await addDoc(collection(firestore, 'studyRooms'), newRoom);
            setNewRoomName('');
            setNewRoomSubject('');
            setIsPublic(true);
            setIsCreateOpen(false);
            toast({ title: 'Room Created!', description: `"${newRoomName}" is now open.` });
        } catch (error: any) {
            toast({ variant: 'destructive', title: 'Error creating room', description: error.message });
        }
        setIsCreating(false);
    };

    const handleJoinRoom = async (room: StudyRoom) => {
        if (!user || !firestore) return;
        const roomRef = doc(firestore, 'studyRooms', room.id);
        try {
            await updateDoc(roomRef, { members: arrayUnion(user.uid) });
            toast({ title: 'Joined Room!', description: `You are now a member of "${room.name}".` });
        } catch (error: any) {
            toast({ variant: 'destructive', title: 'Error joining room', description: error.message });
        }
    };

    const handleOpenInvite = (room: StudyRoom) => {
        if (user?.uid !== room.adminId) {
            toast({ variant: 'destructive', title: 'Permission Denied', description: 'Only the room admin can send invitations.' });
            return;
        }
        setSelectedRoom(room);
        setIsInviteOpen(true);
    };

    return (
        <div className="container mx-auto p-4">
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
                        <div className="flex items-center space-x-2">
                            <Switch id="is-public" checked={isPublic} onCheckedChange={setIsPublic} />
                            <Label htmlFor="is-public">{isPublic ? "Public" : "Private"}: {isPublic ? "Anyone can join." : "Invite only."}</Label>
                        </div>
                    </div>
                    <DialogFooter>
                        <Button variant="outline" onClick={() => setIsCreateOpen(false)}>Cancel</Button>
                        <Button onClick={handleCreateRoom} disabled={isCreating}>
                            {isCreating && <Loader2 className="mr-2 h-4 w-4 animate-spin" />} Create Room
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>

            <InviteDialog isOpen={isInviteOpen} onOpenChange={setIsInviteOpen} room={selectedRoom} />

            <header className="text-center mb-8">
                <UsersRound className="h-16 w-16 text-primary mx-auto mb-4" />
                <h1 className="text-4xl font-bold tracking-tight">Collaborative Study Rooms</h1>
                <p className="text-lg text-muted-foreground mt-2 max-w-2xl mx-auto">
                    Join or create study rooms to collaborate with peers in real-time.
                </p>
            </header>

            {user && (
                <div className="flex justify-center mb-8">
                    <Button onClick={() => setIsCreateOpen(true)}>
                        <PlusCircle className="mr-2 h-4 w-4" />
                        Create New Room
                    </Button>
                </div>
            )}

            {userLoading ? (
                <div className="flex justify-center"><Loader2 className="h-12 w-12 animate-spin" /></div>
            ) : !user ? (
                <Card className="max-w-lg mx-auto">
                    <CardHeader><CardTitle>Log In to Join or Create Rooms</CardTitle></CardHeader>
                    <CardContent><Button asChild className="w-full"><Link href="/login">Log In or Sign Up</Link></Button></CardContent>
                </Card>
            ) : (
                <div className='space-y-12'>
                    <div>
                        <h2 className="text-2xl font-bold mb-4">My Rooms</h2>
                        {roomsLoading && <div className="p-4 text-center"><Loader2 className="animate-spin" /></div>}
                        {myRooms.length > 0 ? (
                            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                                {myRooms.map(room => (
                                    <Card key={room.id} className="flex flex-col hover:shadow-lg transition-shadow">
                                        <CardHeader>
                                            <CardTitle className="flex items-start justify-between">
                                                <span>{room.name}</span>
                                                <Badge variant={room.isPublic ? "secondary" : "outline"} className="flex items-center gap-1.5">
                                                    {room.isPublic ? <Globe className="h-3 w-3" /> : <Lock className="h-3 w-3" />}
                                                    {room.isPublic ? "Public" : "Private"}
                                                </Badge>
                                            </CardTitle>
                                            <CardDescription>{room.subject}</CardDescription>
                                        </CardHeader>
                                        <CardContent className="flex-grow">
                                            <p className="text-sm text-muted-foreground mt-2">{room.members.length} members</p>
                                        </CardContent>
                                        <CardFooter className="flex gap-2">
                                            <Button asChild className="w-full">
                                                <Link href={`/study-rooms/${room.id}`}>Enter Room</Link>
                                            </Button>
                                            <Button variant="outline" onClick={() => handleOpenInvite(room)}>Invite</Button>
                                        </CardFooter>
                                    </Card>
                                ))}
                            </div>
                        ) : (
                            !roomsLoading && <p className="text-muted-foreground">You haven't joined or created any rooms yet.</p>
                        )}
                    </div>

                    <Separator />

                    <div>
                        <h2 className="text-2xl font-bold mb-4">Discover Public Rooms</h2>
                        {roomsLoading && <div className="p-4 text-center"><Loader2 className="animate-spin" /></div>}
                        {publicRooms.length > 0 ? (
                            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                                {publicRooms.map(room => (
                                    <Card key={room.id} className="flex flex-col hover:shadow-lg transition-shadow">
                                        <CardHeader>
                                            <CardTitle>{room.name}</CardTitle>
                                            <CardDescription>{room.subject}</CardDescription>
                                        </CardHeader>
                                        <CardContent className="flex-grow">
                                            <p className="text-sm text-muted-foreground mt-2">{room.members.length} members</p>
                                        </CardContent>
                                        <CardFooter>
                                            <Button onClick={() => handleJoinRoom(room)} className="w-full" variant="secondary">
                                                Join Room
                                            </Button>
                                        </CardFooter>
                                    </Card>
                                ))}
                            </div>
                        ) : (
                            !roomsLoading && <p className="text-muted-foreground">No other public rooms available to join.</p>
                        )}
                    </div>
                </div>
            )}
        </div>
    );
}