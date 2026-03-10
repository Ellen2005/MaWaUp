'use client';
import { useState } from 'react';
import { Card, CardHeader, CardTitle, CardContent, CardDescription, CardFooter } from "@/components/ui/card";
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Archive, File, Inbox, Search, Send, Trash2, Edit } from "lucide-react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from '@/components/ui/dialog';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { useToast } from '@/hooks/use-toast';

const mockMessages = [
    { id: 1, sender: 'Prof. Alan Turing', email: 'alan.turing@example.com', avatar: 'AT', subject: 'Midterm Exam Grades', snippet: 'The results for the midterm exam are now available on the portal...', timestamp: '10:30 AM', unread: true, tag: 'important' },
    { id: 2, sender: 'Study Group "The Alchemists"', email: 'group@example.com', avatar: 'SG', subject: 'Meeting reminder for tomorrow', snippet: 'Hey everyone, just a reminder about our study session tomorrow at 2 PM in the library.', timestamp: 'Yesterday', unread: false, tag: 'study' },
    { id: 3, sender: 'MaWaUp Community', email: 'community@mawaup.com', avatar: 'MC', subject: 'New Resource: Quantum Physics Explained', snippet: 'A new video has been added to the resource library. Check it out!', timestamp: 'Yesterday', unread: true, tag: 'community' },
    { id: 4, sender: 'Ada Lovelace', email: 'ada.lovelace@example.com', avatar: 'AL', subject: 'Re: Project Collaboration', snippet: 'I\'ve reviewed your proposal and I think it looks great. Let\'s connect soon to discuss.', timestamp: '2 days ago', unread: false },
    { id: 5, sender: 'University Admin', email: 'admin@university.com', avatar: 'UA', subject: 'Important: Campus Closure Notice', snippet: 'The university will be closed on Monday due to a public holiday.', timestamp: '3 days ago', unread: false, tag: 'announcement' },
];

type Message = typeof mockMessages[0];

const tagColors: { [key: string]: string } = {
    important: 'bg-red-500',
    study: 'bg-blue-500',
    community: 'bg-green-500',
    announcement: 'bg-yellow-500'
};

function ComposeMailDialog({ isOpen, onOpenChange }: { isOpen: boolean, onOpenChange: (open: boolean) => void }) {
    const { toast } = useToast();
    const handleSend = () => {
        toast({ title: 'Email Sent!', description: 'Your message has been sent successfully.' });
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
    const [selectedMessage, setSelectedMessage] = useState<Message | null>(mockMessages[0]);
    const [isComposeOpen, setIsComposeOpen] = useState(false);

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
                        {mockMessages.map(msg => (
                            <button 
                                key={msg.id} 
                                onClick={() => setSelectedMessage(msg)}
                                className={`w-full text-left p-3 rounded-lg flex flex-col gap-1 transition-colors ${selectedMessage?.id === msg.id ? 'bg-muted' : 'hover:bg-muted/50'}`}
                            >
                                <div className="flex justify-between items-center">
                                    <p className={`font-semibold text-sm ${msg.unread ? 'text-foreground' : 'text-muted-foreground'}`}>{msg.sender}</p>
                                    <p className="text-xs text-muted-foreground">{msg.timestamp}</p>
                                </div>
                                <p className="text-sm truncate font-medium">{msg.subject}</p>
                                <p className="text-xs text-muted-foreground truncate">{msg.snippet}</p>
                                {msg.tag && (
                                    <div className="flex justify-end mt-1">
                                        <Badge variant="outline" className={`capitalize border-0 text-xs ${tagColors[msg.tag].replace('bg-', 'text-').replace('-500', '-700 dark:text-')}${tagColors[msg.tag].replace('bg', 'bg-opacity-20')} `}>{msg.tag}</Badge>
                                    </div>
                                )}
                            </button>
                        ))}
                    </nav>
                </ScrollArea>
                <main className="flex-1 flex flex-col">
                    {selectedMessage ? (
                        <>
                            <div className="p-4 border-b flex justify-between items-center">
                                <div className="flex items-center gap-4">
                                    <Avatar>
                                        <AvatarFallback>{selectedMessage.avatar}</AvatarFallback>
                                    </Avatar>
                                    <div>
                                        <h2 className="font-semibold">{selectedMessage.sender}</h2>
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
                                    {selectedMessage.snippet}
                                    <br/><br/>
                                    Lorem ipsum dolor sit amet, consectetur adipiscing elit. Nullam euismod, nisl sed aliquet ultricies, nunc nisl aliquam nunc, vitae aliquam nisl nunc eu nunc.
                                    <br/><br/>
                                    Curabitur vitae semper ante. Vestibulum ante ipsum primis in faucibus orci luctus et ultrices posuere cubilia curae; Donec auctor, elit eu tincidunt fermentum, nisl eros pretium nunc, vitae luctus nisl nunc eu nunc.
                                    <br/><br/>
                                    Best regards,
                                    <br/>
                                    {selectedMessage.sender}
                                </p>
                            </ScrollArea>
                             <CardFooter className="p-4 border-t">
                                <div className="relative w-full">
                                    <Input placeholder={`Reply to ${selectedMessage.sender}...`} className="pr-12" />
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
