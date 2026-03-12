'use client';

import { useState, useMemo } from 'react';
import { aiResourceFinderSearch, AiResourceFinderSearchOutput } from '@/ai/flows/ai-resource-finder-search';
import { useToast } from '@/hooks/use-toast';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Loader2, Search, Library, Book, FileText, Video, Puzzle, FlaskConical, ThumbsUp, MessageCircle, Share2, PlusCircle, Link as LinkIcon, Edit, Download } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import Link from 'next/link';
import { ContributeModal, Resource as NewResourceType } from './contribute-modal';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Textarea } from '@/components/ui/textarea';
import { useUser, useFirestore, useCollection } from '@/firebase';
import { collection, addDoc, serverTimestamp, query, orderBy, Timestamp, doc, updateDoc, increment } from 'firebase/firestore';

const resourceIcons: { [key: string]: React.ReactNode } = {
    Book: <Book className="h-5 w-5" />,
    Article: <FileText className="h-5 w-5" />,
    'Video Lecture': <Video className="h-5 w-5" />,
    Flashcards: <Puzzle className="h-5 w-5" />,
    Quiz: <Puzzle className="h-5 w-5" />,
    Tool: <FlaskConical className="h-5 w-5" />,
    Blog: <Edit className="h-5 w-5" />,
    'Course Link': <LinkIcon className="h-5 w-5" />,
    Document: <FileText className="h-5 w-5" />,
};

type FirestoreResource = {
    id: string;
    title: string;
    description: string;
    type: string;
    link?: string;
    subject: string;
    difficulty: 'Beginner' | 'Intermediate' | 'Advanced' | 'All';
    authorId: string;
    authorName: string;
    createdAt: Timestamp;
    likes: number;
    fileDataUrl?: string;
    fileName?: string;
    content?: string;
};

type Comment = {
    id: string;
    authorId: string;
    authorName: string;
    text: string;
    createdAt: Timestamp;
};

function CommentDialog({ isOpen, onOpenChange, resource, user }: { isOpen: boolean; onOpenChange: (isOpen: boolean) => void; resource: FirestoreResource | null; user: any; }) {
    const [newComment, setNewComment] = useState('');
    const { toast } = useToast();
    const firestore = useFirestore();

    const commentsQuery = useMemo(() => {
        if (!firestore || !resource) return null;
        return query(collection(firestore, 'resources', resource.id, 'comments'), orderBy('createdAt', 'asc'));
    }, [firestore, resource]);

    const { data: comments, isLoading } = useCollection<Comment>(commentsQuery);

    const handleCommentSubmit = async () => {
        if (!newComment.trim() || !user || !firestore || !resource) {
            toast({ variant: 'destructive', title: 'Cannot post comment', description: 'You must be logged in and provide text.' });
            return;
        }
        try {
            await addDoc(collection(firestore, 'resources', resource.id, 'comments'), {
                authorId: user.uid,
                authorName: user.displayName || 'Anonymous',
                text: newComment,
                createdAt: serverTimestamp(),
            });
            setNewComment('');
        } catch (error: any) {
            toast({ variant: 'destructive', title: 'Error', description: 'Could not post your comment.' });
        }
    };

    if (!resource) return null;

    return (
        <Dialog open={isOpen} onOpenChange={onOpenChange}>
            <DialogContent className="sm:max-w-2xl">
                <DialogHeader>
                    <DialogTitle>Comments on "{resource.title}"</DialogTitle>
                    <DialogDescription>Read what the community is saying and share your thoughts.</DialogDescription>
                </DialogHeader>
                <ScrollArea className="h-72 my-4 pr-6">
                    {isLoading ? <div className="flex justify-center p-8"><Loader2 className="animate-spin" /></div> : (
                        <div className="space-y-4">
                            {comments && comments.map(comment => (
                                <div key={comment.id} className="flex items-start gap-3">
                                    <Avatar><AvatarFallback>{comment.authorName.charAt(0)}</AvatarFallback></Avatar>
                                    <div>
                                        <p className="font-semibold">{comment.authorName}</p>
                                        <p className="text-sm text-muted-foreground">{comment.text}</p>
                                        <p className="text-xs text-muted-foreground mt-1">{comment.createdAt?.toDate().toLocaleString()}</p>
                                    </div>
                                </div>
                            ))}
                            {(!comments || comments.length === 0) && (
                                <p className="text-muted-foreground text-center py-8">No comments yet. Be the first!</p>
                            )}
                        </div>
                    )}
                </ScrollArea>
                {user && (
                    <div className="flex items-start space-x-4">
                        <Textarea placeholder="Write a comment..." value={newComment} onChange={(e) => setNewComment(e.target.value)} />
                        <Button onClick={handleCommentSubmit} disabled={!newComment.trim()}>Post</Button>
                    </div>
                )}
            </DialogContent>
        </Dialog>
    );
}

