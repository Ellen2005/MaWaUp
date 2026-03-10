'use client';

import { useState, useMemo } from 'react';
import { aiResourceFinderSearch, AiResourceFinderSearchOutput } from '@/ai/flows/ai-resource-finder-search';
import { useToast } from '@/hooks/use-toast';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Loader2, Search, Library, Book, FileText, Video, Puzzle, FlaskConical, ThumbsUp, MessageCircle, Share2, PlusCircle, Link as LinkIcon, Edit } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import Link from 'next/link';
import { ContributeModal, Resource } from './contribute-modal';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from '@/components/ui/dialog';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Textarea } from '@/components/ui/textarea';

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

type DisplayResource = Omit<Resource, 'file' | 'content'> & {
    id: string;
    file?: File;
    link: string;
    content?: string;
};

type Comment = {
    id: number;
    user: string;
    text: string;
    avatar: string;
};

function CommentDialog({ isOpen, onOpenChange, resource, comments, onAddComment }: { isOpen: boolean; onOpenChange: (isOpen: boolean) => void; resource: DisplayResource | null; comments: Comment[]; onAddComment: (comment: string) => void; }) {
    const [newComment, setNewComment] = useState('');

    if (!resource) return null;

    const handleCommentSubmit = () => {
        if (newComment.trim()) {
            onAddComment(newComment);
            setNewComment('');
        }
    };

    return (
        <Dialog open={isOpen} onOpenChange={onOpenChange}>
            <DialogContent className="sm:max-w-2xl">
                <DialogHeader>
                    <DialogTitle>Comments on "{resource.title}"</DialogTitle>
                    <DialogDescription>Read what the community is saying and share your thoughts.</DialogDescription>
                </DialogHeader>
                <ScrollArea className="h-72 my-4 pr-6">
                    <div className="space-y-4">
                        {comments.map(comment => (
                            <div key={comment.id} className="flex items-start gap-3">
                                <Avatar>
                                    <AvatarFallback>{comment.user.charAt(0)}</AvatarFallback>
                                </Avatar>
                                <div>
                                    <p className="font-semibold">{comment.user}</p>
                                    <p className="text-sm text-muted-foreground">{comment.text}</p>
                                </div>
                            </div>
                        ))}
                        {comments.length === 0 && <p className="text-muted-foreground text-center py-8">No comments yet. Be the first to share your thoughts!</p>}
                    </div>
                </ScrollArea>
                <div className="flex items-start space-x-4">
                    <Textarea placeholder="Write a comment..." value={newComment} onChange={(e) => setNewComment(e.target.value)} />
                    <Button onClick={handleCommentSubmit} disabled={!newComment.trim()}>Post</Button>
                </div>
            </DialogContent>
        </Dialog>
    );
}

