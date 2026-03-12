'use client';

import { useState, useMemo } from 'react';
import { Card, CardHeader, CardTitle, CardContent, CardDescription, CardFooter } from "@/components/ui/card";
import { AreaChart, Lightbulb, TrendingUp, Loader2 } from "lucide-react";
import { Button } from '@/components/ui/button';
import { useToast } from '@/hooks/use-toast';
import { 
    aiKnowledgeGapRecommend, 
    AIAknowledgeGapRecommendInput,
    AIAknowledgeGapRecommendOutput
} from '@/ai/flows/ai-knowledge-gap-recommend';
import { Badge } from '@/components/ui/badge';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { useUser, useFirestore, useCollection } from '@/firebase';
import { collection, query } from 'firebase/firestore';
import Link from 'next/link';

type QuizResult = {
    topic: string;
    score: number;
};

export default function AnalyticsPage() {
    const { user, isLoading: isUserLoading } = useUser();
    const firestore = useFirestore();
    const [recommendations, setRecommendations] = useState<AIAknowledgeGapRecommendOutput | null>(null);
    const [isLoading, setIsLoading] = useState(false);
    const { toast } = useToast();

    const quizResultsQuery = useMemo(() => {
        if (!user || !firestore) return null;
        return query(collection(firestore, 'users', user.uid, 'quizResults'));
    }, [user, firestore]);

    const { data: quizResults, isLoading: isQuizResultsLoading } = useCollection<QuizResult>(quizResultsQuery);

    const performanceData: AIAknowledgeGapRecommendInput | null = useMemo(() => {
        if (!quizResults || quizResults.length === 0) return null;

        // Convert Firestore data to plain objects before passing to the AI flow
        const plainQuizResults = quizResults.map(qr => ({
            topic: qr.topic,
            score: qr.score,
        }));
        
        // This is a simplified mapping. A real app might have separate assignment scores.
        const plainAssignmentScores = quizResults.map(qr => ({
            topic: `${qr.topic} (Assignment)`,
            score: Math.max(0, qr.score - 5),
        }));

        return {
            quizResults: plainQuizResults,
            assignmentScores: plainAssignmentScores,
        };
    }, [quizResults]);

    const handleAnalysis = async () => {
        if (!performanceData) {
            toast({
                variant: 'destructive',
                title: 'Not enough data',
                description: 'Complete some quizzes to get personalized recommendations.',
            });
            return;
        }
        setIsLoading(true);
        setRecommendations(null);
        try {
            const output = await aiKnowledgeGapRecommend(performanceData);
            setRecommendations(output);
        } catch (error) {
            console.error('Error getting recommendations:', error);
            toast({
                variant: 'destructive',
                title: 'An error occurred',
                description: 'Failed to get AI-powered recommendations.',
            });
        }
        setIsLoading(false);
    };
    
    if (isUserLoading) {
        return <div className="flex h-full w-full items-center justify-center"><Loader2 className="h-10 w-10 animate-spin"/></div>
    }

    if (!user) {
        return (
            <div className="flex h-full w-full items-center justify-center">
                 <Card className="max-w-md text-center">
                     <CardHeader>
                        <CardTitle>Access Your Analytics</CardTitle>
                     </CardHeader>
                    <CardContent>
                        <p>Log in to track your performance and get AI-powered insights.</p>
                        <Button asChild className="mt-4"><Link href="/login">Log In</Link></Button>
                    </CardContent>
                </Card>
            </div>
        )
    }

    return (
        <div className="container mx-auto p-4">
            <div className="text-center mb-8">
                <AreaChart className="h-16 w-16 text-primary mx-auto mb-4" />
                <h1 className="text-4xl font-bold tracking-tight">Personal Progress Analytics</h1>
                <p className="text-lg text-muted-foreground mt-2 max-w-2xl mx-auto">
                    Track your performance and get AI-powered recommendations to fill your knowledge gaps.
                </p>
            </div>
            
            <div className="grid md:grid-cols-2 gap-6">
                <Card>
                    <CardHeader>
                        <CardTitle className="flex items-center gap-2">
                            <TrendingUp /> Your Performance Data
                        </CardTitle>
                        <CardDescription>Here's a snapshot of your recent quiz performance. This data will be used to generate insights.</CardDescription>
                    </CardHeader>
                    <CardContent>
                        <h4 className="font-semibold mb-2">Quiz Scores</h4>
                        {isQuizResultsLoading ? <Loader2 className="animate-spin" /> : 
                        quizResults && quizResults.length > 0 ? (
                            <Table>
                                <TableHeader>
                                    <TableRow>
                                        <TableHead>Topic</TableHead>
                                        <TableHead>Score</TableHead>
                                    </TableRow>
                                </TableHeader>
                                <TableBody>
                                    {quizResults.map((result, index) => (
                                        <TableRow key={index}>
                                            <TableCell className="font-medium">{result.topic}</TableCell>
                                            <TableCell>{result.score}%</TableCell>
                                        </TableRow>
                                    ))}
                                </TableBody>
                            </Table>
                        ) : (
                            <p className="text-muted-foreground text-center py-8">No quiz data yet. Take a quiz to see your results!</p>
                        )}
                    </CardContent>
                </Card>

                <Card>
                    <CardHeader>
                        <CardTitle className="flex items-center gap-2">
                           <Lightbulb /> AI Recommendations
                        </CardTitle>
                        <CardDescription>Click the button below to analyze your performance and get personalized recommendations.</CardDescription>
                    </CardHeader>
                    <CardContent className="flex flex-col items-center justify-center min-h-[200px]">
                        {!recommendations && !isLoading && (
                             <p className="text-muted-foreground text-center">Your recommendations will appear here.</p>
                        )}
                        {isLoading && <Loader2 className="h-10 w-10 animate-spin text-primary" />}
                        {recommendations && (
                            <div className="space-y-4 text-left w-full">
                                <div>
                                    <h4 className="font-semibold mb-2">Identified Knowledge Gaps:</h4>
                                    <div className="flex flex-wrap gap-2">
                                        {recommendations.knowledgeGaps.map(gap => <Badge key={gap} variant="destructive">{gap}</Badge>)}
                                    </div>
                                </div>
                                <div>
                                    <h4 className="font-semibold mb-2">Revision Suggestions:</h4>
                                    <ul className="list-disc pl-5 space-y-1 text-muted-foreground">
                                        {recommendations.recommendations.map((rec, i) => <li key={i}>{rec}</li>)}
                                    </ul>
                                </div>
                            </div>
                        )}
                    </CardContent>
                    <CardFooter>
                         <Button onClick={handleAnalysis} disabled={isLoading || !performanceData || (performanceData.quizResults && performanceData.quizResults.length === 0)} className="w-full">
                            {isLoading ? <><Loader2 className="mr-2 h-4 w-4 animate-spin" /> Analyzing...</> : "Analyze My Performance"}
                        </Button>
                    </CardFooter>
                </Card>
            </div>
        </div>
    );
}
