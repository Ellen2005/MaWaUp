'use client';

import { useState, useRef, useEffect, useMemo, useCallback, ChangeEvent } from 'react';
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
  Voicemail, Mic, MicOff, Video, VideoOff, PhoneOff, Send, Users, FilePenLine, Bot,
  MessageCircle, Star, Brain, Loader2, Zap, Hand, Pencil, Square, Type, Palette, Play, Pause, RefreshCw, FolderArchive, Upload, Download, Trash2
} from 'lucide-react';
import Link from 'next/link';
import { Badge } from '@/components/ui/badge';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { useUser, useFirestore, useDoc, useCollection } from '@/firebase';
import { doc, getDoc, collection, query, orderBy, addDoc, setDoc, serverTimestamp, Timestamp, updateDoc, deleteDoc } from 'firebase/firestore';
import { cn } from '@/lib/utils';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { WhiteboardTab } from './whiteboard-tab';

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
    text?: string;
    audioUrl?: string;
    messageType: 'text' | 'audio';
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

type StudyRoomFile = {
    id: string;
    name: string;
    type: string;
    size: number;
    createdAt: Timestamp;
    fileDataUrl: string;
    uploaderId: string;
    uploaderName: string;
}

type TimerMode = 'work' | 'shortBreak' | 'longBreak';
type StudyRoomFocus = {
    mode: TimerMode;
    isRunning: boolean;
    duration: number;
    endTime?: Timestamp;
}

const focusTimeSettings: Record<TimerMode, number> = {
    work: 25 * 60,
    shortBreak: 5 * 60,
    longBreak: 15 * 60,
};

