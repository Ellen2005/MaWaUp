'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Input } from '@/components/ui/input';
import { Message } from './mawa-chatbot';
import { MessageSquare, Plus, Trash2, Edit, Check, X } from 'lucide-react';

export type Chat = {
  id: string;
  name: string;
  messages: Message[];
};

export type ChatManager = {
  activeChatId: string | null;
  chats: {
    [key: string]: Chat;
  };
};

interface ChatHistorySidebarProps {
  chatManager: ChatManager;
  setChatManager: (manager: ChatManager) => void;
}

export function ChatHistorySidebar({ chatManager, setChatManager }: ChatHistorySidebarProps) {
  const [editingChatId, setEditingChatId] = useState<string | null>(null);
  const [editingName, setEditingName] = useState('');

  const handleCreateNewChat = () => {
    const newChatId = `chat-${Date.now()}`;
    const newChat: Chat = {
      id: newChatId,
      name: 'New Chat',
      messages: [{ role: 'model', content: "Hello! I'm MaWaUp Bot. How can I help you with your studies today?" }],
    };
    setChatManager({
      activeChatId: newChatId,
      chats: { ...chatManager.chats, [newChatId]: newChat },
    });
  };

  const handleDeleteChat = (chatId: string) => {
    const newChats = { ...chatManager.chats };
    delete newChats[chatId];
    
    // If the active chat is deleted, switch to another or clear it
    let newActiveId = chatManager.activeChatId;
    if (newActiveId === chatId) {
        newActiveId = Object.keys(newChats)[0] || null;
    }

    setChatManager({
      activeChatId: newActiveId,
      chats: newChats,
    });
  };

  const handleStartEditing = (chat: Chat) => {
    setEditingChatId(chat.id);
    setEditingName(chat.name);
  };

  const handleCancelEditing = () => {
    setEditingChatId(null);
    setEditingName('');
  };

  const handleSaveName = (chatId: string) => {
    if (editingName.trim()) {
        const updatedChat = { ...chatManager.chats[chatId], name: editingName };
        const updatedChats = { ...chatManager.chats, [chatId]: updatedChat };
        setChatManager({ ...chatManager, chats: updatedChats });
    }
    handleCancelEditing();
  };
  
  const sortedChats = Object.values(chatManager.chats).sort((a, b) => b.id.localeCompare(a.id));

  return (
    <div className="w-64 border-r bg-muted/20 flex flex-col h-full">
      <div className="p-2 flex justify-between items-center border-b">
        <h2 className="font-semibold">Chat History</h2>
        <Button variant="ghost" size="icon" onClick={handleCreateNewChat}>
          <Plus className="h-4 w-4" />
        </Button>
      </div>
      <ScrollArea className="flex-1">
        <div className="p-2 space-y-1">
          {sortedChats.map(chat => (
            <div key={chat.id} className="group relative">
                {editingChatId === chat.id ? (
                    <div className="flex items-center gap-1 p-1">
                        <Input 
                            value={editingName} 
                            onChange={(e) => setEditingName(e.target.value)}
                            onKeyDown={(e) => e.key === 'Enter' && handleSaveName(chat.id)}
                            className="h-8"
                            autoFocus
                        />
                        <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => handleSaveName(chat.id)}><Check className="h-4 w-4 text-green-500"/></Button>
                        <Button variant="ghost" size="icon" className="h-8 w-8" onClick={handleCancelEditing}><X className="h-4 w-4 text-red-500"/></Button>
                    </div>
                ) : (
                    <Button
                        variant={chatManager.activeChatId === chat.id ? 'secondary' : 'ghost'}
                        className="w-full justify-start gap-2 truncate"
                        onClick={() => setChatManager({ ...chatManager, activeChatId: chat.id })}
                    >
                        <MessageSquare className="h-4 w-4" />
                        <span className="flex-1 text-left truncate">{chat.name}</span>
                    </Button>
                )}
                 {editingChatId !== chat.id && (
                    <div className="absolute right-1 top-1/2 -translate-y-1/2 flex bg-inherit opacity-0 group-hover:opacity-100 transition-opacity">
                         <Button variant="ghost" size="icon" className="h-7 w-7" onClick={() => handleStartEditing(chat)}><Edit className="h-3 w-3"/></Button>
                        <Button variant="ghost" size="icon" className="h-7 w-7" onClick={() => handleDeleteChat(chat.id)}><Trash2 className="h-3 w-3 text-red-500"/></Button>
                    </div>
                 )}
            </div>
          ))}
        </div>
      </ScrollArea>
    </div>
  );
}
