'use client';
import { User } from 'firebase/auth';
import { Timestamp } from 'firebase/firestore';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Loader2 } from 'lucide-react';
import { cn } from '@/lib/utils';
import { formatDistanceToNow } from 'date-fns';

export type Conversation = {
    id: string;
    members: string[];
    memberNames: string[];
    memberEmails: string[];
    lastMessage: string;
    lastMessageTimestamp: Timestamp;
    lastMessageBy: string;
    readStatus?: { [key: string]: Timestamp };
}

interface ConversationListProps {
    conversations: Conversation[];
    selectedConversation: Conversation | null;
    onSelectConversation: (conversation: Conversation) => void;
    isLoading: boolean;
    currentUser: User;
}

export function ConversationList({ conversations, selectedConversation, onSelectConversation, isLoading, currentUser }: ConversationListProps) {
    
    const getOtherParticipant = (convo: Conversation) => {
        const otherIndex = convo.members.findIndex(id => id !== currentUser.uid);
        return {
            name: convo.memberNames[otherIndex] || 'User',
            email: convo.memberEmails[otherIndex] || ''
        };
    }

    return (
        <ScrollArea className="w-1/3 border-r bg-muted/30">
             <div className="p-2">
                {isLoading && <div className="p-4 text-center"><Loader2 className="animate-spin"/></div>}
                {conversations.length > 0 ? (
                    <nav className="space-y-1">
                        {conversations.sort((a,b) => (b.lastMessageTimestamp?.toMillis() || 0) - (a.lastMessageTimestamp?.toMillis() || 0)).map(convo => {
                            const otherParticipant = getOtherParticipant(convo);
                            return (
                                <button
                                    key={convo.id}
                                    onClick={() => onSelectConversation(convo)}
                                    className={cn(
                                        "w-full text-left p-3 rounded-lg flex items-start gap-3 transition-colors",
                                        selectedConversation?.id === convo.id ? 'bg-background shadow-sm' : 'hover:bg-background/50'
                                    )}
                                >
                                    <Avatar>
                                        <AvatarFallback>{otherParticipant.name.charAt(0)}</AvatarFallback>
                                    </Avatar>
                                    <div className="flex-1 overflow-hidden">
                                        <div className="flex justify-between items-center">
                                            <p className="font-semibold text-sm truncate">{otherParticipant.name}</p>
                                            <p className="text-xs text-muted-foreground whitespace-nowrap">
                                                {convo.lastMessageTimestamp && formatDistanceToNow(convo.lastMessageTimestamp.toDate(), { addSuffix: true })}
                                            </p>
                                        </div>
                                        <p className="text-xs text-muted-foreground truncate">
                                           {convo.lastMessageBy === currentUser.displayName && 'You: '}{convo.lastMessage}
                                        </p>
                                    </div>
                                </button>
                            )
                        })}
                    </nav>
                ) : (
                    !isLoading && <p className="text-muted-foreground text-center p-8">No conversations yet. Start a new one!</p>
                )}
             </div>
        </ScrollArea>
    )
}
