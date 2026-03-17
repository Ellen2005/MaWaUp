
'use client';

import { useState, useMemo } from 'react';
import { useUser, useFirestore, useCollection } from '@/firebase';
import { collection, query, orderBy, doc, updateDoc, arrayUnion, addDoc, serverTimestamp } from 'firebase/firestore';
import { Card, CardHeader, CardTitle, CardContent, CardDescription, CardFooter } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Loader2, Mail, Inbox, Check, X, Users } from 'lucide-react';
import Link from 'next/link';
import { ScrollArea } from '@/components/ui/scroll-area';
import { formatDistanceToNow } from 'date-fns';
import { cn } from '@/lib/utils';
import { useToast } from '@/hooks/use-toast';
import { Timestamp } from 'firebase/firestore';

type InboxMessage = {
    id: string;
    senderId?: string;
    senderName: string;
    subject: string;
    body: string;
    timestamp: Timestamp;
    isRead: boolean;
    type: 'message' | 'invitation';
    invitationDetails?: {
        roomId: string;
        roomName: string;
        status: 'pending' | 'accepted' | 'rejected';
    };
}

export default function InboxPage() {
    const { user, isLoading: userLoading } = useUser();
    const firestore = useFirestore();
    const [selectedMessage, setSelectedMessage] = useState<InboxMessage | null>(null);
    const { toast } = useToast();

    const inboxQuery = useMemo(() => {
        if (!user || !firestore) return null;
        return query(collection(firestore, 'users', user.uid, 'inbox'), orderBy('timestamp', 'desc'));
    }, [user, firestore]);

    const { data: messages, isLoading: messagesLoading } = useCollection<InboxMessage>(inboxQuery);
    
    const handleSelectMessage = async (message: InboxMessage) => {
        setSelectedMessage(message);
        if (!message.isRead && firestore && user) {
            const messageRef = doc(firestore, 'users', user.uid, 'inbox', message.id);
            await updateDoc(messageRef, { isRead: true });
        }
    };
    
    const handleInvitationResponse = async (message: InboxMessage, accepted: boolean) => {
        if (!user || !firestore || !message.invitationDetails) return;
        
        const status = accepted ? 'accepted' : 'rejected';

        const messageRef = doc(firestore, 'users', user.uid, 'inbox', message.id);
        const roomRef = doc(firestore, 'studyRooms', message.invitationDetails.roomId);

        try {
            await updateDoc(messageRef, { 'invitationDetails.status': status });
            if (accepted) {
                await updateDoc(roomRef, { members: arrayUnion(user.uid) });
                toast({ title: 'Invitation Accepted!', description: `You have joined the room: ${message.invitationDetails.roomName}` });
            } else {
                toast({ title: 'Invitation Rejected' });
            }

            // Send a notification back to the original sender
            if (message.senderId) {
                const senderInboxRef = collection(firestore, 'users', message.senderId, 'inbox');
                const notification = {
                    senderName: 'MaWaUp System',
                    subject: `Invitation ${status}`,
                    snippet: `${user.displayName} has ${status} your invitation to join "${message.invitationDetails.roomName}".`,
                    body: `Your invitation to ${user.displayName} to join the study room "${message.invitationDetails.roomName}" has been ${status}.`,
                    timestamp: serverTimestamp(),
                    isRead: false,
                    type: 'message' as const,
                    tag: 'response',
                };
                await addDoc(senderInboxRef, notification);
            }
            
            // Update local state to reflect change
            setSelectedMessage(prev => prev ? { ...prev, invitationDetails: { ...prev.invitationDetails!, status: status }} : null);
        } catch (error: any) {
            toast({ variant: 'destructive', title: 'Error responding to invitation', description: error.message });
        }
    };

    const isLoading = userLoading || messagesLoading;

    if (isLoading) {
        return <div className="flex h-full items-center justify-center"><Loader2 className="h-8 w-8 animate-spin" /></div>;
    }

    if (!user) {
        return (
            <div className="flex flex-col items-center justify-center h-[calc(100vh-8rem)]">
                <Card className="max-w-lg mx-auto">
                    <CardHeader><CardTitle>Log in to view your Inbox</CardTitle></CardHeader>
                    <CardContent><Button asChild className="w-full"><Link href="/login">Log In or Sign Up</Link></Button></CardContent>
                </Card>
            </div>
        );
    }
    
    return (
        <div className="h-[calc(100vh-6rem)] flex flex-col">
             <header className="flex items-center justify-between p-4 border-b">
                <h1 className="text-2xl font-bold flex items-center gap-2"><Mail /> Inbox</h1>
             </header>
             <div className="flex flex-1 overflow-hidden">
                <ScrollArea className="w-1/3 border-r bg-muted/30">
                    <div className="p-2">
                        {messages && messages.length > 0 ? (
                            <nav className="space-y-1">
                                {messages.map(msg => (
                                    <button
                                        key={msg.id}
                                        onClick={() => handleSelectMessage(msg)}
                                        className={cn(
                                            "w-full text-left p-3 rounded-lg flex flex-col gap-1 transition-colors",
                                            selectedMessage?.id === msg.id ? 'bg-background shadow-sm' : 'hover:bg-background/50',
                                            !msg.isRead && "font-bold"
                                        )}
                                    >
                                        <div className="flex justify-between items-center text-sm">
                                            <p className="truncate">{msg.senderName}</p>
                                            <p className="text-xs text-muted-foreground whitespace-nowrap">
                                                {msg.timestamp && formatDistanceToNow(msg.timestamp.toDate(), { addSuffix: true })}
                                            </p>
                                        </div>
                                        <p className={cn("text-sm truncate", !msg.isRead && "text-primary")}>{msg.subject}</p>
                                    </button>
                                ))}
                            </nav>
                        ) : (
                            <p className="text-muted-foreground text-center p-8">Your inbox is empty.</p>
                        )}
                    </div>
                </ScrollArea>
                 <main className="flex-1 flex flex-col">
                    {selectedMessage ? (
                        <>
                            <div className="p-4 border-b">
                                <h2 className="text-xl font-bold">{selectedMessage.subject}</h2>
                                <p className="text-sm text-muted-foreground">From: {selectedMessage.senderName}</p>
                                <p className="text-xs text-muted-foreground">{selectedMessage.timestamp?.toDate().toLocaleString()}</p>
                            </div>
                            <ScrollArea className="flex-1 p-6">
                                <p className="whitespace-pre-wrap">{selectedMessage.body}</p>
                            </ScrollArea>
                            {selectedMessage.type === 'invitation' && selectedMessage.invitationDetails && (
                                <CardFooter className='bg-background border-t'>
                                    {selectedMessage.invitationDetails.status === 'pending' ? (
                                        <div className='flex items-center gap-4'>
                                            <p className='text-sm font-medium'>Respond to invitation to join "{selectedMessage.invitationDetails.roomName}":</p>
                                            <Button onClick={() => handleInvitationResponse(selectedMessage, true)}><Check className="mr-2 h-4 w-4"/>Accept</Button>
                                            <Button variant="destructive" onClick={() => handleInvitationResponse(selectedMessage, false)}><X className="mr-2 h-4 w-4"/>Decline</Button>
                                        </div>
                                    ) : (
                                        <p className='text-sm text-muted-foreground'>You have {selectedMessage.invitationDetails.status} this invitation.</p>
                                    )}
                                </CardFooter>
                            )}
                        </>
                    ) : (
                        <div className="flex-1 flex flex-col items-center justify-center text-center p-4">
                            <div className="mx-auto bg-primary/10 p-4 rounded-full w-fit">
                                <Inbox className="h-10 w-10 text-primary" />
                            </div>
                            <h2 className="text-2xl font-bold mt-4">Select a message</h2>
                            <p className="text-muted-foreground">Choose a message from the list to read it.</p>
                        </div>
                    )}
                 </main>
             </div>
        </div>
    );
}

