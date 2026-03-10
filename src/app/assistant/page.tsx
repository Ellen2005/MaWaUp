'use client';

import { useState } from 'react';
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
} from '@/components/ui/carousel';
import { Loader2, Sparkles, Wand2 } from 'lucide-react';
import {
  mawaAssistantSummarizeExplain,
  MawaAssistantSummarizeExplainOutput,
} from '@/ai/flows/mawa-assistant-summarize-explain';
import {
  mawaAssistantProblemSolve,
  MawaAssistantProblemSolveOutput,
} from '@/ai/flows/mawa-assistant-problem-solve';
import {
  mawaAssistantGenerateFlashcards,
  MawaAssistantGenerateFlashcardsOutput,
} from '@/ai/flows/mawa-assistant-generate-flashcards';
import { useToast } from '@/hooks/use-toast';

function SummarizeAndExplainTab() {
  const [lectureContent, setLectureContent] = useState('');
  const [result, setResult] = useState<MawaAssistantSummarizeExplainOutput | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const { toast } = useToast();

  const handleSubmit = async () => {
    if (!lectureContent.trim()) {
      toast({
        variant: 'destructive',
        title: 'Content is required',
        description: 'Please paste some material to summarize and explain.',
      });
      return;
    }
    setIsLoading(true);
    setResult(null);
    try {
      const output = await mawaAssistantSummarizeExplain({ lectureContent });
      setResult(output);
    } catch (error) {
      console.error('Error in Summarize & Explain:', error);
      toast({
        variant: 'destructive',
        title: 'An error occurred',
        description: 'Failed to get summary and explanation from AI.',
      });
    }
    setIsLoading(false);
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>Summarize & Explain</CardTitle>
        <CardDescription>
          Paste any text from your lectures or notes, and MAWA will provide a concise summary and explain the tricky parts.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="grid w-full gap-1.5">
          <Label htmlFor="lecture-content-summarize">Lecture Material</Label>
          <Textarea
            id="lecture-content-summarize"
            placeholder="Paste your content here..."
            value={lectureContent}
            onChange={(e) => setLectureContent(e.target.value)}
            rows={8}
            disabled={isLoading}
          />
        </div>
        <Button onClick={handleSubmit} disabled={isLoading}>
          {isLoading ? (
            <><Loader2 className="mr-2 h-4 w-4 animate-spin" /> Analyzing...</>
          ) : (
            <><Sparkles className="mr-2 h-4 w-4" /> Generate</>
          )}
        </Button>
      </CardContent>
      {result && (
        <CardFooter className="flex flex-col gap-4 items-start">
          <Card className="w-full">
            <CardHeader><CardTitle>Summary</CardTitle></CardHeader>
            <CardContent><p className="text-sm text-muted-foreground">{result.summary}</p></CardContent>
          </Card>
          <Card className="w-full">
            <CardHeader><CardTitle>Explanation of Difficult Topics</CardTitle></CardHeader>
            <CardContent><p className="text-sm text-muted-foreground">{result.explanationOfDifficultTopics}</p></CardContent>
          </Card>
        </CardFooter>
      )}
    </Card>
  );
}

function ProblemSolverTab() {
  const [problemDescription, setProblemDescription] = useState('');
  const [result, setResult] = useState<MawaAssistantProblemSolveOutput | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const { toast } = useToast();

  const handleSubmit = async () => {
    if (!problemDescription.trim()) {
      toast({
        variant: 'destructive',
        title: 'Problem is required',
        description: 'Please describe the problem you need help with.',
      });
      return;
    }
    setIsLoading(true);
    setResult(null);
    try {
      const output = await mawaAssistantProblemSolve({ problemDescription });
      setResult(output);
    } catch (error) {
      console.error('Error in Problem Solver:', error);
      toast({
        variant: 'destructive',
        title: 'An error occurred',
        description: 'Failed to get a solution from AI.',
      });
    }
    setIsLoading(false);
  };
  
  return (
    <Card>
      <CardHeader>
        <CardTitle>Step-by-Step Problem Solver</CardTitle>
        <CardDescription>
          Stuck on a problem? Describe it below and get a guided, step-by-step explanation to help you understand the solution.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="grid w-full gap-1.5">
          <Label htmlFor="problem-description">Problem Description</Label>
          <Textarea
            id="problem-description"
            placeholder="e.g., 'How do I solve for x in 2x + 5 = 15?'"
            value={problemDescription}
            onChange={(e) => setProblemDescription(e.target.value)}
            rows={5}
            disabled={isLoading}
          />
        </div>
        <Button onClick={handleSubmit} disabled={isLoading}>
          {isLoading ? (
            <><Loader2 className="mr-2 h-4 w-4 animate-spin" /> Thinking...</>
          ) : (
            <><Wand2 className="mr-2 h-4 w-4" /> Solve</>
          )}
        </Button>
      </CardContent>
      {result && (
        <CardFooter>
          <Card className="w-full">
            <CardHeader><CardTitle>Guided Solution</CardTitle></CardHeader>
            <CardContent><p className="text-sm text-muted-foreground whitespace-pre-wrap">{result.explanation}</p></CardContent>
          </Card>
        </CardFooter>
      )}
    </Card>
  );
}