export default function LibraryPage() {
    const { user, isLoading: userLoading } = useUser();
    const firestore = useFirestore();

    const [queryTerm, setQueryTerm] = useState('');
    const [aiResults, setAiResults] = useState<AiResourceFinderSearchOutput | null>(null);
    const [isAiSearching, setIsAiSearching] = useState(false);
    const [isContributeOpen, setIsContributeOpen] = useState(false);
    const [commentingResource, setCommentingResource] = useState<FirestoreResource | null>(null);
    const [viewingResource, setViewingResource] = useState<FirestoreResource | null>(null);
    const { toast } = useToast();

    const resourcesQuery = useMemo(() => {
        if (!firestore) return null;
        return query(collection(firestore, 'resources'), orderBy('createdAt', 'desc'));
    }, [firestore]);

    const { data: firestoreResources, isLoading: resourcesLoading } = useCollection<FirestoreResource>(resourcesQuery);

    const allResources = useMemo(() => {
        if (!firestoreResources) return [];
        const aiResources = (aiResults?.resources || []).map((res, index) => ({
            ...res,
            id: `ai-${index}`,
            authorName: 'MAWA AI',
            likes: 0,
            createdAt: Timestamp.now()
        } as FirestoreResource));
        return [...(firestoreResources || []), ...aiResources];
    }, [firestoreResources, aiResults]);

    const filteredResources = useMemo(() => {
        if (!queryTerm.trim()) return allResources;
        return allResources.filter(r =>
            r.title.toLowerCase().includes(queryTerm.toLowerCase()) ||
            r.subject.toLowerCase().includes(queryTerm.toLowerCase()) ||
            r.description.toLowerCase().includes(queryTerm.toLowerCase())
        );
    }, [allResources, queryTerm]);

    const handleSearch = async () => {
        if (!user) {
            toast({ variant: 'destructive', title: 'Please log in to search.' });
            return;
        }
        setIsAiSearching(true);
        if (queryTerm.trim()) {
            const result = await aiResourceFinderSearch({ query: queryTerm });
            if (result.success) setAiResults(result.data);
            else toast({ variant: 'destructive', title: 'Search failed', description: result.error });
        } else {
            setAiResults(null);
        }
        setIsAiSearching(false);
    };

    const handleContribute = async (newResource: NewResourceType) => {
        if (!user || !firestore) {
            toast({ variant: 'destructive', title: 'Authentication Error', description: 'You must be logged in to contribute.' });
            return;
        }

        let fileDataUrl: string | undefined = undefined;
        let fileName: string | undefined = undefined;

        if (newResource.file) {
            fileDataUrl = await new Promise((resolve, reject) => {
                const reader = new FileReader();
                reader.onload = e => resolve(e.target?.result as string);
                reader.onerror = e => reject(e);
                reader.readAsDataURL(newResource.file!);
            });
            fileName = newResource.file.name;
        }

        // Build resource object and strip out any undefined fields
        const resourceData: Record<string, any> = {
            title: newResource.title,
            description: newResource.description,
            type: newResource.type,
            subject: newResource.subject,
            difficulty: newResource.difficulty,
            authorId: user.uid,
            authorName: user.displayName || 'Anonymous',
            createdAt: serverTimestamp(),
            likes: 0,
        };

        // Only add optional fields if they have actual values
        if (newResource.link) resourceData.link = newResource.link;
        if (newResource.content) resourceData.content = newResource.content;
        if (fileDataUrl) resourceData.fileDataUrl = fileDataUrl;
        if (fileName) resourceData.fileName = fileName;

        try {
            await addDoc(collection(firestore, 'resources'), resourceData);
            setIsContributeOpen(false);
            toast({ title: 'Contribution added!', description: `Thank you for adding "${newResource.title}".` });
        } catch (error: any) {
            toast({ variant: 'destructive', title: 'Contribution failed', description: error.message });
        }
    };

    const handleDownload = (resource: FirestoreResource) => {
        if (!resource.fileDataUrl || !resource.fileName) return;
        const a = document.createElement('a');
        a.href = resource.fileDataUrl;
        a.download = resource.fileName;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
    };

    const handleLike = async (resourceId: string) => {
        if (!user || !firestore) {
            toast({ variant: 'destructive', title: 'Please log in to like resources.' });
            return;
        }
        try {
            await updateDoc(doc(firestore, 'resources', resourceId), { likes: increment(1) });
        } catch (error: any) {
            toast({ variant: 'destructive', title: 'Failed to like', description: error.message });
        }
    };

    const handleShare = (resource: FirestoreResource) => {
        const link = resource.link || window.location.href;
        navigator.clipboard.writeText(link);
        toast({ title: 'Link Copied!', description: 'The resource link has been copied to your clipboard.' });
    };

    const isLoading = userLoading || resourcesLoading;

    if (!user && !userLoading) {
        return (
            <div className="container mx-auto p-4 flex flex-col items-center">
                <Card className="max-w-lg mx-auto mt-16">
                    <CardHeader>
                        <CardTitle>Log in to access the library</CardTitle>
                        <CardDescription>Join the community to share and find resources.</CardDescription>
                    </CardHeader>
                    <CardContent>
                        <Button asChild className="w-full"><Link href="/login">Log In or Sign Up</Link></Button>
                    </CardContent>
                </Card>
            </div>
        );
    }

    return (
        <div className="container mx-auto p-4 flex flex-col items-center">
            <ContributeModal isOpen={isContributeOpen} onOpenChange={setIsContributeOpen} onContribute={handleContribute} />
            <CommentDialog
                isOpen={!!commentingResource}
                onOpenChange={() => setCommentingResource(null)}
                resource={commentingResource}
                user={user}
            />

            {/* Blog viewer dialog with scrolling */}
            <Dialog open={!!viewingResource} onOpenChange={() => setViewingResource(null)}>
                <DialogContent className="max-w-4xl flex flex-col h-[90vh]">
                    <DialogHeader>
                        <DialogTitle>{viewingResource?.title}</DialogTitle>
                        <DialogDescription>
                            By {viewingResource?.authorName} on {viewingResource?.createdAt.toDate().toLocaleDateString()}
                        </DialogDescription>
                    </DialogHeader>
                    <ScrollArea className="flex-1 mt-4 pr-4">
                        <div className="prose dark:prose-invert pb-6 whitespace-pre-wrap">
                            {viewingResource?.content}
                        </div>
                    </ScrollArea>
                </DialogContent>
            </Dialog>

            <div className="text-center mb-8">
                <Library className="h-16 w-16 text-primary mx-auto mb-4" />
                <h1 className="text-4xl font-bold tracking-tight">Community Resource Library</h1>
                <p className="text-lg text-muted-foreground mt-2 max-w-2xl mx-auto">
                    Access a verified and organized collection of educational resources from the community.
                </p>
            </div>

            <div className="flex w-full max-w-xl items-center space-x-2 mb-8">
                <Input
                    type="text"
                    placeholder="Search for a topic..."
                    value={queryTerm}
                    onChange={(e) => setQueryTerm(e.target.value)}
                    onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
                    disabled={isAiSearching}
                />
                <Button onClick={handleSearch} disabled={isAiSearching || !user}>
                    {isAiSearching ? <Loader2 className="h-5 w-5 animate-spin" /> : <Search className="h-5 w-5" />}
                    <span className="sr-only">Search</span>
                </Button>
                <Button onClick={() => setIsContributeOpen(true)} disabled={!user}>
                    <PlusCircle className="mr-2 h-4 w-4" />
                    Contribute
                </Button>
            </div>

            {isLoading && <Loader2 className="mt-8 h-10 w-10 animate-spin text-primary" />}

            {!isLoading && filteredResources.length > 0 && (
                <div className="w-full max-w-4xl space-y-4">
                    {filteredResources.map((resource) => (
                        <Card key={resource.id} className="hover:shadow-md transition-shadow">
                            <CardHeader>
                                <div className="flex justify-between items-start">
                                    <div>
                                        <CardTitle className="text-xl">{resource.title}</CardTitle>
                                        <CardDescription>by {resource.authorName} on {resource.createdAt?.toDate().toLocaleDateString()}</CardDescription>
                                    </div>
                                    <div className="flex items-center gap-2 text-muted-foreground">
                                        {resourceIcons[resource.type] || <FileText className="h-5 w-5" />}
                                        <span className="text-sm">{resource.type}</span>
                                    </div>
                                </div>
                            </CardHeader>
                            <CardContent>
                                <p className="text-muted-foreground">{resource.description}</p>
                            </CardContent>
                            <CardFooter className="flex justify-between items-center">
                                <div className="flex gap-1 items-center">
                                    <Button variant="ghost" size="sm" onClick={() => handleLike(resource.id)} disabled={resource.id.startsWith('ai-') || !user}>
                                        <ThumbsUp className="mr-2 h-4 w-4" /> {resource.likes || 0}
                                    </Button>
                                    <Button variant="ghost" size="sm" onClick={() => setCommentingResource(resource)} disabled={resource.id.startsWith('ai-') || !user}>
                                        <MessageCircle className="mr-2 h-4 w-4" /> Comment
                                    </Button>
                                    <Button variant="ghost" size="sm" onClick={() => handleShare(resource)}>
                                        <Share2 className="mr-2 h-4 w-4" /> Share
                                    </Button>
                                </div>
                                <div className="flex items-center gap-2">
                                    <Badge variant="outline">{resource.difficulty}</Badge>
                                    {resource.type === 'Document' && resource.fileDataUrl ? (
                                        <Button onClick={() => handleDownload(resource)} variant="default" size="sm">
                                            <Download className="mr-2 h-4 w-4" />Download
                                        </Button>
                                    ) : resource.type === 'Blog' ? (
                                        <Button onClick={() => setViewingResource(resource)} variant="default" size="sm">Read Blog</Button>
                                    ) : resource.link ? (
                                        <Button asChild variant="default" size="sm">
                                            <Link href={resource.link} target="_blank" rel="noopener noreferrer">Go to Resource</Link>
                                        </Button>
                                    ) : null}
                                </div>
                            </CardFooter>
                        </Card>
                    ))}
                </div>
            )}
            {!isLoading && user && queryTerm && filteredResources.length === 0 && (
                <p className="text-center text-muted-foreground mt-8">No resources found for "{queryTerm}".</p>
            )}
            {!isLoading && user && !queryTerm && allResources.length === 0 && (
                <p className="text-xs text-muted-foreground mt-8">The library is empty. Contribute a resource to get started!</p>
            )}
        </div>
    );
}