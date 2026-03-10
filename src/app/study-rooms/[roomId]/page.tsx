'use client';

import { useState, useRef, useEffect } from 'react';
import { useParams } from 'next/navigation';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';
import { mawaAssistantDebate, MawaAssistantDebateInput } from '@/ai/flows/mawa-assistant-debate';
import { useToast } from '@/hooks/use-toast';
import {
  ScreenShare, Mic, MicOff, Video, VideoOff, PhoneOff, Send, Users, NotebookText, FilePenLine, Bot,
  MessageCircle, Star, Map, ListTodo, Brain, Loader2
} from 'lucide-react';
import Link from 'next/link';
import { Badge } from '@/components/ui/badge';
import { Label } from '@/components/ui/label';

type Message = {
    role: 'user' | 'model';
    content: string;
};

const mockParticipants = [
    { name: 'Alice', avatar: 'https://picsum.photos/seed/10/40/40', isMicOn: true, isAdmin: true },
    { name: 'Bob', avatar: 'https://picsum.photos/seed/11/40/40', isMicOn: false },
    { name: 'Charlie', avatar: 'https://picsum.photos/seed/12/40/40', isMicOn: true },
    { name: 'You', avatar: 'https://picsum.photos/seed/13/40/40', isMicOn: true },
];

const mockChat = [
    { sender: 'Alice', message: 'Hey everyone! Ready to start?' },
    { sender: 'You', message: 'Yep, ready when you are.' },
    { sender: 'Bob', message: 'Let\'s do it. I\'m a bit stuck on chapter 3.' },
    { sender: 'Alice', message: 'No problem, we can start there. I\'ll pull up the whiteboard.' },
];

function FeaturePlaceholder({ title, description, icon: Icon, children }: { title: string, description: string, icon: React.ElementType, children?: React.ReactNode }) {
    return (
        <Card className="h-full border-dashed">
            <CardContent className="h-full flex flex-col items-center justify-center text-center p-6">
                <Icon className="h-12 w-12 text-muted-foreground mb-4" />
                <h3 className="text-xl font-semibold">{title}</h3>
                <p className="text-muted-foreground mt-2 max-w-sm">{description}</p>
                {children}
                <Button variant="outline" className="mt-4" disabled>Coming Soon</Button>
            </CardContent>
        </Card>
    );
}

