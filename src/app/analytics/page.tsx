'use client';

import { useState } from 'react';
import { Card, CardHeader, CardTitle, CardContent, CardDescription, CardFooter } from "@/components/ui/card";
import { AreaChart, Lightbulb, TrendingUp } from "lucide-react";
import { Button } from '@/components/ui/button';
import { useToast } from '@/hooks/use-toast';
import { 
    aiKnowledgeGapRecommend, 
    AIAknowledgeGapRecommendInput,
    AIAknowledgeGapRecommendOutput
} from '@/ai/flows/ai-knowledge-gap-recommend';
import { Loader2 } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';


const mockData: AIAknowledgeGapRecommendInput = {
    quizResults: [
        { topic: 'Calculus I', score: 85 },
        { topic: 'Linear Algebra', score: 92 },
        { topic: 'Data Structures', score: 65 },
        { topic: 'Algorithms', score: 70 },
        { topic: 'Modern Physics', score: 95 },
    ],
    assignmentScores: [
        { topic: 'Calculus I', score: 90 },
        { topic: 'Linear Algebra', score: 88 },
        { topic: 'Data Structures', score: 72 },
        { topic: 'Algorithms', score: 68 },
        { topic: 'Modern Physics', score: 91 },
    ],
    studyTimePerTopic: [
        { topic: 'Calculus I', hours: 10 },
        { topic: 'Linear Algebra', hours: 8 },
        { topic: 'Data Structures', hours: 5 },
        { topic: 'Algorithms', hours: 6 },
        { topic: 'Modern Physics', hours: 12 },
    ]
};

export default function AnalyticsPage() {
    const [recommendations, setRecommendations] = useState<AIAknowledgeGapRecommendOutput | null>(null);
    const [isLoading, setIsLoading] = useState(false);
    const { toast } = useToast();

    const handleAnalysis = async () => {
        setIsLoading(true);
        setRecommendations(null);
        try {
            const output = await aiKnowledgeGapRecommend(mockData);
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
                        <CardDescription>Here's a snapshot of your recent academic performance. This data will be used to generate insights.</CardDescription>
                    </CardHeader>
                    <CardContent>
                        <h4 className="font-semibold mb-2">Quiz & Assignment Scores</h4>
                        <Table>
                            <TableHeader>
                                <TableRow>
                                    <TableHead>Topic</TableHead>
                                    <TableHead>Quiz Score</TableHead>
                                    <TableHead>Assignment Score</TableHead>
                                    <TableHead>Study Hours</TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {mockData.quizResults.map((quiz, index) => {
                                    const assignment = mockData.assignmentScores[index];
                                    const studyTime = mockData.studyTimePerTopic ? mockData.studyTimePerTopic[index] : { hours: 'N/A' };
                                    return (
                                        <TableRow key={quiz.topic}>
                                            <TableCell className="font-medium">{quiz.topic}</TableCell>
                                            <TableCell>{quiz.score}%</TableCell>
                                            <TableCell>{assignment.score}%</TableCell>
                                            <TableCell>{studyTime.hours}</TableCell>
                                        </TableRow>
                                    );
                                })}
                            </TableBody>
                        </Table>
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
                         <Button onClick={handleAnalysis} disabled={isLoading} className="w-full">
                            {isLoading ? <><Loader2 className="mr-2 h-4 w-4 animate-spin" /> Analyzing...</> : "Analyze My Performance"}
                        </Button>
                    </CardFooter>
                </Card>
            </div>
        </div>
    );
}
