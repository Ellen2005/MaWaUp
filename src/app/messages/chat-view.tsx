'use client';
import { useState, useRef, useEffect, useMemo } from 'react';
import { User } from 'firebase/auth';
import { Conversation } from './conversation-list';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Loader2, Send, MessageSquare } from 'lucide-react';
import { useFirestore, useCollection } from '@/firebase';
import { collection, query, orderBy, Timestamp, addDoc, serverTimestamp, doc, updateDoc } from 'firebase/firestore';

type ChatMessage = {
    id: string;
    authorId: string;
    text: string;
    createdAt: Timestamp;
};

interface ChatViewProps {
    conversation: Conversation | null;
    currentUser: User;
}

export function ChatView({ conversation, currentUser }: ChatViewProps) {
    const firestore = useFirestore();
    const [newMessage, setNewMessage] = useState('');
    const [isSending, setIsSending] = useState(false);
    const scrollAreaRef = useRef<HTMLDivElement>(null);

    const messagesQuery = useMemo(() => {
        if (!firestore || !conversation) return null;
        return query(collection(firestore, 'conversations', conversation.id, 'messages'), orderBy('createdAt', 'asc'));
    }, [firestore, conversation]);

    const { data: messages, isLoading } = useCollection<ChatMessage>(messagesQuery);

    useEffect(() => {
        if (scrollAreaRef.current) {
            scrollAreaRef.current.scrollTo({ top: scrollAreaRef.current.scrollHeight, behavior: 'smooth' });
        }
    }, [messages]);

    useEffect(() => {
        if (!conversation || !currentUser || !firestore) return;

        const markAsRead = async () => {
            const conversationRef = doc(firestore, 'conversations', conversation.id);
            await updateDoc(conversationRef, {
                [`readStatus.${currentUser.uid}`]: serverTimestamp()
            });
        };
        markAsRead();
    }, [conversation, currentUser, firestore]);

    const handleSendMessage = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!newMessage.trim() || !currentUser || !firestore || !conversation) return;

        setIsSending(true);
        const messageData = {
            authorId: currentUser.uid,
            text: newMessage,
            createdAt: serverTimestamp(),
        };

        try {
            // Add message to subcollection
            await addDoc(collection(firestore, 'conversations', conversation.id, 'messages'), messageData);
            
            // Update last message on conversation document
            const conversationRef = doc(firestore, 'conversations', conversation.id);
            await updateDoc(conversationRef, {
                lastMessage: newMessage,
                lastMessageTimestamp: serverTimestamp(),
                lastMessageBy: currentUser.displayName,
                [`readStatus.${currentUser.uid}`]: serverTimestamp()
            });

            setNewMessage('');
        } catch (error) {
            console.error("Error sending message:", error);
        } finally {
            setIsSending(false);
        }
    };

    if (!conversation) {
        return (
            <div className="flex-1 flex flex-col items-center justify-center text-center p-4">
                <div className="mx-auto bg-primary/10 p-4 rounded-full w-fit">
                    <MessageSquare className="h-10 w-10 text-primary" />
                </div>
                <h2 className="text-2xl font-bold mt-4">Select a conversation</h2>
                <p className="text-muted-foreground">Choose a conversation from the list to read it.</p>
            </div>
        );
    }
    
    const otherParticipantName = conversation.memberNames.find(name => name !== currentUser.displayName) || 'User';

    return (
        <>
            <div className="p-4 border-b flex items-center gap-4">
                <Avatar>
                    <AvatarFallback>{otherParticipantName.charAt(0)}</AvatarFallback>
                </Avatar>
                <div>
                    <h2 className="font-semibold">{otherParticipantName}</h2>
                </div>
            </div>
            <ScrollArea className="flex-1 p-6" ref={scrollAreaRef}>
                {isLoading ? (
                    <div className="flex justify-center items-center h-full">
                        <Loader2 className="h-8 w-8 animate-spin" />
                    </div>
                ) : (
                    <div className="space-y-6">
                        {messages?.map(message => (
                            <div key={message.id} className={`flex items-start gap-3 ${message.authorId === currentUser.uid ? 'flex-row-reverse' : ''}`}>
                                <Avatar className="h-8 w-8">
                                    <AvatarFallback>
                                        {message.authorId === currentUser.uid ? currentUser.displayName?.charAt(0) : otherParticipantName.charAt(0)}
                                    </AvatarFallback>
                                </Avatar>
                                <div className={`p-3 rounded-lg max-w-[80%] text-sm ${message.authorId === currentUser.uid ? 'bg-primary text-primary-foreground' : 'bg-muted'}`}>
                                    <p className="whitespace-pre-wrap">{message.text}</p>
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </ScrollArea>
            <div className="p-4 border-t bg-background">
                <form onSubmit={handleSendMessage} className="relative">
                    <Input
                        placeholder="Type a message..."
                        value={newMessage}
                        onChange={e => setNewMessage(e.target.value)}
                        className="pr-12"
                        disabled={isSending}
                    />
                    <Button size="icon" className="absolute right-2 top-1/2 -translate-y-1/2 h-8 w-8" disabled={isSending || !newMessage.trim()}>
                        {isSending ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}
                    </Button>
                </form>
            </div>
        </>
    );
}
