'use client';

import { useState, ChangeEvent, useRef, useEffect } from 'react';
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
import { Input } from '@/components/ui/input';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from '@/components/ui/dialog';
import { Alert, AlertTitle, AlertDescription } from '@/components/ui/alert';
import {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
} from '@/components/ui/carousel';
import { Loader2, Sparkles, Wand2, Upload, FileText, Bot, Camera, PanelLeft, Map, ListOrdered } from 'lucide-react';
import {
  mawaAssistantSummarizeExplain,
  MawaAssistantSummarizeExplainOutput,
} from '@/ai/flows/mawa-assistant-summarize-explain';
import {
  mawaAssistantProblemSolve,
  MawaAssistantProblemSolveResult,
} from '@/ai/flows/mawa-assistant-problem-solve';
import {
  mawaAssistantGenerateFlashcards,
  MawaAssistantGenerateFlashcardsOutput,
} from '@/ai/flows/mawa-assistant-generate-flashcards';
import { mawaChatbot } from '@/ai/flows/mawa-chatbot';
import {
  knowledgePathFinder,
  KnowledgePathFinderOutput,
} from '@/ai/flows/knowledge-path-finder';
import { useToast } from '@/hooks/use-toast';
import { MawaChatbot, Message } from './mawa-chatbot';
import { ChatHistorySidebar, ChatManager } from './chat-history-sidebar';
import { useLocalStorage } from '@/hooks/use-local-storage';
import { ScrollArea } from '@/components/ui/scroll-area';

const initialChats: ChatManager = {
  activeChatId: 'new-1',
  chats: {
    'new-1': {
      id: 'new-1',
      name: 'New Chat',
      messages: [
        { role: 'model', content: "Hello! I'm MaWaUp Bot. How can I help you with your studies today?" }
      ],
    }
  }
};


function FileUploadArea({ onFileChange, onCameraClick, fileName }: { onFileChange: (e: ChangeEvent<HTMLInputElement>) => void, onCameraClick: () => void, fileName: string }) {
    return (
        <div className="space-y-2">
            <Label htmlFor="file-upload" className="text-sm font-medium">Upload Material (Optional)</Label>
            <div className="flex gap-2">
                <Input id="file-upload" type="file" className="hidden" onChange={onFileChange} accept=".pdf,.txt,.png,.jpg,.jpeg" />
                <Button variant="outline" onClick={() => document.getElementById('file-upload')?.click()} className="w-full justify-start gap-2">
                    <Upload className="h-4 w-4" /> {fileName || 'Upload from device'}
                </Button>
                <Button variant="outline" onClick={onCameraClick} className="px-3">
                    <Camera className="h-4 w-4" />
                </Button>
            </div>
            <p className="text-xs text-muted-foreground mt-1">Supported formats: PDF, TXT, PNG, JPG. Max file size: 10MB.</p>
        </div>
    )
}