const focusModeConfig: Record<TimerMode, { label: string; color: string; bg: string; icon: React.ReactNode; description: string }> = {
    work: { label: 'Focus', color: 'text-red-500', bg: 'bg-red-500/10 border-red-500/20', icon: <Brain className="h-5 w-5" />, description: 'Time to focus. Eliminate distractions.' },
    shortBreak: { label: 'Short Break', color: 'text-green-500', bg: 'bg-green-500/10 border-green-500/20', icon: <Play className="h-5 w-5" />, description: 'Take a short breather.' },
    longBreak: { label: 'Long Break', color: 'text-blue-500', bg: 'bg-blue-500/10 border-blue-500/20', icon: <Zap className="h-5 w-5" />, description: 'Great work! Take a longer rest.' },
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

function FocusZoneTab({ room, user }: { room: StudyRoom; user: any }) {
    const { roomId } = useParams() as { roomId: string };
    const firestore = useFirestore();
    const { toast } = useToast();
    const [timeLeft, setTimeLeft] = useState(focusTimeSettings.work);

    const focusRef = useMemo(() => {
        if (!firestore || !roomId) return null;
        return doc(firestore, 'studyRooms', roomId, 'focus', 'singleton');
    }, [firestore, roomId]);

    const { data: focusState, isLoading } = useDoc<StudyRoomFocus>(focusRef);
    
    const isAdmin = user?.uid === room.adminId;
    const config = focusModeConfig[focusState?.mode || 'work'];
    
    const totalTime = focusState?.duration || focusTimeSettings.work;
    const progress = focusState?.isRunning ? ((totalTime - timeLeft) / totalTime) * 100 : 0;
    const display = `${String(Math.floor(timeLeft / 60)).padStart(2, '0')}:${String(timeLeft % 60).padStart(2, '0')}`;

    const playAlarm = useCallback(() => {
        if (typeof window === 'undefined') return;
        const ctx = new AudioContext();
        const times = [0, 0.3, 0.6];
        times.forEach(t => {
            const osc = ctx.createOscillator();
            const gain = ctx.createGain();
            osc.connect(gain);
            gain.connect(ctx.destination);
            osc.frequency.value = 880;
            osc.type = 'sine';
            gain.gain.setValueAtTime(0.5, ctx.currentTime + t);
            gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + t + 0.25);
            osc.start(ctx.currentTime + t);
            osc.stop(ctx.currentTime + t + 0.25);
        });
    }, []);

    useEffect(() => {
        let timer: NodeJS.Timeout | undefined;
        if (focusState?.isRunning && focusState.endTime) {
            const updateTimer = () => {
                const now = Timestamp.now();
                const remaining = focusState.endTime!.toMillis() - now.toMillis();
                const remainingSeconds = Math.max(0, Math.floor(remaining / 1000));
                setTimeLeft(remainingSeconds);

                if (remainingSeconds <= 0) {
                    playAlarm();
                    if(isAdmin){
                        setDoc(focusRef!, { isRunning: false }, { merge: true });
                    }
                    clearInterval(timer);
                }
            };
            updateTimer(); // Initial call
            timer = setInterval(updateTimer, 1000);
        } else {
            setTimeLeft(focusState?.duration || focusTimeSettings[focusState?.mode || 'work']);
        }
        return () => clearInterval(timer);
    }, [focusState, isAdmin, focusRef, playAlarm]);

    const handleTimerAction = async (action: 'start' | 'pause' | 'reset') => {
        if (!isAdmin || !focusRef) return;
        const currentMode = focusState?.mode || 'work';
        const duration = focusTimeSettings[currentMode];
        
        switch (action) {
            case 'start':
                const endTime = Timestamp.fromMillis(Date.now() + duration * 1000);
                await setDoc(focusRef, { isRunning: true, endTime, mode: currentMode, duration }, { merge: true });
                break;
            case 'pause':
                await setDoc(focusRef, { isRunning: false }, { merge: true });
                break;
            case 'reset':
                await setDoc(focusRef, { isRunning: false, duration, mode: currentMode, endTime: null }, { merge: true });
                break;
        }
    };
    
    const handleModeChange = async (newMode: TimerMode) => {
        if (!isAdmin || !focusRef) return;
        const duration = focusTimeSettings[newMode];
        // Using setDoc with merge ensures the doc is created if it doesn't exist
        await setDoc(focusRef, { isRunning: false, duration, mode: newMode, endTime: null }, { merge: true });
    };

    if (isLoading) return <Card className="h-full flex items-center justify-center"><Loader2 className="animate-spin h-8 w-8"/></Card>;

    return (
        <Card className={cn("h-full border-2 transition-colors", config.bg)}>
            <CardHeader className="items-center pb-2">
                <div className="flex gap-2 justify-center">
                    {(Object.keys(focusModeConfig) as TimerMode[]).map(m => (
                        <Button key={m} variant={focusState?.mode === m ? 'default' : 'ghost'} size="sm" onClick={() => handleModeChange(m)} disabled={!isAdmin} className="flex items-center gap-1">
                            {focusModeConfig[m].icon} {focusModeConfig[m].label}
                        </Button>
                    ))}
                </div>
            </CardHeader>
            <CardContent className="h-full flex flex-col items-center justify-center gap-6 pt-4">
                <div className="relative flex items-center justify-center">
                    <svg width="280" height="280" className="-rotate-90">
                        <circle cx="140" cy="140" r="120" fill="none" stroke="currentColor" strokeWidth="8" className="text-muted/20" />
                        <circle cx="140" cy="140" r="120" fill="none" stroke="currentColor" strokeWidth="8" strokeLinecap="round" strokeDasharray={2 * Math.PI * 120} strokeDashoffset={(2 * Math.PI * 120) - (progress / 100) * (2 * Math.PI * 120)} className={cn("transition-all duration-1000", config.color)} />
                    </svg>
                    <div className="absolute flex flex-col items-center">
                        <span className="text-6xl font-mono font-bold tracking-tight">{display}</span>
                        <span className={cn("text-sm font-medium mt-1", config.color)}>{config.description}</span>
                    </div>
                </div>
                {isAdmin ? (
                    <div className="flex items-center gap-4">
                        <Button variant="outline" size="icon" onClick={() => handleTimerAction('reset')} className="h-12 w-12 rounded-full"><RefreshCw className="h-5 w-5" /></Button>
                        <Button size="lg" onClick={() => handleTimerAction(focusState?.isRunning ? 'pause' : 'start')} className={cn("h-14 w-14 rounded-full text-lg", focusState?.isRunning ? "bg-red-500 hover:bg-red-600" : "")}>
                            {focusState?.isRunning ? <Pause className="h-6 w-6" /> : <Play className="h-6 w-6" />}
                        </Button>
                         <div className="h-12 w-12"/>
                    </div>
                ) : <p className="text-muted-foreground text-sm h-14">Only the room admin can control the timer.</p>}
            </CardContent>
        </Card>
    );
}