function AiDebateTab() {
    const [topic, setTopic] = useState('');
    const [userStance, setUserStance] = useState('');
    const [messages, setMessages] = useState<Message[]>([]);
    const [currentMessage, setCurrentMessage] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const { toast } = useToast();
    const scrollAreaRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        if (scrollAreaRef.current) {
            scrollAreaRef.current.scrollTo({
                top: scrollAreaRef.current.scrollHeight,
                behavior: 'smooth',
            });
        }
    }, [messages]);

    const handleStartDebate = async () => {
        if (!topic.trim() || !userStance.trim()) {
            toast({ variant: 'destructive', title: 'Topic and stance are required.' });
            return;
        }
        setIsLoading(true);
        const firstUserMessage: Message = { role: 'user', content: userStance };
        setMessages([firstUserMessage]);
        try {
            const output = await mawaAssistantDebate({ topic, userStance, history: [] });
            setMessages(prev => [...prev, { role: 'model', content: output.response }]);
        } catch (error) {
            console.error('Error starting debate:', error);
            toast({ variant: 'destructive', title: 'An error occurred' });
            setMessages([]);
        }
        setIsLoading(false);
    };

    const handleSendReply = async () => {
        if (!currentMessage.trim() || isLoading) return;

        const newMessages: Message[] = [...messages, { role: 'user', content: currentMessage }];
        setMessages(newMessages);
        setCurrentMessage('');
        setIsLoading(true);

        const history = newMessages.slice(1);

        try {
            const output = await mawaAssistantDebate({ topic, userStance, history });
            setMessages(prev => [...prev, { role: 'model', content: output.response }]);
        } catch (error) {
            console.error('Error replying in debate:', error);
            toast({ variant: 'destructive', title: 'An error occurred' });
        }
        setIsLoading(false);
    };

    return (
         <Card className="h-full">
            <CardContent className="h-full flex flex-col p-6">
                {messages.length === 0 ? (
                    <div className="m-auto flex flex-col items-center text-center max-w-lg gap-4">
                        <Brain className="h-16 w-16 text-primary" />
                        <h3 className="text-2xl font-bold">AI Debate Arena</h3>
                        <p className="text-muted-foreground">Sharpen your arguments by debating against an AI. Enter a topic and your stance to begin.</p>
                        <div className="w-full space-y-4 pt-4">
                            <Input placeholder="Debate Topic, e.g., 'Is Artificial Intelligence a threat?'" value={topic} onChange={e => setTopic(e.target.value)} />
                            <Input placeholder="Your Stance, e.g., 'AI is a major threat to humanity.'" value={userStance} onChange={e => setUserStance(e.target.value)} />
                            <Button onClick={handleStartDebate} disabled={isLoading} className="w-full">
                                {isLoading ? <Loader2 className="animate-spin" /> : 'Start Debate'}
                            </Button>
                        </div>
                    </div>
                ) : (
                    <div className="flex flex-col h-full">
                        <ScrollArea className="flex-1 pr-4" ref={scrollAreaRef}>
                            <div className="space-y-4">
                                {messages.map((message, index) => (
                                <div key={index} className={`flex items-start gap-3 ${message.role === 'user' ? 'justify-end' : ''}`}>
                                    {message.role === 'model' && <Bot className="w-6 h-6 text-primary flex-shrink-0" />}
                                    <div className={`p-3 rounded-lg max-w-[85%] ${message.role === 'user' ? 'bg-primary text-primary-foreground' : 'bg-muted'}`}>
                                    <p className="whitespace-pre-wrap">{message.content}</p>
                                    </div>
                                </div>
                                ))}
                                {isLoading && (
                                <div className="flex items-start gap-3">
                                    <Bot className="w-6 h-6 text-primary flex-shrink-0" />
                                    <div className="p-3 rounded-lg bg-muted flex items-center">
                                    <Loader2 className="w-5 h-5 animate-spin" />
                                    </div>
                                </div>
                                )}
                            </div>
                        </ScrollArea>
                        <div className="mt-4 flex gap-2">
                            <Input placeholder="Your counter-argument..." value={currentMessage} onChange={(e) => setCurrentMessage(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && handleSendReply()} disabled={isLoading} />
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
    const [isMicOn, setIsMicOn] = useState(true);
    const [isVideoOn, setIsVideoOn] = useState(true);
    const [chatMessage, setChatMessage] = useState('');
    const [showVoiceRoom, setShowVoiceRoom] = useState(true);

    return (
        <div className="h-[calc(100vh-8rem)] w-full flex flex-col gap-4">
            <header className="flex items-center justify-between">
                <div>
                    <h1 className="text-2xl font-bold">Quantum Mechanics Study Sesh</h1>
                    <p className="text-muted-foreground">Room ID: {params.roomId}</p>
                </div>
                 <TooltipProvider>
                    <div className="flex items-center gap-2 p-2 rounded-lg bg-muted">
                        <Tooltip>
                            <TooltipTrigger asChild>
                                <Button variant={isMicOn ? 'outline' : 'destructive'} size="icon" onClick={() => setIsMicOn(!isMicOn)}>
                                    {isMicOn ? <Mic /> : <MicOff />}
                                </Button>
                            </TooltipTrigger>
                            <TooltipContent><p>Toggle Microphone</p></TooltipContent>
                        </Tooltip>
                        <Tooltip>
                            <TooltipTrigger asChild>
                                 <Button variant={isVideoOn ? 'outline' : 'destructive'} size="icon" onClick={() => setIsVideoOn(!isVideoOn)}>
                                    {isVideoOn ? <Video /> : <VideoOff />}
                                </Button>
                            </TooltipTrigger>
                             <TooltipContent><p>Toggle Camera</p></TooltipContent>
                        </Tooltip>
                        <Tooltip>
                            <TooltipTrigger asChild>
                                <Button variant="outline" size="icon"><ScreenShare /></Button>
                            </TooltipTrigger>
                             <TooltipContent><p>Share Screen</p></TooltipContent>
                        </Tooltip>
                        <Tooltip>
                            <TooltipTrigger asChild>
                                <Link href="/study-rooms">
                                <Button variant="destructive" size="icon"><PhoneOff /></Button>
                                </Link>
                            </TooltipTrigger>
                             <TooltipContent><p>Leave Room</p></TooltipContent>
                        </Tooltip>
                    </div>
                </TooltipProvider>
            </header>
            
            <div className="flex-1 grid grid-cols-1 lg:grid-cols-4 gap-4 overflow-hidden">
                {/* Main Content */}
                <div className="lg:col-span-3 h-full flex flex-col">
                    <Tabs defaultValue="whiteboard" className="w-full flex-1 flex flex-col">
                        <TabsList className="grid w-full grid-cols-5">
                            <TabsTrigger value="whiteboard"><FilePenLine className="mr-2 h-4 w-4"/>Whiteboard</TabsTrigger>
                            <TabsTrigger value="notes"><NotebookText className="mr-2 h-4 w-4"/>Notes</TabsTrigger>
                            <TabsTrigger value="mindmap"><Map className="mr-2 h-4 w-4"/>Mind Map</TabsTrigger>
                            <TabsTrigger value="aichat"><Bot className="mr-2 h-4 w-4"/>AI Tutor</TabsTrigger>
                            <TabsTrigger value="aidebate"><Brain className="mr-2 h-4 w-4"/>AI Debate</TabsTrigger>
                        </TabsList>
                        <TabsContent value="whiteboard" className="flex-1 mt-2">
                             <FeaturePlaceholder title="Collaborative Whiteboard" description="Draw, write, and explain concepts visually with your group in real-time." icon={FilePenLine}>
                                <div className="mt-4 p-2 border rounded-lg flex gap-2 bg-background">
                                    <Button variant="ghost" size="sm" disabled>Pen</Button>
                                    <Button variant="ghost" size="sm" disabled>Eraser</Button>
                                    <Button variant="ghost" size="sm" disabled>Text</Button>
                                    <Button variant="ghost" size="sm" disabled>Shapes</Button>
                                </div>
                             </FeaturePlaceholder>
                        </TabsContent>
                        <TabsContent value="notes" className="flex-1 mt-2">
                           <FeaturePlaceholder title="Shared Notes Editor" description="Take notes together in a real-time document editor with rich formatting." icon={NotebookText} />
                        </TabsContent>
                         <TabsContent value="mindmap" className="flex-1 mt-2">
                           <FeaturePlaceholder title="Mind Map Tool" description="Visually organize your group's ideas and see connections between concepts." icon={Map} />
                        </TabsContent>
                        <TabsContent value="aichat" className="flex-1 mt-2">
                             <FeaturePlaceholder title="AI Tutor" description="Ask @MaWaBot questions, get explanations, and generate practice problems." icon={Bot} />
                        </TabsContent>
                        <TabsContent value="aidebate" className="flex-1 mt-2">
                            <AiDebateTab />
                        </TabsContent>
                    </Tabs>
                </div>

                {/* Side Panel */}
                <div className="h-full flex flex-col gap-4 overflow-y-auto">
                    {showVoiceRoom && (
                        <Card>
                            <CardHeader>
                                <CardTitle className="flex items-center justify-between text-lg">
                                    <div className="flex items-center gap-2"><Mic /> Voice Room</div>
                                    <Button variant="ghost" size="sm" onClick={() => setShowVoiceRoom(false)}>Hide</Button>
                                </CardTitle>
                            </CardHeader>
                            <CardContent>
                                <div className="grid grid-cols-4 gap-4">
                                    {mockParticipants.map(p => (
                                        <div key={p.name} className="flex flex-col items-center gap-2">
                                            <Avatar className={`ring-2 ${p.isMicOn ? 'ring-green-500' : 'ring-transparent'}`}>
                                                <AvatarImage src={p.avatar} />
                                                <AvatarFallback>{p.name.charAt(0)}</AvatarFallback>
                                            </Avatar>
                                            <p className="text-xs truncate">{p.name}</p>
                                        </div>
                                    ))}
                                </div>
                            </CardContent>
                        </Card>
                    )}
                     <Card>
                        <CardHeader>
                            <CardTitle className="flex items-center gap-2 text-lg"><Users /> Participants ({mockParticipants.length})</CardTitle>
                        </CardHeader>
                        <CardContent>
                            <ScrollArea className="h-32">
                                <div className="space-y-3">
                                {mockParticipants.map(p => (
                                    <div key={p.name} className="flex items-center justify-between">
                                        <div className="flex items-center gap-3">
                                            <Avatar className="h-8 w-8">
                                                <AvatarImage src={p.avatar} />
                                                <AvatarFallback>{p.name.charAt(0)}</AvatarFallback>
                                            </Avatar>
                                            <p className="font-medium text-sm">{p.name}</p>
                                        </div>
                                        <div className='flex items-center gap-2'>
                                            {p.isAdmin && <Badge variant="secondary"><Star className="h-3 w-3 mr-1" />Admin</Badge>}
                                            {p.isMicOn ? <Mic className="h-4 w-4 text-green-500" /> : <MicOff className="h-4 w-4 text-muted-foreground" />}
                                        </div>
                                    </div>
                                ))}
                                </div>
                            </ScrollArea>
                        </CardContent>
                    </Card>
                    <Card className="flex-1 flex flex-col">
                        <CardHeader>
                            <CardTitle className="text-lg flex items-center gap-2"><MessageCircle /> Chat</CardTitle>
                        </CardHeader>
                        <CardContent className="flex-1 overflow-hidden p-0">
                             <ScrollArea className="h-full p-6">
                                <div className="space-y-4">
                                    {mockChat.map((chat, i) => (
                                        <div key={i} className={`flex flex-col ${chat.sender === 'You' ? 'items-end' : 'items-start'}`}>
                                            <span className="text-xs text-muted-foreground">{chat.sender}</span>
                                            <div className={`p-2 rounded-lg max-w-[80%] ${chat.sender === 'You' ? 'bg-primary text-primary-foreground' : 'bg-muted'}`}>
                                                {chat.message}
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </ScrollArea>
                        </CardContent>
                        <div className="p-4 border-t">
                            <div className="relative">
                                <Input placeholder="Type a message..." value={chatMessage} onChange={e => setChatMessage(e.target.value)} className="pr-10"/>
                                <Button size="icon" variant="ghost" className="absolute right-1 top-1/2 -translate-y-1/2 h-8 w-8">
                                    <Send className="h-4 w-4" />
                                </Button>
                            </div>
                        </div>
                    </Card>
                </div>
            </div>
        </div>
    );
}