function SummarizeAndExplainTab() {
  const [lectureContent, setLectureContent] = useState('');
  const [mediaContent, setMediaContent] = useState<string | undefined>();
  const [fileName, setFileName] = useState('');
  const [result, setResult] = useState<MawaAssistantSummarizeExplainOutput | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [isCameraOpen, setIsCameraOpen] = useState(false);
  const [hasCameraPermission, setHasCameraPermission] = useState<boolean | null>(null);

  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  
  const { toast } = useToast();

  useEffect(() => {
    if (!isCameraOpen) {
      if (videoRef.current?.srcObject) {
        const stream = videoRef.current.srcObject as MediaStream;
        stream.getTracks().forEach(track => track.stop());
      }
      return;
    }

    const getCameraPermission = async () => {
      try {
        const stream = await navigator.mediaDevices.getUserMedia({video: true});
        setHasCameraPermission(true);

        if (videoRef.current) {
          videoRef.current.srcObject = stream;
        }
      } catch (error) {
        console.error('Error accessing camera:', error);
        setHasCameraPermission(false);
        toast({
          variant: 'destructive',
          title: 'Camera Access Denied',
          description: 'Please enable camera permissions in your browser settings to use this feature.',
        });
      }
    };

    getCameraPermission();
  }, [isCameraOpen, toast]);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.size > 10 * 1024 * 1024) { // 10MB limit
        toast({
            variant: "destructive",
            title: "File too large",
            description: "Please upload a file smaller than 10MB.",
        });
        return;
      }
      const reader = new FileReader();
      reader.onload = (loadEvent) => {
        setMediaContent(loadEvent.target?.result as string);
      };
      reader.readAsDataURL(file);
      setFileName(file.name);
    }
  };

  const handleCaptureImage = () => {
    if (videoRef.current && canvasRef.current) {
        const video = videoRef.current;
        const canvas = canvasRef.current;
        canvas.width = video.videoWidth;
        canvas.height = video.videoHeight;
        const context = canvas.getContext('2d');
        context?.drawImage(video, 0, 0, video.videoWidth, video.videoHeight);
        const dataUrl = canvas.toDataURL('image/png');
        setMediaContent(dataUrl);
        setFileName('capture.png');
        setIsCameraOpen(false);
    }
  };

  const handleSubmit = async () => {
    if (!lectureContent.trim() && !mediaContent) {
      toast({
        variant: 'destructive',
        title: 'Content is required',
        description: 'Please paste some material or upload a file to analyze.',
      });
      return;
    }
    setIsLoading(true);
    setResult(null);
    try {
      const output = await mawaAssistantSummarizeExplain({ lectureContent, mediaContent });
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
    <>
    <Card>
      <CardHeader>
        <CardTitle>Notes Analyzer</CardTitle>
        <CardDescription>
          Paste text or upload a file (notes, slides, images). MAWA will provide a concise summary and explain the tricky parts.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="grid w-full gap-1.5">
          <Label htmlFor="lecture-content-summarize">Paste Text</Label>
          <Textarea
            id="lecture-content-summarize"
            placeholder="Paste your content here..."
            value={lectureContent}
            onChange={(e) => setLectureContent(e.target.value)}
            rows={6}
            disabled={isLoading}
          />
        </div>
        <FileUploadArea onFileChange={handleFileChange} fileName={fileName} onCameraClick={() => setIsCameraOpen(true)} />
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
    <Dialog open={isCameraOpen} onOpenChange={setIsCameraOpen}>
        <DialogContent className="sm:max-w-[625px]">
            <DialogHeader>
                <DialogTitle>Take a Picture</DialogTitle>
                <DialogDescription>Position the document or whiteboard in the frame and capture.</DialogDescription>
            </DialogHeader>
            <div className="my-4">
                <video ref={videoRef} className="w-full aspect-video rounded-md bg-muted" autoPlay muted playsInline />
                <canvas ref={canvasRef} className="hidden" />
                {hasCameraPermission === false && (
                    <Alert variant="destructive" className="mt-4">
                        <AlertTitle>Camera Access Denied</AlertTitle>
                        <AlertDescription>
                          Camera access is required. Please go to your browser's site settings for this page and grant camera permission. You may need to refresh the page afterward.
                        </AlertDescription>
                    </Alert>
                )}
            </div>
            <DialogFooter>
                <Button variant="secondary" onClick={() => setIsCameraOpen(false)}>Cancel</Button>
                <Button onClick={handleCaptureImage} disabled={!hasCameraPermission}>
                    <Camera className="mr-2 h-4 w-4" /> Capture
                </Button>
            </DialogFooter>
        </DialogContent>
    </Dialog>
    </>
  );
}