function StudyRoomFilesTab({ room, user }: { room: StudyRoom; user: any }) {
    const { roomId } = useParams() as { roomId: string };
    const firestore = useFirestore();
    const { toast } = useToast();
    const [isUploading, setIsUploading] = useState(false);
    const fileInputRef = useRef<HTMLInputElement>(null);

    const filesQuery = useMemo(() => {
        if (!firestore || !roomId) return null;
        return query(collection(firestore, 'studyRooms', roomId, 'files'), orderBy('createdAt', 'desc'));
    }, [firestore, roomId]);

    const { data: files, isLoading } = useCollection<StudyRoomFile>(filesQuery);

    const handleFileChange = async (e: ChangeEvent<HTMLInputElement>) => {
        if (!user || !firestore || !roomId) return;

        const uploadedFile = e.target.files?.[0];
        if (!uploadedFile) return;

        setIsUploading(true);

        if (uploadedFile.size > 10 * 1024 * 1024) { // 10MB limit
            toast({ variant: "destructive", title: "File too large", description: "Please upload a file smaller than 10MB." });
            setIsUploading(false);
            return;
        }

        try {
            const fileDataUrl = await new Promise<string>((resolve, reject) => {
                const reader = new FileReader();
                reader.onload = (loadEvent) => resolve(loadEvent.target?.result as string);
                reader.onerror = (error) => reject(error);
                reader.readAsDataURL(uploadedFile);
            });

            const newFile = {
                name: uploadedFile.name,
                type: uploadedFile.type,
                size: uploadedFile.size,
                createdAt: serverTimestamp(),
                fileDataUrl: fileDataUrl,
                uploaderId: user.uid,
                uploaderName: user.displayName || 'Anonymous',
            };

            await addDoc(collection(firestore, 'studyRooms', roomId, 'files'), newFile);
            toast({ title: 'File uploaded!', description: `${uploadedFile.name} is now shared with the room.` });

        } catch (error: any) {
            toast({ variant: 'destructive', title: 'Upload failed', description: error.message });
        } finally {
            setIsUploading(false);
            if(fileInputRef.current) fileInputRef.current.value = '';
        }
    };
    
    const handleDownload = (file: StudyRoomFile) => {
        const link = document.createElement('a');
        link.href = file.fileDataUrl;
        link.download = file.name;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
    };

    return (
        <Card className="h-full">
            <CardHeader className="flex flex-row items-center justify-between">
                <CardTitle>Shared Files</CardTitle>
                <Button onClick={() => fileInputRef.current?.click()} disabled={isUploading}>
                    {isUploading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Upload className="mr-2 h-4 w-4" />}
                    Upload File
                </Button>
                <input type="file" ref={fileInputRef} onChange={handleFileChange} className="hidden" />
            </CardHeader>
            <CardContent>
                <Table>
                    <TableHeader>
                        <TableRow>
                            <TableHead>Name</TableHead>
                            <TableHead>Uploaded by</TableHead>
                            <TableHead>Size</TableHead>
                            <TableHead className="text-right">Action</TableHead>
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {isLoading ? (
                            <TableRow><TableCell colSpan={4} className="text-center"><Loader2 className="mx-auto h-6 w-6 animate-spin" /></TableCell></TableRow>
                        ) : files && files.length > 0 ? (
                            files.map(file => (
                                <TableRow key={file.id}>
                                    <TableCell className="font-medium">{file.name}</TableCell>
                                    <TableCell>{file.uploaderName}</TableCell>
                                    <TableCell>{(file.size / 1024 / 1024).toFixed(2)} MB</TableCell>
                                    <TableCell className="text-right">
                                        <Button variant="ghost" size="sm" onClick={() => handleDownload(file)}>
                                            <Download className="h-4 w-4" />
                                        </Button>
                                    </TableCell>
                                </TableRow>
                            ))
                        ) : (
                            <TableRow><TableCell colSpan={4} className="text-center h-24">No files have been shared yet.</TableCell></TableRow>
                        )}
                    </TableBody>
                </Table>
            </CardContent>
        </Card>
    );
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
    const [isRecording, setIsRecording] = useState(false);

    const videoRef = useRef<HTMLVideoElement>(null);
    const chatScrollAreaRef = useRef<HTMLDivElement>(null);
    const mediaRecorderRef = useRef<MediaRecorder | null>(null);
    const audioChunksRef = useRef<Blob[]>([]);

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
    
    const handleToggleRecording = async () => {
        if (isRecording) {
            mediaRecorderRef.current?.stop();
            setIsRecording(false);
        } else {
            if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
                toast({ variant: 'destructive', title: 'Audio recording not supported' });
                return;
            }
            try {
                const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
                const mediaRecorder = new MediaRecorder(stream);
                mediaRecorderRef.current = mediaRecorder;
                audioChunksRef.current = [];

                mediaRecorder.ondataavailable = (event) => {
                    audioChunksRef.current.push(event.data);
                };

                mediaRecorder.onstop = async () => {
                    const audioBlob = new Blob(audioChunksRef.current, { type: 'audio/webm' });
                    const reader = new FileReader();
                    reader.readAsDataURL(audioBlob);
                    reader.onloadend = async () => {
                        const base64data = reader.result as string;
                        if (!user || !firestore || !roomId) return;
                        
                        const messageData = {
                            authorId: user.uid,
                            authorName: user.displayName || 'Anonymous',
                            audioUrl: base64data,
                            messageType: 'audio' as const,
                            createdAt: serverTimestamp(),
                        };
                        await addDoc(collection(firestore, 'studyRooms', roomId, 'messages'), messageData);
                    };
                    stream.getTracks().forEach(track => track.stop());
                };

                mediaRecorder.start();
                setIsRecording(true);
            } catch (err) {
                toast({ variant: 'destructive', title: 'Microphone access denied', description: 'Please enable microphone permissions in your browser settings.' });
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

            const userMessage = {
                authorId: user.uid,
                authorName: user.displayName || 'Anonymous',
                text: messageText,
                messageType: 'text' as const,
                createdAt: serverTimestamp()
            };
            await addDoc(collection(firestore, 'studyRooms', roomId, 'messages'), userMessage);
            
            try {
                const result = await mawaChatbot({ history: [], message: question });
                const botMessage = {
                    authorId: 'mawa-bot',
                    authorName: 'MAWA Bot',
                    text: result.response,
                    messageType: 'text' as const,
                    createdAt: serverTimestamp()
                };
                await addDoc(collection(firestore, 'studyRooms', roomId, 'messages'), botMessage);
            } catch (error) {
                 const errorMessage = {
                    authorId: 'mawa-bot',
                    authorName: 'MAWA Bot',
                    text: "Sorry, I encountered an error and couldn't process your question.",
                    messageType: 'text' as const,
                    createdAt: serverTimestamp()
                };
                await addDoc(collection(firestore, 'studyRooms', roomId, 'messages'), errorMessage);
                toast({ variant: 'destructive', title: 'MAWA Bot Error', description: 'Could not get a response from the AI.' });
            }

        } else {
            const newMessage = {
                authorId: user.uid,
                authorName: user.displayName || 'Anonymous',
                text: messageText,
                messageType: 'text' as const,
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
                           <Button variant={isRecording ? 'destructive' : 'outline'} size="icon" onClick={handleToggleRecording}>
                                {isRecording ? <Square className="h-4 w-4 animate-pulse" /> : <Voicemail />}
                            </Button>
                        </TooltipTrigger><TooltipContent><p>{isRecording ? 'Stop Recording' : 'Send Voice Message'}</p></TooltipContent></Tooltip>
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
                             <TabsTrigger value="files">
                                <FolderArchive className="h-5 w-5 md:mr-2" />
                                <span className="hidden md:inline">Files</span>
                            </TabsTrigger>
                            <TabsTrigger value="whiteboard">
                                <FilePenLine className="h-5 w-5 md:mr-2" />
                                <span className="hidden md:inline">Whiteboard</span>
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
                         <TabsContent value="files" className="flex-1 mt-2">
                            <StudyRoomFilesTab room={room} user={user} />
                        </TabsContent>
                        <TabsContent value="whiteboard" className="flex-1 mt-2">
                            <WhiteboardTab roomId={roomId} />
                        </TabsContent>
                        <TabsContent value="aidebate" className="flex-1 mt-2"><AiDebateTab room={room} /></TabsContent>
                        <TabsContent value="focus" className="flex-1 mt-2">
                             <FocusZoneTab room={room} user={user} />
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
                                        const isAudioMessage = chat.messageType === 'audio';

                                        return (
                                        <div key={chat.id} className={`flex items-start gap-3 ${isCurrentUser && !isMawaBot ? 'justify-end' : 'flex-row'}`}>
                                            {isMawaBot && <Avatar className="h-8 w-8 border-2 border-primary"><AvatarFallback><Bot className="h-4 w-4" /></AvatarFallback></Avatar>}
                                            {!isMawaBot && !isCurrentUser && <Avatar className="h-8 w-8"><AvatarFallback>{chat.authorName?.charAt(0)}</AvatarFallback></Avatar>}
                                            
                                            <div className={`p-3 rounded-lg max-w-[85%] ${isCurrentUser ? 'bg-primary text-primary-foreground' : 'bg-muted'}`}>
                                                {!isMawaBot && !isCurrentUser && <p className="text-xs font-bold mb-1">{chat.authorName}</p>}
                                                {isAudioMessage ? (
                                                    <audio controls src={chat.audioUrl} className="w-full max-w-[250px] h-10" />
                                                ) : (
                                                    <p className="whitespace-pre-wrap">{chat.text}</p>
                                                )}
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

    