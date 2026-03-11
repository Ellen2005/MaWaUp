'use client';
import { useState, useMemo } from 'react';
import { Card, CardHeader, CardTitle, CardContent, CardDescription, CardFooter } from "@/components/ui/card";
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Archive, File, Inbox, Search, Send, Trash2, Edit, Loader2 } from "lucide-react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from '@/components/ui/dialog';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { useToast } from '@/hooks/use-toast';
import { useUser, useFirestore, useCollection } from '@/firebase';
import { collection, query, orderBy, Timestamp, doc, updateDoc, arrayUnion } from 'firebase/firestore';
import Link from 'next/link';

type InvitationDetails = {
    roomId: string;
    roomName: string;
    status: 'pending' | 'accepted' | 'rejected';
}

type InboxMessage = {
    id: string;
    senderName: string;
    subject: string;
    snippet: string;
    body: string;
    timestamp: Timestamp;
    isRead: boolean;
    tag: string;
    type: 'message' | 'invitation';
    invitationDetails?: InvitationDetails;
}

const tagColors: { [key: string]: string } = {
    important: 'bg-red-500',
    study: 'bg-blue-500',
    community: 'bg-green-500',
    announcement: 'bg-yellow-500',
    invitation: 'bg-purple-500'
};

function ComposeMailDialog({ isOpen, onOpenChange }: { isOpen: boolean, onOpenChange: (open: boolean) => void }) {
    const { toast } = useToast();
    const handleSend = () => {
        toast({ title: 'Feature Coming Soon!', description: 'Direct user-to-user messaging will be enabled in a future update.' });
        onOpenChange(false);
    };

    return (
        <Dialog open={isOpen} onOpenChange={onOpenChange}>
            <DialogContent className="sm:max-w-[625px]">
                <DialogHeader>
                    <DialogTitle>Compose New Message</DialogTitle>
                    <DialogDescription>Draft and send an email to your peers or instructors.</DialogDescription>
                </DialogHeader>
                <div className="grid gap-4 py-4">
                    <div className="grid gap-2">
                        <Label htmlFor="to">To</Label>
                        <Input id="to" placeholder="recipient@example.com" />
                    </div>
                    <div className="grid gap-2">
                        <Label htmlFor="subject">Subject</Label>
                        <Input id="subject" placeholder="Message subject" />
                    </div>
                    <div className="grid gap-2">
                        <Label htmlFor="message-body">Message</Label>
                        <Textarea id="message-body" placeholder="Type your message here." rows={8} />
                    </div>
                </div>
                <DialogFooter>
                    <Button variant="outline" onClick={() => onOpenChange(false)}>Cancel</Button>
                    <Button onClick={handleSend}><Send className="mr-2 h-4 w-4" />Send Message</Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
}

export default function InboxPage() {
    const { user, isLoading: userLoading } = useUser();
    const firestore = useFirestore();
    const { toast } = useToast();
    
    const [selectedMessage, setSelectedMessage] = useState<InboxMessage | null>(null);
    const [isComposeOpen, setIsComposeOpen] = useState(false);
    const [isUpdatingInvite, setIsUpdatingInvite] = useState(false);

    const inboxQuery = useMemo(() => {
        if (!user || !firestore) return null;
        return query(collection(firestore, 'users', user.uid, 'inbox'), orderBy('timestamp', 'desc'));
    }, [user, firestore]);

    const { data: messages, isLoading: messagesLoading } = useCollection<InboxMessage>(inboxQuery);
    
    const handleSetSelected = async (msg: InboxMessage) => {
        setSelectedMessage(msg);
        if (!msg.isRead && user && firestore) {
            const msgRef = doc(firestore, 'users', user.uid, 'inbox', msg.id);
            await updateDoc(msgRef, { isRead: true });
        }
    }
    
    const handleInviteResponse = async (accept: boolean) => {
        if (!user || !firestore || !selectedMessage || !selectedMessage.invitationDetails) return;
        
        setIsUpdatingInvite(true);
        const { roomId, status } = selectedMessage.invitationDetails;
        if (status !== 'pending') {
            toast({ title: 'Already Responded', description: 'You have already responded to this invitation.' });
            setIsUpdatingInvite(false);
            return;
        }

        const newStatus = accept ? 'accepted' : 'rejected';

        try {
            // Update the message in the user's inbox
            const messageRef = doc(firestore, 'users', user.uid, 'inbox', selectedMessage.id);
            await updateDoc(messageRef, { 'invitationDetails.status': newStatus });

            if (accept) {
                // Add user to the study room's members list
                const roomRef = doc(firestore, 'studyRooms', roomId);
                await updateDoc(roomRef, {
                    members: arrayUnion(user.uid)
                });
            }
            
            toast({ title: `Invitation ${newStatus}`, description: `You have ${newStatus} the invitation.`});

            // To-do: notify the sender. This requires a backend function.

        } catch (error: any) {
            toast({ variant: 'destructive', title: 'Error', description: error.message });
        }
        setIsUpdatingInvite(false);
    };

    if (userLoading) {
        return <div className="flex h-full items-center justify-center"><Loader2 className="h-8 w-8 animate-spin" /></div>
    }

    if (!user) {
        return (
             <div className="flex flex-col items-center justify-center h-[calc(100vh-8rem)]">
                 <Card className="max-w-lg mx-auto">
                    <CardHeader>
                        <CardTitle>Log in to view your Inbox</CardTitle>
                        <CardDescription>Your messages and invitations will appear here.</CardDescription>
                    </CardHeader>
                    <CardContent>
                        <Button asChild className="w-full">
                            <Link href="/login">Log In or Sign Up</Link>
                        </Button>
                    </CardContent>
                </Card>
            </div>
        )
    }


    return (
        <div className="h-[calc(100vh-6rem)] flex flex-col">
            <ComposeMailDialog isOpen={isComposeOpen} onOpenChange={setIsComposeOpen} />
            <header className="flex items-center justify-between p-4 border-b">
                <h1 className="text-2xl font-bold flex items-center gap-2"><Inbox className="h-6 w-6"/> Inbox</h1>
                <div className='flex items-center gap-2'>
                    <div className="relative w-full max-w-xs">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                        <Input placeholder="Search messages..." className="pl-10" />
                    </div>
                    <Button onClick={() => setIsComposeOpen(true)}><Edit className="mr-2 h-4 w-4" /> Compose</Button>
                </div>
            </header>
            <div className="flex flex-1 overflow-hidden">
                <ScrollArea className="w-1/3 border-r">
                    <nav className="p-2 space-y-1">
                        {messagesLoading && <div className="p-4 text-center"><Loader2 className="animate-spin"/></div>}
                        {messages && messages.map(msg => (
                            <button 
                                key={msg.id} 
                                onClick={() => handleSetSelected(msg)}
                                className={`w-full text-left p-3 rounded-lg flex flex-col gap-1 transition-colors ${selectedMessage?.id === msg.id ? 'bg-muted' : 'hover:bg-muted/50'}`}
                            >
                                <div className="flex justify-between items-center">
                                    <p className={`font-semibold text-sm ${!msg.isRead ? 'text-foreground' : 'text-muted-foreground'}`}>{msg.senderName}</p>
                                    <p className="text-xs text-muted-foreground">{msg.timestamp?.toDate().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</p>
                                </div>
                                <p className="text-sm truncate font-medium">{msg.subject}</p>
                                <p className="text-xs text-muted-foreground truncate">{msg.snippet}</p>
                                {msg.tag && (
                                    <div className="flex justify-end mt-1">
                                        <Badge variant="outline" className={`capitalize border-0 text-xs ${tagColors[msg.tag]?.replace('bg-', 'text-').replace('-500', '-700 dark:text-')}${tagColors[msg.tag]?.replace('bg', 'bg-opacity-20')} `}>{msg.tag}</Badge>
                                    </div>
                                )}
                            </button>
                        ))}
                         {messages && messages.length === 0 && !messagesLoading && (
                            <p className="text-muted-foreground text-center p-8">Your inbox is empty.</p>
                        )}
                    </nav>
                </ScrollArea>
                <main className="flex-1 flex flex-col">
                    {selectedMessage ? (
                        <>
                            <div className="p-4 border-b flex justify-between items-center">
                                <div className="flex items-center gap-4">
                                    <Avatar>
                                        <AvatarFallback>{selectedMessage.senderName.charAt(0)}</AvatarFallback>
                                    </Avatar>
                                    <div>
                                        <h2 className="font-semibold">{selectedMessage.senderName}</h2>
                                        <p className="text-sm text-muted-foreground">To: me@mawaup.com</p>
                                    </div>
                                </div>
                                <div className="flex items-center gap-2">
                                    <Button variant="ghost" size="icon"><Archive className="h-5 w-5"/></Button>
                                    <Button variant="ghost" size="icon"><Trash2 className="h-5 w-5"/></Button>
                                </div>
                            </div>
                            <ScrollArea className="flex-1 p-6">
                                <h3 className="text-xl font-bold mb-4">{selectedMessage.subject}</h3>
                                <p className="whitespace-pre-wrap text-muted-foreground">
                                    {selectedMessage.body}
                                </p>
                                {selectedMessage.type === 'invitation' && selectedMessage.invitationDetails && (
                                    <Card className="mt-6">
                                        <CardHeader>
                                            <CardTitle>Invitation to: {selectedMessage.invitationDetails.roomName}</CardTitle>
                                            <CardDescription>You have been invited to join a study room.</CardDescription>
                                        </CardHeader>
                                        <CardFooter className="flex gap-4">
                                            {selectedMessage.invitationDetails.status === 'pending' ? (
                                                <>
                                                    <Button onClick={() => handleInviteResponse(true)} disabled={isUpdatingInvite}>
                                                        {isUpdatingInvite && <Loader2 className="mr-2 h-4 w-4 animate-spin"/>} Accept
                                                    </Button>
                                                    <Button variant="destructive" onClick={() => handleInviteResponse(false)} disabled={isUpdatingInvite}>
                                                        {isUpdatingInvite && <Loader2 className="mr-2 h-4 w-4 animate-spin"/>} Reject
                                                    </Button>
                                                </>
                                            ) : (
                                                <Badge variant="secondary" className="capitalize text-lg">
                                                    {selectedMessage.invitationDetails.status}
                                                </Badge>
                                            )}
                                        </CardFooter>
                                    </Card>
                                )}
                            </ScrollArea>
                             <CardFooter className="p-4 border-t">
                                <div className="relative w-full">
                                    <Input placeholder={`Reply to ${selectedMessage.senderName}...`} className="pr-12" />
                                    <Button size="icon" className="absolute right-2 top-1/2 -translate-y-1/2 h-8 w-8">
                                        <Send className="h-4 w-4" />
                                    </Button>
                                </div>
                            </CardFooter>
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
