'use client';

import { useState, useMemo } from 'react';
import Link from 'next/link';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { ScrollArea } from '@/components/ui/scroll-area';
import { useUser, useFirestore, useCollection } from '@/firebase';
import { collection, query } from 'firebase/firestore';
import { Loader2, Book, Target, ClipboardList, BookCheck, Archive, Library } from 'lucide-react';

type SearchResult = {
    id: string;
    type: 'Goal' | 'Assignment' | 'Exam' | 'Course' | 'Vault File' | 'Library Resource';
    title: string;
    description: string;
    link: string;
};

const resultIcons = {
    'Goal': <Target className="h-4 w-4 text-yellow-500" />,
    'Assignment': <ClipboardList className="h-4 w-4 text-blue-500" />,
    'Exam': <BookCheck className="h-4 w-4 text-red-500" />,
    'Course': <Book className="h-4 w-4 text-green-500" />,
    'Vault File': <Archive className="h-4 w-4 text-indigo-500" />,
    'Library Resource': <Library className="h-4 w-4 text-purple-500" />,
}

export function GlobalSearchDialog({ open, onOpenChange }: { open: boolean, onOpenChange: (open: boolean) => void }) {
    const { user } = useUser();
    const firestore = useFirestore();
    const [queryTerm, setQueryTerm] = useState('');
    const [active, setActive] = useState(false);

    // Queries (only active when dialog is open)
    const goalsQuery = useMemo(() => open && user ? query(collection(firestore, `users/${user.uid}/goals`)) : null, [open, user, firestore]);
    const assignmentsQuery = useMemo(() => open && user ? query(collection(firestore, `users/${user.uid}/assignments`)) : null, [open, user, firestore]);
    const examsQuery = useMemo(() => open && user ? query(collection(firestore, `users/${user.uid}/exams`)) : null, [open, user, firestore]);
    const coursesQuery = useMemo(() => open && user ? query(collection(firestore, `users/${user.uid}/courses`)) : null, [open, user, firestore]);
    const vaultFilesQuery = useMemo(() => open && user ? query(collection(firestore, `users/${user.uid}/vaultFiles`)) : null, [open, user, firestore]);
    const resourcesQuery = useMemo(() => open && user ? query(collection(firestore, 'resources')) : null, [open, user, firestore]);

    // Data fetching
    const { data: goals, isLoading: l1 } = useCollection(goalsQuery);
    const { data: assignments, isLoading: l2 } = useCollection(assignmentsQuery);
    const { data: exams, isLoading: l3 } = useCollection(examsQuery);
    const { data: courses, isLoading: l4 } = useCollection(coursesQuery);
    const { data: vaultFiles, isLoading: l5 } = useCollection(vaultFilesQuery);
    const { data: resources, isLoading: l6 } = useCollection(resourcesQuery);

    const isLoading = l1 || l2 || l3 || l4 || l5 || l6;

    const searchResults = useMemo(() => {
        if (!queryTerm.trim()) return [];
        const lowerQuery = queryTerm.toLowerCase();
        let allResults: SearchResult[] = [];

        goals?.forEach(g => {
            if (g.title.toLowerCase().includes(lowerQuery))
                allResults.push({ id: g.id, type: 'Goal', title: g.title, description: `Priority: ${g.priority}`, link: '/planner' });
        });
        assignments?.forEach(a => {
            if (a.title.toLowerCase().includes(lowerQuery))
                allResults.push({ id: a.id, type: 'Assignment', title: a.title, description: `Status: ${a.status}`, link: '/planner' });
        });
        exams?.forEach(e => {
            if (e.name.toLowerCase().includes(lowerQuery))
                allResults.push({ id: e.id, type: 'Exam', title: e.name, description: `Type: ${e.type}`, link: '/planner' });
        });
        courses?.forEach(c => {
            if (c.name.toLowerCase().includes(lowerQuery) || c.code?.toLowerCase().includes(lowerQuery))
                allResults.push({ id: c.id, type: 'Course', title: c.name, description: `Code: ${c.code || 'N/A'}`, link: '/planner' });
        });
        vaultFiles?.forEach(v => {
            if (v.name.toLowerCase().includes(lowerQuery))
                allResults.push({ id: v.id, type: 'Vault File', title: v.name, description: `Type: ${v.type}`, link: '/vault' });
        });
        resources?.forEach(r => {
            if (r.title.toLowerCase().includes(lowerQuery) || r.description.toLowerCase().includes(lowerQuery) || r.subject.toLowerCase().includes(lowerQuery))
                allResults.push({ id: r.id, type: 'Library Resource', title: r.title, description: r.description, link: '/library' });
        });

        return allResults;
    }, [queryTerm, goals, assignments, exams, courses, vaultFiles, resources]);
    
    const handleOpenChange = (isOpen: boolean) => {
        onOpenChange(isOpen);
        if(!isOpen) {
            setQueryTerm('');
        }
    };

    return (
        <Dialog open={open} onOpenChange={handleOpenChange}>
            <DialogContent className="sm:max-w-2xl h-[70vh] flex flex-col">
                <DialogHeader>
                    <DialogTitle>Global Search</DialogTitle>
                    <DialogDescription>Search across your planner, vault, and the community library.</DialogDescription>
                </DialogHeader>
                <div className="relative">
                    <Input
                        placeholder="Search for anything..."
                        value={queryTerm}
                        onChange={(e) => setQueryTerm(e.target.value)}
                    />
                    {isLoading && <Loader2 className="absolute right-3 top-1/2 -translate-y-1/2 h-4 w-4 animate-spin" />}
                </div>
                <ScrollArea className="flex-1 -mx-6 px-2">
                    <div className="px-4">
                        {searchResults.length > 0 ? (
                            <div className="space-y-2 py-2">
                                {searchResults.map(result => (
                                    <Link key={result.id} href={result.link} onClick={() => onOpenChange(false)} className="block p-3 rounded-lg hover:bg-muted">
                                        <div className="flex items-center gap-3">
                                            {resultIcons[result.type]}
                                            <div>
                                                <p className="font-semibold">{result.title}</p>
                                                <p className="text-sm text-muted-foreground">{result.description}</p>
                                            </div>
                                        </div>
                                    </Link>
                                ))}
                            </div>
                        ) : queryTerm.trim() ? (
                            <p className="text-center text-muted-foreground py-8">No results found for "{queryTerm}"</p>
                        ) : (
                            <p className="text-center text-muted-foreground py-8">Start typing to search.</p>
                        )}
                    </div>
                </ScrollArea>
            </DialogContent>
        </Dialog>
    );
}
    