function ProblemSolverTab() {
  const [initialProblem, setInitialProblem] = useState('');
  const [messages, setMessages] = useState<Message[]>([]);
  const [currentMessage, setCurrentMessage] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isSolved, setIsSolved] = useState(false);
  const [isAwaitingUserInput, setIsAwaitingUserInput] = useState(false);
  const { toast } = useToast();
  const scrollAreaRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollAreaRef.current) {
      scrollAreaRef.current.scrollTo({
        top: scrollAreaRef.current.scrollHeight,
        behavior: 'smooth',
      });
    }
  }, [messages]);

  const handleStartSolving = async () => {
    if (!initialProblem.trim()) {
      toast({ variant: 'destructive', title: 'Problem is required', description: 'Please describe the problem.' });
      return;
    }
    setIsLoading(true);
    setIsSolved(false);
    setMessages([]);
    
    const firstUserMessage: Message = { role: 'user', content: initialProblem };
    setMessages([firstUserMessage]);
    
    const result = await mawaAssistantProblemSolve({ problemDescription: initialProblem, history: [] });

    if (result.success) {
        setMessages(prev => [...prev, { role: 'model', content: result.data.explanation }]);
        if (result.data.isComplete) {
            setIsSolved(true);
        } else {
            setIsAwaitingUserInput(true);
        }
    } else {
        toast({ variant: 'destructive', title: 'An error occurred', description: result.error });
        setMessages([]);
    }
    setIsLoading(false);
  };
  
  const handleRestart = () => {
    setMessages([]);
    setInitialProblem('');
    setIsSolved(false);
    setCurrentMessage('');
    setIsAwaitingUserInput(false);
  };

  const handleSendReply = async () => {
    if (!currentMessage.trim() || isLoading) return;

    const newMessages: Message[] = [...messages, { role: 'user', content: currentMessage }];
    setMessages(newMessages);
    setCurrentMessage('');
    setIsLoading(true);
    setIsAwaitingUserInput(false);

    const history = newMessages.slice(1);
    const problemDesc = messages[0]?.content || initialProblem;

    const result = await mawaAssistantProblemSolve({ problemDescription: problemDesc, history });
    
    if (result.success) {
        setMessages(prev => [...prev, { role: 'model', content: result.data.explanation }]);
        if (result.data.isComplete) {
            setIsSolved(true);
            toast({ title: 'Congratulations!', description: 'You solved the problem!' });
        } else {
            setIsAwaitingUserInput(true);
        }
    } else {
        toast({ variant: 'destructive', title: 'An error occurred', description: result.error });
        setIsAwaitingUserInput(true); // Allow user to try again
    }
    setIsLoading(false);
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>Interactive Problem Solver</CardTitle>
        <CardDescription>
          Stuck on a problem? Describe it and let MAWA guide you to the solution, step-by-step.
        </CardDescription>
      </CardHeader>
      <CardContent>
        {messages.length === 0 ? (
          <div className="space-y-4">
            <div className="grid w-full gap-1.5">
              <Label htmlFor="problem-description">Problem Description</Label>
              <Textarea
                id="problem-description"
                placeholder="e.g., 'How do I solve for x in 2x + 5 = 15?'"
                value={initialProblem}
                onChange={(e) => setInitialProblem(e.target.value)}
                rows={4}
                disabled={isLoading}
              />
            </div>
            <Button onClick={handleStartSolving} disabled={isLoading}>
              {isLoading ? (
                <><Loader2 className="mr-2 h-4 w-4 animate-spin" /> Starting Solver...</>
              ) : (
                <><Wand2 className="mr-2 h-4 w-4" /> Start Solving</>
              )}
            </Button>
          </div>
        ) : (
          <div className="flex flex-col h-[500px]">
            <ScrollArea className="flex-1 pr-4" ref={scrollAreaRef}>
              <div className="space-y-4">
                {messages.map((message, index) => (
                  <div key={index} className={`flex items-start gap-3 ${message.role === 'user' ? 'justify-end' : ''}`}>
                    {message.role === 'model' && <Bot className="w-6 h-6 text-primary flex-shrink-0" />}
                    <div className={`p-3 rounded-lg max-w-[85%] ${message.role === 'user' ? 'bg-primary text-primary-foreground' : 'bg-muted'}`}>
                      <p className="whitespace-pre-wrap">{message.content}</p>
                    </div>
                  </div>
                ))}
                {isLoading && (
                  <div className="flex items-start gap-3">
                    <Bot className="w-6 h-6 text-primary flex-shrink-0" />
                    <div className="p-3 rounded-lg bg-muted flex items-center">
                      <Loader2 className="w-5 h-5 animate-spin" />
                    </div>
                  </div>
                )}
              </div>
            </ScrollArea>
            <div className="mt-4 flex gap-2">
              {isSolved ? (
                <>
                    <Button onClick={() => toast({ title: 'Full working shown here.' })} className="w-full">Show Full Working</Button>
                    <Button onClick={handleRestart} variant="outline" className="w-full">Solve Next Question</Button>
                </>
              ) : (
                <>
                  <Input
                    placeholder={isAwaitingUserInput ? "Type your answer here..." : "Waiting for MAWA..."}
                    value={currentMessage}
                    onChange={(e) => setCurrentMessage(e.target.value)}
                    onKeyDown={(e) => e.key === 'Enter' && handleSendReply()}
                    disabled={isLoading || !isAwaitingUserInput}
                  />
                  <Button onClick={handleSendReply} disabled={isLoading || !currentMessage.trim() || !isAwaitingUserInput}>Send</Button>
                </>
              )}
            </div>
          </div>
        )}
      </CardContent>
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
  const [mediaContent, setMediaContent] = useState<string | undefined>();
  const [fileName, setFileName] = useState('');
  const [result, setResult] = useState<MawaAssistantGenerateFlashcardsOutput | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [isCameraOpen, setIsCameraOpen] = useState(false);
  const [hasCameraPermission, setHasCameraPermission] = useState<boolean | null>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const { toast } = useToast();
  
  useEffect(() => {
    if (!isCameraOpen) {
      if (videoRef.current?.srcObject) {
        const stream = videoRef.current.srcObject as MediaStream;
        stream.getTracks().forEach(track => track.stop());
      }
      return;
    }
    const getCameraPermission = async () => {
      try {
        const stream = await navigator.mediaDevices.getUserMedia({video: true});
        setHasCameraPermission(true);
        if (videoRef.current) videoRef.current.srcObject = stream;
      } catch (error) {
        setHasCameraPermission(false);
        toast({ 
            variant: 'destructive',
            title: 'Camera Access Denied',
            description: 'Please enable camera permissions in your browser settings.'
        });
      }
    };
    getCameraPermission();
  }, [isCameraOpen, toast]);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.size > 10 * 1024 * 1024) { // 10MB limit
        toast({
            variant: "destructive",
            title: "File too large",
            description: "Please upload a file smaller than 10MB.",
        });
        return;
      }
      const reader = new FileReader();
      reader.onload = (loadEvent) => setMediaContent(loadEvent.target?.result as string);
      reader.readAsDataURL(file);
      setFileName(file.name);
    }
  };

  const handleCaptureImage = () => {
    if (videoRef.current && canvasRef.current) {
        const context = canvasRef.current.getContext('2d');
        canvasRef.current.width = videoRef.current.videoWidth;
        canvasRef.current.height = videoRef.current.videoHeight;
        context?.drawImage(videoRef.current, 0, 0);
        setMediaContent(canvasRef.current.toDataURL('image/png'));
        setFileName('capture.png');
        setIsCameraOpen(false);
    }
  };

  const handleSubmit = async () => {
    if (!lectureMaterialText.trim() && !mediaContent) {
      toast({ variant: 'destructive', title: 'Material is required', description: 'Please paste text or upload a file.' });
      return;
    }
    setIsLoading(true);
    setResult(null);
    try {
      const output = await mawaAssistantGenerateFlashcards({ lectureMaterialText, mediaContent });
      setResult(output);
    } catch (error) {
      console.error('Error generating flashcards:', error);
      toast({ variant: 'destructive', title: 'An error occurred', description: 'Failed to generate flashcards.' });
    }
    setIsLoading(false);
  };

  return (
    <>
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
        <FileUploadArea onFileChange={handleFileChange} fileName={fileName} onCameraClick={() => setIsCameraOpen(true)} />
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
    <Dialog open={isCameraOpen} onOpenChange={setIsCameraOpen}>
        <DialogContent className="sm:max-w-[625px]">
            <DialogHeader>
                <DialogTitle>Take a Picture</DialogTitle>
                <DialogDescription>Position the document or whiteboard in the frame and capture.</DialogDescription>
            </DialogHeader>
            <div className="my-4">
                <video ref={videoRef} className="w-full aspect-video rounded-md bg-muted" autoPlay muted playsInline />
                <canvas ref={canvasRef} className="hidden" />
                {hasCameraPermission === false && (
                    <Alert variant="destructive" className="mt-4">
                        <AlertTitle>Camera Access Denied</AlertTitle>
                        <AlertDescription>
                          Camera access is required. Please go to your browser's site settings for this page and grant camera permission. You may need to refresh the page afterward.
                        </AlertDescription>
                    </Alert>
                )}
            </div>
            <DialogFooter>
                <Button variant="secondary" onClick={() => setIsCameraOpen(false)}>Cancel</Button>
                <Button onClick={handleCaptureImage} disabled={!hasCameraPermission}><Camera className="mr-2 h-4 w-4" /> Capture</Button>
            </DialogFooter>
        </DialogContent>
    </Dialog>
    </>
  );
}