function Flashcard({ front, back }: { front: string; back: string }) {
    const [isFlipped, setIsFlipped] = useState(false);
  
    return (
      <div
        className="relative w-full h-64 cursor-pointer group"
        onClick={() => setIsFlipped(!isFlipped)}
        style={{ perspective: '1000px' }}
      >
        <div
          className={`relative w-full h-full text-center transition-transform duration-700 transform-style-3d ${isFlipped ? 'rotate-y-180' : ''}`}
        >
          <div className="absolute w-full h-full backface-hidden">
            <Card className="w-full h-full flex flex-col justify-center items-center">
              <CardHeader><CardTitle>Front</CardTitle></CardHeader>
              <CardContent><p className="text-center">{front}</p></CardContent>
            </Card>
          </div>
          <div className="absolute w-full h-full backface-hidden rotate-y-180">
            <Card className="w-full h-full flex flex-col justify-center items-center">
              <CardHeader><CardTitle>Back</CardTitle></CardHeader>
              <CardContent><p className="text-center">{back}</p></CardContent>
            </Card>
          </div>
        </div>
      </div>
    );
  }

function FlashcardGeneratorTab() {
  const [lectureMaterialText, setLectureMaterialText] = useState('');
  const [result, setResult] = useState<MawaAssistantGenerateFlashcardsOutput | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const { toast } = useToast();

  const handleSubmit = async () => {
    if (!lectureMaterialText.trim()) {
      toast({
        variant: 'destructive',
        title: 'Material is required',
        description: 'Please paste some material to generate flashcards from.',
      });
      return;
    }
    setIsLoading(true);
    setResult(null);
    try {
      const output = await mawaAssistantGenerateFlashcards({ lectureMaterialText });
      setResult(output);
    } catch (error) {
      console.error('Error generating flashcards:', error);
      toast({
        variant: 'destructive',
        title: 'An error occurred',
        description: 'Failed to generate flashcards.',
      });
    }
    setIsLoading(false);
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>Flashcard Generator</CardTitle>
        <CardDescription>
          Turn your notes into interactive flashcards. Paste your material and let MAWA create a study set for you.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="grid w-full gap-1.5">
          <Label htmlFor="lecture-material-flashcards">Lecture Material</Label>
          <Textarea
            id="lecture-material-flashcards"
            placeholder="Paste your notes or any text here..."
            value={lectureMaterialText}
            onChange={(e) => setLectureMaterialText(e.target.value)}
            rows={8}
            disabled={isLoading}
          />
        </div>
        <Button onClick={handleSubmit} disabled={isLoading}>
          {isLoading ? (
            <><Loader2 className="mr-2 h-4 w-4 animate-spin" /> Generating...</>
          ) : (
            <><Sparkles className="mr-2 h-4 w-4" /> Create Flashcards</>
          )}
        </Button>
      </CardContent>
      {result && result.length > 0 && (
        <CardFooter className="flex-col items-center">
            <p className="text-sm text-muted-foreground mb-4">Generated {result.length} flashcards. Click to flip.</p>
            <Carousel className="w-full max-w-md">
                <CarouselContent>
                    {result.map((flashcard, index) => (
                    <CarouselItem key={index}>
                        <div className="p-1">
                            <Flashcard front={flashcard.front} back={flashcard.back} />
                        </div>
                    </CarouselItem>
                    ))}
                </CarouselContent>
                <CarouselPrevious />
                <CarouselNext />
            </Carousel>
        </CardFooter>
      )}
    </Card>
  );
}

export default function AssistantPage() {
  return (
    <div className="flex flex-col items-center p-4 w-full">
      <div className="text-center mb-8">
        <h1 className="text-4xl font-bold tracking-tight">MAWA Assistant</h1>
        <p className="text-lg text-muted-foreground mt-2 max-w-2xl mx-auto">
          Your personal AI tutor for explanations, problem-solving, and study material creation.
        </p>
      </div>
      <Tabs defaultValue="summarize" className="w-full max-w-3xl">
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="summarize">Summarize & Explain</TabsTrigger>
          <TabsTrigger value="solve">Solve Problem</TabsTrigger>
          <TabsTrigger value="flashcards">Generate Flashcards</TabsTrigger>
        </TabsList>
        <TabsContent value="summarize">
          <SummarizeAndExplainTab />
        </TabsContent>
        <TabsContent value="solve">
          <ProblemSolverTab />
        </TabsContent>
        <TabsContent value="flashcards">
          <FlashcardGeneratorTab />
        </TabsContent>
      </Tabs>
      <style jsx global>{`
        .transform-style-3d {
          transform-style: preserve-3d;
        }
        .rotate-y-180 {
          transform: rotateY(180deg);
        }
        .backface-hidden {
          -webkit-backface-visibility: hidden;
          backface-visibility: hidden;
        }
      `}</style>
    </div>
  );
}
