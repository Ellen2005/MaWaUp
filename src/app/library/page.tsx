'use client';

import { useState } from 'react';
import { aiResourceFinderSearch, AiResourceFinderSearchOutput } from '@/ai/flows/ai-resource-finder-search';
import { useToast } from '@/hooks/use-toast';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Loader2, Search, Library, Book, FileText, Video, Puzzle, FlaskConical } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import Link from 'next/link';

const resourceIcons: Record<string, React.ReactNode> = {
    Book: <Book className="h-5 w-5" />,
    Article: <FileText className="h-5 w-5" />,
    'Video Lecture': <Video className="h-5 w-5" />,
    Flashcards: <Puzzle className="h-5 w-5" />,
    Quiz: <Puzzle className="h-5 w-5" />,
    Tool: <FlaskConical className="h-5 w-5" />,
};

export default function LibraryPage() {
    const [query, setQuery] = useState('');
    const [results, setResults] = useState<AiResourceFinderSearchOutput | null>(null);
    const [isLoading, setIsLoading] = useState(false);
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

    return (
        <div className="container mx-auto p-4 flex flex-col items-center">
            <div className="text-center mb-8">
                <Library className="h-16 w-16 text-primary mx-auto mb-4" />
                <h1 className="text-4xl font-bold tracking-tight">Community Resource Library</h1>
                <p className="text-lg text-muted-foreground mt-2 max-w-2xl mx-auto">
                    Access a verified and organized collection of educational resources from the community.
                </p>
            </div>

            <div className="flex w-full max-w-lg items-center space-x-2 mb-8">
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
            </div>

            {isLoading && <Loader2 className="mt-8 h-10 w-10 animate-spin text-primary" />}

            {results && (
                <div className="w-full max-w-4xl space-y-4">
                    {results.resources.length > 0 ? (
                        results.resources.map((resource, index) => (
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
                                    <div className="flex gap-2 mt-4">
                                        <Badge variant="outline">{resource.difficulty}</Badge>
                                    </div>
                                </CardContent>
                                <CardFooter>
                                    <Button asChild variant="link" className="px-0 text-primary font-semibold">
                                        {/* Using a placeholder link since it's hypothetical */}
                                        <Link href="#">Go to Resource</Link>
                                    </Button>
                                </CardFooter>
                            </Card>
                        ))
                    ) : (
                        <p className="text-center text-muted-foreground mt-8">No resources found for your query.</p>
                    )}
                </div>
            )}
        </div>
    );
}
