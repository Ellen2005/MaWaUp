'use client';

import { useState, useRef, useEffect, useMemo } from 'react';
import { useParams } from 'next/navigation';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Tooltip, TooltipProvider, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip';
import { mawaAssistantDebate, MawaAssistantDebateInput } from '@/ai/flows/mawa-assistant-debate';
import { mawaChatbot } from '@/ai/flows/mawa-chatbot';
import { useToast } from '@/hooks/use-toast';
import {
  Voicemail, Mic, MicOff, Video, VideoOff, PhoneOff, Send, Users, NotebookText, FilePenLine, Bot,
  MessageCircle, Star, Brain, Loader2, Zap, Hand, Pencil, Square, Type, Palette
} from 'lucide-react';
import Link from 'next/link';
import { Badge } from '@/components/ui/badge';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { useUser, useFirestore, useDoc, useCollection } from '@/firebase';
import { doc, getDoc, collection, query, orderBy, addDoc, setDoc, serverTimestamp, Timestamp, updateDoc, deleteDoc } from 'firebase/firestore';

type DebateMessage = {
    role: 'user' | 'model';
    content: string;
    authorName?: string;
};

type StudyRoomDebate = {
    topic: string;
    initialStance: string;
    messages: DebateMessage[];
}

type ChatMessage = {
    id: string;
    authorId: string;
    authorName: string;
    text: string;
    createdAt: Timestamp;
}

type Participant = {
    id: string;
    name: string;
    photoURL?: string;
};

type StudyRoom = {
    id: string;
    name: string;
    subject: string;
    isPublic: boolean;
    adminId: string;
    members: string[];
};