function KnowledgePathFinderTab() {
  const [topic, setTopic] = useState('');
  const [result, setResult] = useState<KnowledgePathFinderOutput | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const { toast } = useToast();

  const handleSubmit = async () => {
    if (!topic.trim()) {
      toast({
        variant: 'destructive',
        title: 'Topic is required',
        description: 'Please enter a topic you want to learn.',
      });
      return;
    }
    setIsLoading(true);
    setResult(null);
    try {
      const output = await knowledgePathFinder({ topic });
      setResult(output);
    } catch (error) {
      console.error('Error in Knowledge Path Finder:', error);
      toast({
        variant: 'destructive',
        title: 'An error occurred',
        description: 'Failed to generate a learning path.',
      });
    }
    setIsLoading(false);
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>Knowledge Path Finder</CardTitle>
        <CardDescription>
          Enter a topic or skill you want to learn, and MAWA will generate a step-by-step roadmap for you.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="flex gap-2">
          <Input
            id="topic-path-finder"
            placeholder="e.g., 'Cybersecurity' or 'Machine Learning'"
            value={topic}
            onChange={(e) => setTopic(e.target.value)}
            disabled={isLoading}
          />
          <Button onClick={handleSubmit} disabled={isLoading}>
            {isLoading ? (
              <><Loader2 className="mr-2 h-4 w-4 animate-spin" /> Generating...</>
            ) : (
              <><Map className="mr-2 h-4 w-4" /> Generate Path</>
            )}
          </Button>
        </div>
      </CardContent>
      {result && (
        <CardFooter>
          <Card className="w-full">
            <CardHeader><CardTitle className="flex items-center gap-2"><ListOrdered /> Your Learning Roadmap for "{topic}"</CardTitle></CardHeader>
            <CardContent>
              <ol className="list-decimal list-inside space-y-3">
                {result.roadmap.map((step, index) => (
                  <li key={index} className="text-muted-foreground pl-2">{step}</li>
                ))}
              </ol>
            </CardContent>
          </Card>
        </CardFooter>
      )}
    </Card>
  );
}


