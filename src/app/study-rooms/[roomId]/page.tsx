'use client';

import { useState } from 'react';
import { useParams } from 'next/navigation';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';
import { Progress } from '@/components/ui/progress';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Calendar } from '@/components/ui/calendar';
import {
  ScreenShare, Mic, MicOff, Video, VideoOff, PhoneOff, Send, Users, NotebookText, FilePenLine, Bot,
  MessageCircle, Reply, ThumbsUp, Upload, Map, ListTodo, Timer, Bell, Settings, Star, Milestone
} from 'lucide-react';
import Link from 'next/link';
import { Badge } from '@/components/ui/badge';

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

function FeaturePlaceholder({ title, description, icon: Icon }: { title: string, description: string, icon: React.ElementType }) {
    return (
        <Card className="h-full">
            <CardContent className="h-full flex flex-col items-center justify-center text-center p-6">
                <Icon className="h-12 w-12 text-muted-foreground mb-4" />
                <h3 className="text-xl font-semibold">{title}</h3>
                <p className="text-muted-foreground mt-2">{description}</p>
                <Button variant="outline" className="mt-4" disabled>Coming Soon</Button>
            </CardContent>
        </Card>
    );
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
                            <TabsTrigger value="tasks"><ListTodo className="mr-2 h-4 w-4"/>Tasks</TabsTrigger>
                            <TabsTrigger value="aichat"><Bot className="mr-2 h-4 w-4"/>AI Tutor</TabsTrigger>
                        </TabsList>
                        <TabsContent value="whiteboard" className="flex-1 mt-2">
                             <FeaturePlaceholder title="Collaborative Whiteboard" description="Draw, write, and explain concepts visually with your group in real-time." icon={FilePenLine} />
                        </TabsContent>
                        <TabsContent value="notes" className="flex-1 mt-2">
                           <FeaturePlaceholder title="Shared Notes Editor" description="Take notes together in a real-time document editor with rich formatting." icon={NotebookText} />
                        </TabsContent>
                         <TabsContent value="mindmap" className="flex-1 mt-2">
                           <FeaturePlaceholder title="Mind Map Tool" description="Visually organize your group's ideas and see connections between concepts." icon={Map} />
                        </TabsContent>
                         <TabsContent value="tasks" className="flex-1 mt-2">
                           <FeaturePlaceholder title="Group Tasks / Missions" description="Create and assign tasks to keep your study sessions on track." icon={ListTodo} />
                        </TabsContent>
                        <TabsContent value="aichat" className="flex-1 mt-2">
                             <FeaturePlaceholder title="AI Tutor" description="Ask @MaWaBot questions, get explanations, and generate practice problems." icon={Bot} />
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
