'use client';

import { useState } from 'react';
import { useParams } from 'next/navigation';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';
import { ScreenShare, Mic, MicOff, Video, VideoOff, PhoneOff, Send, Users, NotebookText, FilePenLine } from 'lucide-react';

const mockParticipants = [
    { name: 'Alice', avatar: 'A' },
    { name: 'Bob', avatar: 'B' },
    { name: 'Charlie', avatar: 'C' },
    { name: 'You', avatar: 'Y' },
];

const mockChat = [
    { sender: 'Alice', message: 'Hey everyone! Ready to start?' },
    { sender: 'You', message: 'Yep, ready when you are.' },
    { sender: 'Bob', message: 'Let\'s do it. I\'m a bit stuck on chapter 3.' },
];

export default function StudyRoomPage() {
    const params = useParams();
    const [isMicOn, setIsMicOn] = useState(true);
    const [isVideoOn, setIsVideoOn] = useState(true);
    const [chatMessage, setChatMessage] = useState('');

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
                                <Button variant="destructive" size="icon"><PhoneOff /></Button>
                            </TooltipTrigger>
                             <TooltipContent><p>Leave Room</p></TooltipContent>
                        </Tooltip>
                    </div>
                </TooltipProvider>
            </header>
            
            <div className="flex-1 grid grid-cols-1 md:grid-cols-4 gap-4 overflow-hidden">
                {/* Main Content */}
                <div className="md:col-span-3 h-full flex flex-col">
                    <Tabs defaultValue="whiteboard" className="w-full flex-1 flex flex-col">
                        <TabsList>
                            <TabsTrigger value="whiteboard"><FilePenLine className="mr-2 h-4 w-4"/>Shared Whiteboard</TabsTrigger>
                            <TabsTrigger value="notes"><NotebookText className="mr-2 h-4 w-4"/>Shared Notes</TabsTrigger>
                        </TabsList>
                        <TabsContent value="whiteboard" className="flex-1">
                            <Card className="h-full">
                                <CardContent className="h-full flex items-center justify-center">
                                    <p className="text-muted-foreground">Shared whiteboard area (feature coming soon)</p>
                                </CardContent>
                            </Card>
                        </TabsContent>
                        <TabsContent value="notes" className="flex-1">
                           <Card className="h-full">
                                <CardContent className="h-full flex items-center justify-center">
                                    <p className="text-muted-foreground">Collaborative notes editor (feature coming soon)</p>
                                </CardContent>
                            </Card>
                        </TabsContent>
                    </Tabs>
                </div>

                {/* Side Panel */}
                <div className="h-full flex flex-col gap-4">
                     <Card>
                        <CardHeader>
                            <CardTitle className="flex items-center gap-2"><Users /> Participants ({mockParticipants.length})</CardTitle>
                        </CardHeader>
                        <CardContent>
                            <ScrollArea className="h-32">
                                <div className="space-y-4">
                                {mockParticipants.map(p => (
                                    <div key={p.name} className="flex items-center gap-3">
                                        <Avatar>
                                            <AvatarFallback>{p.avatar}</AvatarFallback>
                                        </Avatar>
                                        <p className="font-medium">{p.name}</p>
                                    </div>
                                ))}
                                </div>
                            </ScrollArea>
                        </CardContent>
                    </Card>
                    <Card className="flex-1 flex flex-col">
                        <CardHeader>
                            <CardTitle>Chat</CardTitle>
                        </CardHeader>
                        <CardContent className="flex-1 overflow-hidden">
                             <ScrollArea className="h-full pr-4">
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