function ChatbotTab() {
    const [chatState, setChatState] = useLocalStorage<ChatManager>('mawa-chat-history', initialChats);
    const [isLoading, setIsLoading] = useState(false);
    const [isSidebarOpen, setIsSidebarOpen] = useState(true);
    const [isClient, setIsClient] = useState(false);

    useEffect(() => {
      setIsClient(true);
    }, []);

    const activeChat = chatState.activeChatId ? chatState.chats[chatState.activeChatId] : null;

    const handleSendMessage = async (input: string) => {
        if (!input.trim() || !chatState.activeChatId) return;

        const userMessage: Message = { role: 'user', content: input };
        
        // Use a functional update to ensure we're working with the latest state
        setChatState(prev => {
            const activeChat = prev.chats[prev.activeChatId!];
            const updatedMessages = [...activeChat.messages, userMessage];
            const updatedChat = { ...activeChat, messages: updatedMessages };
            const updatedChats = { ...prev.chats, [prev.activeChatId!]: updatedChat };
            return { ...prev, chats: updatedChats };
        });
        
        setIsLoading(true);

        try {
            // It's important to get the most up-to-date history for the AI
            const currentHistory = chatState.chats[chatState.activeChatId!].messages;
            const historyForAI = [...currentHistory, userMessage];

            const result = await mawaChatbot({ history: historyForAI, message: input });
            const modelMessage: Message = { role: 'model', content: result.response };
            
            // Use another functional update for the response
            setChatState(prev => {
                const activeChat = prev.chats[prev.activeChatId!];
                // Ensure user message is there before adding bot response
                const finalMessages = [...activeChat.messages, modelMessage];
                const updatedChat = { ...activeChat, messages: finalMessages };
                const updatedChats = { ...prev.chats, [prev.activeChatId!]: updatedChat };
                return { ...prev, chats: updatedChats };
            });

        } catch (error) {
            console.error('Chatbot error:', error);
            const errorMessage: Message = { role: 'model', content: "Sorry, I'm having trouble connecting. Please try again." };
            
            setChatState(prev => {
                const activeChat = prev.chats[prev.activeChatId!];
                const finalMessages = [...activeChat.messages, errorMessage];
                const updatedChat = { ...activeChat, messages: finalMessages };
                const updatedChats = { ...prev.chats, [prev.activeChatId!]: updatedChat };
                return { ...prev, chats: updatedChats };
            });
        } finally {
            setIsLoading(false);
        }
    };

    if (!isClient) {
        return (
            <div className="flex items-center justify-center border rounded-lg h-[calc(100vh-20rem)] bg-card">
                <Loader2 className="h-10 w-10 animate-spin text-primary" />
            </div>
        );
    }

    return (
        <div className="flex border rounded-lg h-[calc(100vh-20rem)] bg-card">
            <div className={`transition-all duration-300 ${isSidebarOpen ? 'w-64' : 'w-0'} overflow-hidden`}>
                <ChatHistorySidebar chatManager={chatState} setChatManager={setChatState} />
            </div>
            <div className="flex-1 flex flex-col relative">
                <Button
                    variant="ghost"
                    size="icon"
                    className="absolute top-2 left-2 z-10 bg-card hover:bg-muted"
                    onClick={() => setIsSidebarOpen(!isSidebarOpen)}
                >
                    <PanelLeft />
                </Button>
                {activeChat ? (
                    <MawaChatbot 
                        messages={activeChat.messages}
                        onSendMessage={handleSendMessage}
                        isLoading={isLoading}
                    />
                ) : (
                    <div className="w-full h-full flex items-center justify-center">
                        <p>Select a chat or start a new one.</p>
                    </div>
                )}
            </div>
        </div>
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
      <Tabs defaultValue="chatbot" className="w-full max-w-6xl">
        <TabsList className="grid w-full grid-cols-2 md:grid-cols-5">
          <TabsTrigger value="chatbot"><Bot className="w-4 h-4 mr-2"/>Chatbot</TabsTrigger>
          <TabsTrigger value="summarize"><FileText className="w-4 h-4 mr-2"/>Analyzer</TabsTrigger>
          <TabsTrigger value="solve"><Wand2 className="w-4 h-4 mr-2"/>Solver</TabsTrigger>
          <TabsTrigger value="flashcards"><Sparkles className="w-4 h-4 mr-2"/>Flashcards</TabsTrigger>
          <TabsTrigger value="pathfinder"><Map className="w-4 h-4 mr-2"/>Path Finder</TabsTrigger>
        </TabsList>
        <TabsContent value="chatbot">
          <ChatbotTab />
        </TabsContent>
        <TabsContent value="summarize">
          <SummarizeAndExplainTab />
        </TabsContent>
        <TabsContent value="solve">
          <ProblemSolverTab />
        </TabsContent>
        <TabsContent value="flashcards">
          <FlashcardGeneratorTab />
        </TabsContent>
        <TabsContent value="pathfinder">
          <KnowledgePathFinderTab />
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
