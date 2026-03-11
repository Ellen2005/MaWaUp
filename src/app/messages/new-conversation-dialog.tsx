'use client';

import { useState } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Loader2, MessageSquarePlus } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

interface NewConversationDialogProps {
    isOpen: boolean;
    onOpenChange: (open: boolean) => void;
    onCreate: (recipientEmail: string) => Promise<void>;
}

export function NewConversationDialog({ isOpen, onOpenChange, onCreate }: NewConversationDialogProps) {
    const [email, setEmail] = useState('');
    const [isCreating, setIsCreating] = useState(false);
    const { toast } = useToast();

    const handleCreate = async () => {
        if (!email.trim()) {
            toast({ variant: 'destructive', title: 'Email is required' });
            return;
        }

        setIsCreating(true);
        try {
            await onCreate(email);
            toast({ title: 'Conversation started!' });
            onOpenChange(false);
            setEmail('');
        } catch (error: any) {
            toast({ variant: 'destructive', title: 'Could not start conversation', description: error.message });
        }
        setIsCreating(false);
    };

    return (
        <Dialog open={isOpen} onOpenChange={onOpenChange}>
            <DialogContent className="sm:max-w-[425px]">
                <DialogHeader>
                    <DialogTitle>New Message</DialogTitle>
                    <DialogDescription>Enter the email of the user you want to message.</DialogDescription>
                </DialogHeader>
                <div className="grid gap-4 py-4">
                    <div className="grid grid-cols-4 items-center gap-4">
                        <Label htmlFor="email" className="text-right">
                            Email
                        </Label>
                        <Input
                            id="email"
                            type="email"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            className="col-span-3"
                            placeholder="user@mawaup.com"
                        />
                    </div>
                </div>
                <DialogFooter>
                    <Button variant="outline" onClick={() => onOpenChange(false)}>Cancel</Button>
                    <Button onClick={handleCreate} disabled={isCreating}>
                        {isCreating ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <MessageSquarePlus className="mr-2 h-4 w-4" />}
                        Start Conversation
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
}
