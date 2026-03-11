'use client';

import { useState, useMemo, useEffect } from 'react';
import { useUser, useFirestore, useCollection } from '@/firebase';
import { collection, query, where, addDoc, serverTimestamp, getDocs, or } from 'firebase/firestore';
import { Card, CardHeader, CardTitle, CardContent, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Loader2, User, MessageSquarePlus } from 'lucide-react';
import Link from 'next/link';
import { ConversationList, Conversation } from './conversation-list';
import { ChatView } from './chat-view';
import { NewConversationDialog } from './new-conversation-dialog';

export default function MessagesPage() {
    const { user, isLoading: userLoading } = useUser();
    const firestore = useFirestore();

    const [selectedConversation, setSelectedConversation] = useState<Conversation | null>(null);
    const [isCreateOpen, setIsCreateOpen] = useState(false);

    const conversationsQuery = useMemo(() => {
        if (!user || !firestore) return null;
        return query(collection(firestore, 'conversations'), where('members', 'array-contains', user.uid));
    }, [user, firestore]);

    const { data: conversations, isLoading: conversationsLoading } = useCollection<Conversation>(conversationsQuery);

    const isLoading = userLoading || conversationsLoading;

     if (userLoading) {
        return <div className="flex h-full items-center justify-center"><Loader2 className="h-8 w-8 animate-spin" /></div>
    }

    if (!user) {
        return (
             <div className="flex flex-col items-center justify-center h-[calc(100vh-8rem)]">
                 <Card className="max-w-lg mx-auto">
                    <CardHeader>
                        <CardTitle>Log in to view your Messages</CardTitle>
                        <CardDescription>Your conversations will appear here.</CardDescription>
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
    
    const handleCreateConversation = async (recipientEmail: string) => {
        if (!user || !firestore) return;

        // Check if a conversation already exists
        const existingConvo = conversations?.find(c => c.memberEmails.includes(recipientEmail));
        if (existingConvo) {
            setSelectedConversation(existingConvo);
            return;
        }

        // Find recipient user
        const userByEmailQuery = query(collection(firestore, 'usersByEmail'), where('__name__', '==', recipientEmail));
        const userByEmailSnap = await getDocs(userByEmailQuery);

        if (userByEmailSnap.empty) {
            throw new Error("User not found");
        }
        const recipient = userByEmailSnap.docs[0];
        const recipientId = recipient.data().uid;
        
        const recipientQuery = query(collection(firestore, 'users'), where('__name__', '==', recipientId));
        const recipientSnap = await getDocs(recipientQuery);
        const recipientData = recipientSnap.docs[0].data();

        // Create new conversation
        const newConversationRef = await addDoc(collection(firestore, 'conversations'), {
            members: [user.uid, recipientId],
            memberNames: [user.displayName, recipientData.name],
            memberEmails: [user.email, recipientData.email],
            lastMessage: 'Conversation started',
            lastMessageTimestamp: serverTimestamp(),
            lastMessageBy: user.displayName
        });

        // The useCollection hook will automatically pick up the new conversation
        // We can manually set it to selected here, but it requires some transformation
        // It's easier to let the hook update and maybe select it in an effect
    };


    return (
        <div className="h-[calc(100vh-6rem)] flex flex-col">
            <NewConversationDialog
                isOpen={isCreateOpen}
                onOpenChange={setIsCreateOpen}
                onCreate={handleCreateConversation}
            />
            <header className="flex items-center justify-between p-4 border-b">
                <h1 className="text-2xl font-bold flex items-center gap-2">Messages</h1>
                <Button onClick={() => setIsCreateOpen(true)}><MessageSquarePlus className="mr-2 h-4 w-4" /> New Message</Button>
            </header>
            <div className="flex flex-1 overflow-hidden">
                <ConversationList
                    conversations={conversations || []}
                    selectedConversation={selectedConversation}
                    onSelectConversation={setSelectedConversation}
                    isLoading={isLoading}
                    currentUser={user}
                />
                <main className="flex-1 flex flex-col">
                    <ChatView 
                        conversation={selectedConversation}
                        currentUser={user}
                    />
                </main>
            </div>
        </div>
    );
}