function AiDebateTab({ room }: { room: StudyRoom }) {
    const { roomId } = useParams() as { roomId: string };
    const { user } = useUser();
    const firestore = useFirestore();
    const { toast } = useToast();
    
    const [newTopic, setNewTopic] = useState('');
    const [currentMessage, setCurrentMessage] = useState('');
    const [isLoading, setIsLoading] = useState(false);

    const debateRef = useMemo(() => {
        if (!firestore || !roomId) return null;
        return doc(firestore, 'studyRooms', roomId, 'debate', 'singleton');
    }, [firestore, roomId]);

    const { data: debateState, isLoading: isDebateLoading } = useDoc<StudyRoomDebate>(debateRef);
    
    const scrollAreaRef = useRef<HTMLDivElement>(null);
    const isAdmin = user?.uid === room.adminId;

    useEffect(() => {
        if (scrollAreaRef.current) {
            scrollAreaRef.current.scrollTo({ top: scrollAreaRef.current.scrollHeight, behavior: 'smooth' });
        }
    }, [debateState?.messages]);

    const handleStartDebate = async () => {
        if (!newTopic.trim() || !user || !debateRef) {
            toast({ variant: 'destructive', title: 'A topic is required to start the debate.' });
            return;
        }
        setIsLoading(true);
        
        const firstMessage: DebateMessage = { role: 'model', content: `The debate has begun! The topic is: **${newTopic}**. What are your opening thoughts?` };
        
        try {
            const newDebateState: StudyRoomDebate = {
                topic: newTopic,
                initialStance: "N/A", // Not relevant for group debate
                messages: [firstMessage]
            };
            await setDoc(debateRef, newDebateState);
            setNewTopic('');
        } catch (error) {
            console.error('Error starting debate:', error);
            toast({ variant: 'destructive', title: 'An error occurred starting the debate.' });
        }
        setIsLoading(false);
    };

    const handleSendReply = async () => {
        if (!currentMessage.trim() || isLoading || !user || !debateState || !debateRef) return;
        
        const newUserMessage: DebateMessage = { role: 'user', content: currentMessage, authorName: user.displayName || 'Anonymous' };
        const updatedMessages = [...debateState.messages, newUserMessage];
        
        // Optimistically update the UI
        await updateDoc(debateRef, { messages: updatedMessages });
        
        setIsLoading(true);
        setCurrentMessage('');

        try {
            const mawaInput: MawaAssistantDebateInput = {
                topic: debateState.topic,
                debateContext: "Group Debate", // Context for the AI
                history: updatedMessages
            };
            const output = await mawaAssistantDebate(mawaInput);
            
            const finalMessages = [...updatedMessages, { role: 'model', content: output.response }];
            await updateDoc(debateRef, { messages: finalMessages });

        } catch (error) {
            console.error('Error replying in debate:', error);
            toast({ variant: 'destructive', title: 'An error occurred during the debate.' });
            // Optionally revert optimistic update on error
        }
        setIsLoading(false);
    };

    const handleEndDebate = async () => {
        if (!debateRef || !isAdmin) return;
        try {
            await deleteDoc(debateRef);
            toast({ title: 'Debate Ended', description: 'The debate has been cleared. You can now start a new one.' });
        } catch (error) {
            toast({ variant: 'destructive', title: 'Error ending debate.' });
        }
    };
    
    return (
         <Card className="h-full">
            <CardContent className="h-full flex flex-col p-6">
                {isDebateLoading ? <div className="m-auto"><Loader2 className="h-8 w-8 animate-spin" /></div> :
                 !debateState ? (
                    <div className="m-auto flex flex-col items-center text-center max-w-lg gap-4">
                        <Brain className="h-16 w-16 text-primary" />
                        <h3 className="text-2xl font-bold">AI Debate Arena</h3>
                        <p className="text-muted-foreground">Sharpen your arguments by debating against an AI. The room admin can set a topic to begin.</p>
                        {isAdmin ? (
                            <div className="w-full space-y-4 pt-4">
                                <Input placeholder="Set Debate Topic, e.g., 'Is Artificial Intelligence a threat?'" value={newTopic} onChange={e => setNewTopic(e.target.value)} />
                                <Button onClick={handleStartDebate} disabled={isLoading} className="w-full">
                                    {isLoading ? <Loader2 className="animate-spin" /> : 'Start Debate'}
                                </Button>
                            </div>
                        ) : (
                            <Alert className="mt-4">
                                <AlertTitle>Waiting for Admin</AlertTitle>
                                <AlertDescription>Only the room admin can start a new debate.</AlertDescription>
                            </Alert>
                        )}
                    </div>
                ) : (
                    <div className="flex flex-col h-full">
                        <div className="pb-4 border-b mb-4 flex justify-between items-center">
                            <div>
                                <CardTitle>{debateState.topic}</CardTitle>
                                <CardDescription>A collaborative debate with MAWA Bot.</CardDescription>
                            </div>
                             {isAdmin && (
                                <Button variant="destructive" size="sm" onClick={handleEndDebate}>End Debate</Button>
                            )}
                        </div>
                        <ScrollArea className="flex-1 pr-4" ref={scrollAreaRef}>
                            <div className="space-y-4">
                                {debateState.messages.map((message, index) => (
                                <div key={index} className={`flex items-start gap-3 ${message.role === 'user' ? 'justify-end' : 'flex-row'}`}>
                                    {message.role === 'model' && <Avatar className="h-8 w-8 border-2 border-primary"><AvatarFallback><Bot className="h-4 w-4" /></AvatarFallback></Avatar>}
                                    
                                    <div className={`p-3 rounded-lg max-w-[85%] ${message.role === 'user' ? 'bg-muted' : 'bg-primary text-primary-foreground'}`}>
                                        {message.role === 'user' && <p className="text-xs font-bold mb-1">{message.authorName}</p>}
                                        <p className="whitespace-pre-wrap">{message.content}</p>
                                    </div>
                                    
                                    {message.role === 'user' && <Avatar className="h-8 w-8"><AvatarFallback>{message.authorName?.charAt(0)}</AvatarFallback></Avatar>}
                                </div>
                                ))}
                                {isLoading && (
                                <div className="flex items-start gap-3">
                                    <Avatar className="h-8 w-8 border-2 border-primary"><AvatarFallback><Bot className="h-4 w-4" /></AvatarFallback></Avatar>
                                    <div className="p-3 rounded-lg bg-muted flex items-center">
                                      <Loader2 className="w-5 h-5 animate-spin" />
                                    </div>
                                </div>
                                )}
                            </div>
                        </ScrollArea>
                        <div className="mt-4 flex gap-2">
                            <Input placeholder="Your argument..." value={currentMessage} onChange={(e) => setCurrentMessage(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && handleSendReply()} disabled={isLoading} />
                            <Button onClick={handleSendReply} disabled={isLoading || !currentMessage.trim()}>Send</Button>
                        </div>
                    </div>
                )}
            </CardContent>
        </Card>
    )
}

export default function StudyRoomPage() {
    const params = useParams();
    const { user, isLoading: isUserLoading } = useUser();
    const firestore = useFirestore();
    const { toast } = useToast();
    const roomId = params.roomId as string;
    
    const [isMicOn, setIsMicOn] = useState(true);
    const [isVideoOn, setIsVideoOn] = useState(false);
    const [chatMessage, setChatMessage] = useState('');
    const [hasCameraPermission, setHasCameraPermission] = useState<boolean | null>(null);
    const [participants, setParticipants] = useState<Participant[]>([]);
    const [isSendingMessage, setIsSendingMessage] = useState(false);

    const videoRef = useRef<HTMLVideoElement>(null);
    const chatScrollAreaRef = useRef<HTMLDivElement>(null);

    const roomRef = useMemo(() => {
        if (!firestore || !roomId) return null;
        return doc(firestore, 'studyRooms', roomId);
    }, [firestore, roomId]);

    const { data: room, isLoading: isRoomLoading } = useDoc<StudyRoom>(roomRef as any);

    const messagesQuery = useMemo(() => {
        if (!firestore || !roomId || !user || !room || !room.members.includes(user.uid)) {
            return null;
        }
        return query(collection(firestore, 'studyRooms', roomId, 'messages'), orderBy('createdAt', 'asc'));
    }, [firestore, roomId, user, room]);

    const { data: messages, isLoading: isMessagesLoading } = useCollection<ChatMessage>(messagesQuery);

    useEffect(() => {
        if (room && firestore) {
            const fetchParticipants = async () => {
                const participantPromises = room.members.map(memberId => getDoc(doc(firestore, 'users', memberId)));
                const participantDocs = await Promise.all(participantPromises);
                const participantData = participantDocs
                    .filter(pDoc => pDoc.exists())
                    .map(pDoc => ({ id: pDoc.id, ...pDoc.data() } as Participant));
                setParticipants(participantData);
            };
            fetchParticipants();
        }
    }, [room, firestore]);

     useEffect(() => {
        if (chatScrollAreaRef.current) {
            chatScrollAreaRef.current.scrollTo({ top: chatScrollAreaRef.current.scrollHeight, behavior: 'smooth' });
        }
    }, [messages]);

    useEffect(() => {
        return () => {
            if (videoRef.current?.srcObject) {
                const stream = videoRef.current.srcObject as MediaStream;
                stream.getTracks().forEach(track => track.stop());
            }
        };
    }, []);

    const toggleVideo = async () => {
        if (isVideoOn) {
            setIsVideoOn(false);
            if (videoRef.current?.srcObject) {
                const stream = videoRef.current.srcObject as MediaStream;
                stream.getTracks().forEach(track => track.stop());
                videoRef.current.srcObject = null;
            }
        } else {
            try {
                const stream = await navigator.mediaDevices.getUserMedia({ video: true });
                setHasCameraPermission(true);
                setIsVideoOn(true);
                if (videoRef.current) {
                    videoRef.current.srcObject = stream;
                }
            } catch (error) {
                console.error('Error accessing camera:', error);
                setHasCameraPermission(false);
                toast({
                    variant: 'destructive',
                    title: 'Camera Access Denied',
                    description: "Please enable camera permissions in your browser's site settings.",
                });
            }
        }
    };
    
    const handleSendChatMessage = async () => {
        if (!chatMessage.trim() || !user || !firestore || !roomId) return;
        setIsSendingMessage(true);
        
        const messageText = chatMessage;
        setChatMessage('');

        // Handle @mawa mention
        if (messageText.toLowerCase().startsWith('@mawa')) {
            const question = messageText.replace(/@mawa/i, '').trim();

            // First, post the user's question to the chat so it appears instantly
            const userMessage = {
                authorId: user.uid,
                authorName: user.displayName || 'Anonymous',
                text: messageText,
                createdAt: serverTimestamp()
            };
            await addDoc(collection(firestore, 'studyRooms', roomId, 'messages'), userMessage);
            
            // Then, get the bot's response
            try {
                const result = await mawaChatbot({ history: [], message: question });
                const botMessage = {
                    authorId: 'mawa-bot',
                    authorName: 'MAWA Bot',
                    text: result.response,
                    createdAt: serverTimestamp()
                };
                await addDoc(collection(firestore, 'studyRooms', roomId, 'messages'), botMessage);
            } catch (error) {
                 const errorMessage = {
                    authorId: 'mawa-bot',
                    authorName: 'MAWA Bot',
                    text: "Sorry, I encountered an error and couldn't process your question.",
                    createdAt: serverTimestamp()
                };
                await addDoc(collection(firestore, 'studyRooms', roomId, 'messages'), errorMessage);
                toast({ variant: 'destructive', title: 'MAWA Bot Error', description: 'Could not get a response from the AI.' });
            }

        } else {
            // Standard chat message
            const newMessage = {
                authorId: user.uid,
                authorName: user.displayName || 'Anonymous',
                text: messageText,
                createdAt: serverTimestamp()
            };
            try {
                await addDoc(collection(firestore, 'studyRooms', roomId, 'messages'), newMessage);
            } catch (error: any) {
                toast({ variant: 'destructive', title: 'Error', description: 'Could not send message.' });
            }
        }

        setIsSendingMessage(false);
    };
    
    if (isUserLoading || isRoomLoading) {
        return <div className="flex h-full w-full items-center justify-center"><Loader2 className="h-10 w-10 animate-spin"/></div>
    }

    if (!user) {
        return (
            <div className="flex h-full w-full items-center justify-center">
                 <Card className="max-w-md text-center">
                     <CardHeader>
                        <CardTitle>Access Denied</CardTitle>
                     </CardHeader>
                    <CardContent>
                        <p>You must be logged in to enter a study room.</p>
                        <Button asChild className="mt-4"><Link href="/login">Log In</Link></Button>
                    </CardContent>
                </Card>
            </div>
        )
    }
    
    if (!room) {
        return (
             <div className="flex h-full w-full items-center justify-center">
                 <Card className="max-w-md text-center">
                     <CardHeader>
                        <CardTitle>Room Not Found</CardTitle>
                     </CardHeader>
                    <CardContent>
                        <p>This study room does not exist or has been deleted.</p>
                        <Button asChild className="mt-4"><Link href="/study-rooms">Back to Rooms</Link></Button>
                    </CardContent>
                </Card>
            </div>
        )
    }
    
    if (!room.isPublic && !room.members.includes(user.uid)) {
        return (
             <div className="flex h-full w-full items-center justify-center">
                 <Card className="max-w-md text-center">
                     <CardHeader>
                        <CardTitle>This is a Private Room</CardTitle>
                     </CardHeader>
                    <CardContent>
                        <p>You must be invited to join this study room.</p>
                        <Button asChild className="mt-4"><Link href="/study-rooms">Back to Rooms</Link></Button>
                    </CardContent>
                </Card>
            </div>
        )
    }

    return (
        <div className="h-full w-full flex flex-col gap-4">
            <header className="flex items-center justify-between">
                <div>
                    <h1 className="text-2xl font-bold">{room?.name || 'Study Room'}</h1>
                    <p className="text-muted-foreground">{room?.subject}</p>
                </div>
                 <TooltipProvider>
                    <div className="flex items-center gap-2 p-2 rounded-lg bg-muted">
                        <Tooltip><TooltipTrigger asChild>
                            <Button variant={isMicOn ? 'outline' : 'destructive'} size="icon" onClick={() => setIsMicOn(!isMicOn)}>
                                {isMicOn ? <Mic /> : <MicOff />}
                            </Button>
                        </TooltipTrigger><TooltipContent><p>Toggle Microphone</p></TooltipContent></Tooltip>
                        <Tooltip><TooltipTrigger asChild>
                             <Button variant={isVideoOn ? 'outline' : 'destructive'} size="icon" onClick={toggleVideo}>
                                {isVideoOn ? <Video /> : <VideoOff />}
                            </Button>
                        </TooltipTrigger><TooltipContent><p>Toggle Camera</p></TooltipContent></Tooltip>
                        <Tooltip><TooltipTrigger asChild>
                            <Button variant="outline" size="icon" onClick={() => toast({ title: "Voice messaging coming soon!" })}><Voicemail /></Button>
                        </TooltipTrigger><TooltipContent><p>Send Voice Message</p></TooltipContent></Tooltip>
                        <Tooltip><TooltipTrigger asChild>
                            <Link href="/study-rooms">
                                <Button variant="destructive" size="icon"><PhoneOff /></Button>
                            </Link>
                        </TooltipTrigger><TooltipContent><p>Leave Room</p></TooltipContent></Tooltip>
                    </div>
                </TooltipProvider>
            </header>
            
            <div className="flex-1 grid grid-cols-1 lg:grid-cols-4 gap-4 overflow-hidden">
                <div className="lg:col-span-3 h-full flex flex-col">
                    <Tabs defaultValue="session" className="w-full flex-1 flex flex-col">
                        <TabsList className="grid w-full grid-cols-5">
                            <TabsTrigger value="session">
                                <Video className="h-5 w-5 md:mr-2" />
                                <span className="hidden md:inline">Session</span>
                            </TabsTrigger>
                            <TabsTrigger value="whiteboard">
                                <FilePenLine className="h-5 w-5 md:mr-2" />
                                <span className="hidden md:inline">Whiteboard</span>
                            </TabsTrigger>
                            <TabsTrigger value="notes">
                                <NotebookText className="h-5 w-5 md:mr-2" />
                                <span className="hidden md:inline">Notes</span>
                            </TabsTrigger>
                            <TabsTrigger value="aidebate">
                                <Brain className="h-5 w-5 md:mr-2" />
                                <span className="hidden md:inline">AI Debate</span>
                            </TabsTrigger>
                             <TabsTrigger value="focus">
                                <Zap className="h-5 w-5 md:mr-2" />
                                <span className="hidden md:inline">Focus</span>
                             </TabsTrigger>
                        </TabsList>
                        <TabsContent value="session" className="flex-1 mt-2">
                             <Card className="h-full w-full">
                                <CardContent className="p-2 h-full">
                                    <div className="grid grid-cols-2 grid-rows-2 gap-2 h-full">
                                        <div className="col-span-2 row-span-2 rounded-lg bg-muted flex items-center justify-center relative overflow-hidden">
                                            <video ref={videoRef} className="w-full h-full object-cover" autoPlay muted playsInline />
                                            {!isVideoOn && <div className="absolute flex flex-col items-center text-muted-foreground"><VideoOff className="h-16 w-16" /><p className="mt-2">Your camera is off</p></div>}
                                            {hasCameraPermission === false && (
                                                <Alert variant="destructive" className="absolute bottom-4 left-4 max-w-sm">
                                                    <AlertTitle>Camera Access Denied</AlertTitle>
                                                    <AlertDescription>Please enable camera permissions in your browser's site settings to use this feature.</AlertDescription>
                                                </Alert>
                                            )}
                                        </div>
                                    </div>
                                </CardContent>
                             </Card>
                        </TabsContent>
                        <TabsContent value="whiteboard" className="flex-1 mt-2">
                             <Card className="h-full border-dashed flex flex-col">
                                <CardHeader className="flex-row items-center justify-between border-b p-3">
                                    <CardTitle className="text-lg">Collaborative Whiteboard</CardTitle>
                                    <div className="flex items-center gap-1 rounded-md border p-1">
                                        <Button variant="ghost" size="icon" className="h-8 w-8"><Hand className="h-4 w-4"/></Button>
                                        <Button variant="secondary" size="icon" className="h-8 w-8"><Pencil className="h-4 w-4"/></Button>
                                        <Button variant="ghost" size="icon" className="h-8 w-8"><Type className="h-4 w-4"/></Button>
                                        <Button variant="ghost" size="icon" className="h-8 w-8"><Square className="h-4 w-4"/></Button>
                                        <Button variant="ghost" size="icon" className="h-8 w-8"><Palette className="h-4 w-4"/></Button>
                                    </div>
                                </CardHeader>
                                <CardContent className="h-full flex flex-col items-center justify-center text-center p-6 bg-slate-50 dark:bg-slate-900/40">
                                    <p className="text-muted-foreground">Whiteboard is in view-only mode.</p>
                                    <Button variant="outline" className="mt-4" disabled>Real-time collaboration coming soon</Button>
                                </CardContent>
                            </Card>
                        </TabsContent>
                        <TabsContent value="notes" className="flex-1 mt-2">
                             <Card className="h-full border-dashed flex flex-col">
                                <CardHeader className="border-b p-3">
                                     <CardTitle className="text-lg">Shared Notes Editor</CardTitle>
                                </CardHeader>
                                <CardContent className="h-full flex flex-col items-center justify-center text-center p-6">
                                     <NotebookText className="h-12 w-12 text-muted-foreground mb-4" />
                                    <h3 className="text-xl font-semibold">Real-time Note Taking</h3>
                                    <p className="text-muted-foreground mt-2 max-w-sm">Collaborate on notes with your group. Changes will appear in real-time for everyone.</p>
                                    <Button variant="outline" className="mt-4" disabled>Coming Soon</Button>
                                </CardContent>
                            </Card>
                        </TabsContent>
                        <TabsContent value="aidebate" className="flex-1 mt-2"><AiDebateTab room={room} /></TabsContent>
                        <TabsContent value="focus" className="flex-1 mt-2">
                             <Card className="h-full border-dashed">
                                <CardContent className="h-full flex flex-col items-center justify-center text-center p-6">
                                    <Zap className="h-12 w-12 text-muted-foreground mb-4" />
                                    <h3 className="text-xl font-semibold">Group Focus Mode</h3>
                                    <p className="text-muted-foreground mt-2 max-w-sm">A shared Pomodoro timer to keep everyone in sync and on task. Only the admin can start/stop the timer.</p>
                                    <div className="font-mono text-6xl font-bold my-4 p-6 bg-muted rounded-lg">
                                        25:00
                                    </div>
                                    <Button variant="outline" className="mt-4" disabled>Coming Soon</Button>
                                </CardContent>
                            </Card>
                        </TabsContent>
                    </Tabs>
                </div>

                <div className="h-full flex flex-col gap-4 overflow-y-auto">
                     <Card>
                        <CardHeader>
                            <CardTitle className="flex items-center gap-2 text-lg"><Users /> Participants ({participants.length})</CardTitle>
                        </CardHeader>
                        <CardContent>
                            <ScrollArea className="h-32">
                                <div className="space-y-3">
                                {participants.map(p => (
                                    <div key={p.id} className="flex items-center justify-between">
                                        <div className="flex items-center gap-3">
                                            <Avatar className={`h-8 w-8`}>
                                                <AvatarImage src={p.photoURL} />
                                                <AvatarFallback>{p.name?.charAt(0)}</AvatarFallback>
                                            </Avatar>
                                            <p className="font-medium text-sm">{p.name}</p>
                                        </div>
                                        <div className='flex items-center gap-2'>
                                            {room?.adminId === p.id && <Badge variant="secondary"><Star className="h-3 w-3 mr-1" />Admin</Badge>}
                                            {p.id === user.uid ? (isMicOn ? <Mic className="h-4 w-4 text-green-500" /> : <MicOff className="h-4 w-4 text-muted-foreground" />) : <Mic className="h-4 w-4 text-green-500" />}
                                        </div>
                                    </div>
                                ))}
                                </div>
                            </ScrollArea>
                        </CardContent>
                    </Card>
                    <Card className="flex-1 flex flex-col">
                        <CardHeader><CardTitle className="text-lg flex items-center gap-2"><MessageCircle /> Chat</CardTitle></CardHeader>
                        <CardContent className="flex-1 overflow-hidden p-0">
                             <ScrollArea className="h-full p-6" ref={chatScrollAreaRef}>
                                <div className="space-y-4">
                                    {isMessagesLoading ? <div className="flex justify-center"><Loader2 className="mx-auto animate-spin"/></div> :
                                     messages && messages.map((chat) => {
                                        const isMawaBot = chat.authorId === 'mawa-bot';
                                        const isCurrentUser = chat.authorId === user.uid;
                                        return (
                                        <div key={chat.id} className={`flex items-start gap-3 ${isCurrentUser && !isMawaBot ? 'justify-end' : 'flex-row'}`}>
                                            {isMawaBot && <Avatar className="h-8 w-8 border-2 border-primary"><AvatarFallback><Bot className="h-4 w-4" /></AvatarFallback></Avatar>}
                                            {!isMawaBot && !isCurrentUser && <Avatar className="h-8 w-8"><AvatarFallback>{chat.authorName?.charAt(0)}</AvatarFallback></Avatar>}
                                            
                                            <div className={`p-3 rounded-lg max-w-[85%] ${isCurrentUser ? 'bg-primary text-primary-foreground' : 'bg-muted'}`}>
                                                {!isMawaBot && !isCurrentUser && <p className="text-xs font-bold mb-1">{chat.authorName}</p>}
                                                <p className="whitespace-pre-wrap">{chat.text}</p>
                                            </div>
                                            
                                            {!isMawaBot && isCurrentUser && <Avatar className="h-8 w-8"><AvatarFallback>{chat.authorName?.charAt(0)}</AvatarFallback></Avatar>}
                                        </div>
                                        )
                                     })}
                                    {messages?.length === 0 && !isMessagesLoading && <p className="text-center text-sm text-muted-foreground">Be the first to say something! You can ask MAWA a question by typing `@mawa your question`.</p>}
                                </div>
                            </ScrollArea>
                        </CardContent>
                        <div className="p-4 border-t">
                            <form onSubmit={(e) => { e.preventDefault(); handleSendChatMessage(); }} className="relative">
                                <Input placeholder="Type a message or @mawa..." value={chatMessage} onChange={e => setChatMessage(e.target.value)} className="pr-10" disabled={isSendingMessage} />
                                <Button type="submit" size="icon" variant="ghost" className="absolute right-1 top-1/2 -translate-y-1/2 h-8 w-8" disabled={isSendingMessage || !chatMessage.trim()}>
                                    {isSendingMessage ? <Loader2 className="h-4 w-4 animate-spin"/> : <Send className="h-4 w-4" />}
                                </Button>
                            </form>
                        </div>
                    </Card>
                </div>
            </div>
        </div>
    );
}
