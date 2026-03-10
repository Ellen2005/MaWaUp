'use client';

import { useState } from 'react';
import { aiResourceFinderSearch, AiResourceFinderSearchOutput, AiResourceFinderSearchInput } from '@/ai/flows/ai-resource-finder-search';
import { useToast } from '@/hooks/use-toast';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Loader2, Search, Library, Book, FileText, Video, Puzzle, FlaskConical, ThumbsUp, MessageCircle, Share2, PlusCircle, Link as LinkIcon, Edit } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import Link from 'next/link';
import { ContributeModal } from './contribute-modal';
import type { Resource } from './contribute-modal';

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

type DisplayResource = Omit<Resource, 'file'> & {
    file?: File;
    link: string;
};

export default function LibraryPage() {
    const [query, setQuery] = useState('');
    const [results, setResults] = useState<AiResourceFinderSearchOutput | null>(null);
    const [contributedResources, setContributedResources] = useState<DisplayResource[]>([]);
    const [isLoading, setIsLoading] = useState(false);
    const [isContributeOpen, setIsContributeOpen] = useState(false);
    const { toast } = useToast();

    const handleSearch = async () => {
        if (!query.trim()) {
            toast({
                variant: 'destructive',
                title: 'Search query is required',
                description: 'Please enter what you want to learn about.',
            });
            return;
        }
        setIsLoading(true);
        setResults(null);
        try {
            const output = await aiResourceFinderSearch({ query });
            setResults(output);
        } catch (error) {
            console.error('Error searching resources:', error);
            toast({
                variant: 'destructive',
                title: 'An error occurred',
                description: 'Failed to search for resources. Please try again.',
            });
        }
        setIsLoading(false);
    };

    const handleContribute = (newResource: Resource) => {
        const resourceToDisplay: DisplayResource = {
            ...newResource,
            link: newResource.link || '#', // Ensure link is a string
        };
        setContributedResources(prev => [resourceToDisplay, ...prev]);
        setIsContributeOpen(false);
        toast({
            title: 'Contribution added!',
            description: `Thank you for adding "${newResource.title}" to the library.`,
        });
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

    const allResources = [...contributedResources, ...(results?.resources || [])];

    return (
        <div className="container mx-auto p-4 flex flex-col items-center">
             <ContributeModal 
                isOpen={isContributeOpen} 
                onOpenChange={setIsContributeOpen}
                onContribute={handleContribute}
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
                    placeholder="Search for a topic, e.g., 'Quantum Physics'"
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

            {allResources.length > 0 && (
                <div className="w-full max-w-4xl space-y-4">
                    {allResources.map((resource, index) => (
                        <Card key={index} className="hover:shadow-md transition-shadow">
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
                            <CardFooter className="flex justify-between">
                                <div className="flex gap-2 items-center">
                                    <Button variant="ghost" size="sm" onClick={() => toast({title: 'Liked!'})}><ThumbsUp className="mr-2 h-4 w-4" /> Like</Button>
                                    <Button variant="ghost" size="sm" onClick={() => toast({title: 'Comments coming soon!'})}><MessageCircle className="mr-2 h-4 w-4" /> Comment</Button>
                                    <Button variant="ghost" size="sm" onClick={() => toast({title: 'Shared!'})}><Share2 className="mr-2 h-4 w-4" /> Share</Button>
                                </div>
                                <div className="flex items-center gap-2">
                                    <Badge variant="outline">{resource.difficulty}</Badge>
                                    {resource.type === 'Document' && resource.file ? (
                                        <Button onClick={() => handleDownload(resource.file!)} variant="link" className="px-0 text-primary font-semibold">Download</Button>
                                    ) : (
                                        <Button asChild variant="link" className="px-0 text-primary font-semibold">
                                            <Link href={resource.link} target="_blank" rel="noopener noreferrer">Go to Resource</Link>
                                        </Button>
                                    )}
                                </div>
                            </CardFooter>
                        </Card>
                    ))}
                </div>
            )}
             {!isLoading && allResources.length === 0 && results && (
                <p className="text-center text-muted-foreground mt-8">No resources found for your query.</p>
             )}
        </div>
    );
}