export default function LibraryPage() {
    const [query, setQuery] = useState('');
    const [results, setResults] = useState<AiResourceFinderSearchOutput | null>(null);
    const [contributedResources, setContributedResources] = useState<DisplayResource[]>([]);
    const [isLoading, setIsLoading] = useState(false);
    const [isContributeOpen, setIsContributeOpen] = useState(false);
    
    const [interactions, setInteractions] = useState<{[key: string]: { likes: number; comments: Comment[] }}>({});
    const [commentingResource, setCommentingResource] = useState<DisplayResource | null>(null);
    
    const { toast } = useToast();

    const allResources = useMemo(() => {
        const aiResources = (results?.resources || []).map((res, index) => ({
            ...res,
            id: `ai-${index}`,
        }));
        return [...contributedResources, ...aiResources];
    }, [contributedResources, results]);

    const filteredResources = useMemo(() => {
        if (!query.trim()) return allResources;
        return allResources.filter(r => 
            r.title.toLowerCase().includes(query.toLowerCase()) ||
            r.subject.toLowerCase().includes(query.toLowerCase()) ||
            r.description.toLowerCase().includes(query.toLowerCase())
        );
    }, [allResources, query]);

    const handleSearch = async () => {
        setIsLoading(true);
        if (query.trim()) {
            const result = await aiResourceFinderSearch({ query });
            if (result.success) setResults(result.data);
            else toast({ variant: 'destructive', title: 'Search failed', description: result.error });
        } else {
            setResults(null);
        }
        setIsLoading(false);
    };

    const handleContribute = (newResource: Resource) => {
        const id = `user-${Date.now()}`;
        const resourceToDisplay: DisplayResource = { ...newResource, id, link: newResource.link || '#' };
        setContributedResources(prev => [resourceToDisplay, ...prev]);
        setInteractions(prev => ({...prev, [id]: { likes: 0, comments: [] }}));
        setIsContributeOpen(false);
        toast({ title: 'Contribution added!', description: `Thank you for adding "${newResource.title}".` });
    };
    
    const handleDownload = (file: File) => {
        const url = URL.createObjectURL(file);
        const a = document.createElement('a');
        a.href = url;
        a.download = file.name;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
    };

    const handleLike = (resourceId: string) => {
        setInteractions(prev => ({
            ...prev,
            [resourceId]: {
                likes: (prev[resourceId]?.likes || 0) + 1,
                comments: prev[resourceId]?.comments || [],
            }
        }));
    };

    const handleAddComment = (resourceId: string, commentText: string) => {
        const newComment: Comment = { id: Date.now(), user: 'You', text: commentText, avatar: 'Y' };
        setInteractions(prev => ({
            ...prev,
            [resourceId]: {
                likes: prev[resourceId]?.likes || 0,
                comments: [...(prev[resourceId]?.comments || []), newComment],
            }
        }));
    };
    
    const handleShare = (resource: DisplayResource) => {
        const link = resource.link || window.location.href;
        navigator.clipboard.writeText(link);
        toast({ title: 'Link Copied!', description: 'The resource link has been copied to your clipboard.' });
    };

    return (
        <div className="container mx-auto p-4 flex flex-col items-center">
            <ContributeModal isOpen={isContributeOpen} onOpenChange={setIsContributeOpen} onContribute={handleContribute} />
            <CommentDialog 
                isOpen={!!commentingResource}
                onOpenChange={() => setCommentingResource(null)}
                resource={commentingResource}
                comments={commentingResource ? interactions[commentingResource.id]?.comments || [] : []}
                onAddComment={(text) => handleAddComment(commentingResource!.id, text)}
            />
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
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
                    disabled={isLoading}
                />
                <Button onClick={handleSearch} disabled={isLoading}>
                    {isLoading ? <Loader2 className="h-5 w-5 animate-spin" /> : <Search className="h-5 w-5" />}
                    <span className="sr-only">Search</span>
                </Button>
                <Button onClick={() => setIsContributeOpen(true)}>
                    <PlusCircle className="mr-2 h-4 w-4"/>
                    Contribute
                </Button>
            </div>

            {isLoading && <Loader2 className="mt-8 h-10 w-10 animate-spin text-primary" />}

            {filteredResources.length > 0 && (
                <div className="w-full max-w-4xl space-y-4">
                    {filteredResources.map((resource) => (
                        <Card key={resource.id} className="hover:shadow-md transition-shadow">
                            <CardHeader>
                                <div className="flex justify-between items-start">
                                    <div>
                                        <CardTitle className="text-xl">{resource.title}</CardTitle>
                                        <CardDescription>{resource.subject}</CardDescription>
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
                                    <Button variant="ghost" size="sm" onClick={() => handleLike(resource.id)}>
                                        <ThumbsUp className="mr-2 h-4 w-4" /> {interactions[resource.id]?.likes || 0}
                                    </Button>
                                    <Button variant="ghost" size="sm" onClick={() => setCommentingResource(resource)}>
                                        <MessageCircle className="mr-2 h-4 w-4" /> {interactions[resource.id]?.comments?.length || 0}
                                    </Button>
                                    <Button variant="ghost" size="sm" onClick={() => handleShare(resource)}>
                                        <Share2 className="mr-2 h-4 w-4" /> Share
                                    </Button>
                                </div>
                                <div className="flex items-center gap-2">
                                    <Badge variant="outline">{resource.difficulty}</Badge>
                                    {resource.type === 'Document' && resource.file ? (
                                        <Button onClick={() => handleDownload(resource.file!)} variant="default" size="sm">Download</Button>
                                    ) : (
                                        <Button asChild variant="default" size="sm">
                                            <Link href={resource.link} target="_blank" rel="noopener noreferrer">Go to Resource</Link>
                                        </Button>
                                    )}
                                </div>
                            </CardFooter>
                        </Card>
                    ))}
                </div>
            )}
             {!isLoading && query && filteredResources.length === 0 && (
                <p className="text-center text-muted-foreground mt-8">No resources found for your query "{query}".</p>
             )}
             {!isLoading && !query && filteredResources.length === 0 && (
                <p className="text-center text-muted-foreground mt-8">The library is empty. Contribute a resource to get started!</p>
             )}
        </div>
    );
}
