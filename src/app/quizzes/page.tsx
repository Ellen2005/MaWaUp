'use client';

import { useState, useEffect, useRef, ChangeEvent } from 'react';
import { dynamicQuizGenerate, DynamicQuizGenerateOutput, QuizQuestion } from '@/ai/flows/dynamic-quiz-generate';
import { useToast } from '@/hooks/use-toast';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Checkbox } from '@/components/ui/checkbox';
import { Textarea } from '@/components/ui/textarea';
import { Loader2, BrainCircuit, Wand2, CheckCircle, XCircle, Clock, Upload, FileText, BarChart, Award } from 'lucide-react';
import { Progress } from '@/components/ui/progress';
import { Badge } from '@/components/ui/badge';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { useUser, useFirestore } from '@/firebase';
import { addDoc, collection, serverTimestamp, getDoc, doc, updateDoc, increment, arrayUnion } from 'firebase/firestore';

type QuizState = 'config' | 'loading' | 'confirm' | 'taking' | 'results';
type AnswerSelection = { [key: number]: string };
type QuestionType = 'multiple-choice' | 'short-answer' | 'essay' | 'fill-in-the-blank' | 'calculation' | 'reading-comprehension';
const availableQuestionTypes: QuestionType[] = ['multiple-choice', 'short-answer', 'essay', 'fill-in-the-blank', 'calculation', 'reading-comprehension'];

type QuizConfigData = {
  topic: string;
  subTopic: string;
  numberOfQuestions: number;
  difficulty: 'easy' | 'medium' | 'hard';
  questionTypes: QuestionType[];
  studyMaterial?: string;
  quizMode: 'quiz' | 'exam-prep';
  duration?: number;
};

function QuizConfig({ onQuizStart }: { onQuizStart: (config: QuizConfigData, quiz: DynamicQuizGenerateOutput) => void }) {
  const [config, setConfig] = useState<QuizConfigData>({
    topic: '',
    subTopic: '',
    numberOfQuestions: 5,
    difficulty: 'medium',
    questionTypes: ['multiple-choice'],
    quizMode: 'quiz',
    duration: 10,
  });
  const [fileName, setFileName] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const { toast } = useToast();

  const handleFileChange = (e: ChangeEvent<HTMLInputElement>) => {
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
        setConfig(prev => ({ ...prev, studyMaterial: loadEvent.target?.result as string }));
      };
      reader.readAsDataURL(file);
      setFileName(file.name);
    }
  };

  const handleGenerateQuiz = async () => {
    if ((!config.topic.trim() && !config.studyMaterial)) {
      toast({
        variant: 'destructive',
        title: 'Topic or material is required',
        description: 'Please enter a topic or upload a study file.',
      });
      return;
    }
    if (config.questionTypes.length === 0) {
      toast({ variant: 'destructive', title: 'Select question type', description: 'Please choose at least one type of question.' });
      return;
    }

    setIsLoading(true);
    try {
      const quiz = await dynamicQuizGenerate({
        topic: config.topic,
        subTopic: config.subTopic,
        numberOfQuestions: config.numberOfQuestions,
        difficulty: config.difficulty,
        questionTypes: config.questionTypes,
        studyMaterial: config.studyMaterial,
        quizMode: config.quizMode,
      });
      if (quiz && quiz.length > 0) {
        onQuizStart(config, quiz);
      } else {
        throw new Error('AI returned an empty or invalid quiz.');
      }
    } catch (error) {
      console.error('Error generating quiz:', error);
      toast({
        variant: 'destructive',
        title: 'An error occurred',
        description: 'Failed to generate the quiz. The AI might be busy or the topic too niche. Please try again.',
      });
      setIsLoading(false);
    }
  };
  
  const handleQuestionTypeChange = (type: QuestionType) => {
    const newTypes = config.questionTypes.includes(type)
      ? config.questionTypes.filter(t => t !== type)
      : [...config.questionTypes, type];
    setConfig(prev => ({ ...prev, questionTypes: newTypes }));
  };

  return (
    <Card className="w-full max-w-2xl">
      <CardHeader className="items-center">
        <BrainCircuit className="h-12 w-12 text-primary" />
        <CardTitle className="text-3xl font-bold mt-4">Dynamic Quiz Engine</CardTitle>
        <CardDescription>Generate a custom quiz or exam prep to master any subject.</CardDescription>
      </CardHeader>
      <CardContent className="grid md:grid-cols-2 gap-6 p-6">
        <div className="space-y-4">
          <Label htmlFor="topic">Topic</Label>
          <Input id="topic" placeholder="e.g., 'Cellular Biology'" value={config.topic} onChange={e => setConfig(p => ({ ...p, topic: e.target.value }))} />
          
          <Label htmlFor="subTopic">Sub-topic (Optional)</Label>
          <Input id="subTopic" placeholder="e.g., 'Mitochondria'" value={config.subTopic} onChange={e => setConfig(p => ({ ...p, subTopic: e.target.value }))} />
          
          <Label htmlFor="file-upload">Or Upload Study Material</Label>
          <Input id="file-upload" type="file" className="hidden" onChange={handleFileChange} accept=".pdf,.txt,.png,.jpg,.jpeg" />
          <Button variant="outline" onClick={() => document.getElementById('file-upload')?.click()} className="w-full justify-start gap-2">
            <Upload className="h-4 w-4" /> {fileName || 'Upload a file'}
          </Button>
          <p className="text-xs text-muted-foreground">Max file size: 10MB.</p>
        </div>
        <div className="space-y-4">
          <div className="space-y-2">
            <Label>Question Types</Label>
            <div className="grid grid-cols-2 gap-2">
              {availableQuestionTypes.map(type => (
                <div key={type} className="flex items-center space-x-2">
                  <Checkbox id={type} checked={config.questionTypes.includes(type)} onCheckedChange={() => handleQuestionTypeChange(type)} />
                  <Label htmlFor={type} className="font-normal capitalize text-sm">{type.replace('-', ' ')}</Label>
                </div>
              ))}
            </div>
          </div>
          
          <Label htmlFor="quiz-mode">Mode</Label>
          <Select value={config.quizMode} onValueChange={(val: 'quiz' | 'exam-prep') => setConfig(p => ({...p, quizMode: val}))}>
            <SelectTrigger><SelectValue /></SelectTrigger>
            <SelectContent>
              <SelectItem value="quiz">Practice Quiz</SelectItem>
              <SelectItem value="exam-prep">Exam Prep</SelectItem>
            </SelectContent>
          </Select>

          <Label htmlFor="num-questions">Number of Questions</Label>
          <Select value={String(config.numberOfQuestions)} onValueChange={val => setConfig(p => ({ ...p, numberOfQuestions: Number(val) }))}>
            <SelectTrigger><SelectValue /></SelectTrigger>
            <SelectContent>{[3, 5, 10, 15, 20].map(n => <SelectItem key={n} value={String(n)}>{n} Questions</SelectItem>)}</SelectContent>
          </Select>
          
          <Label htmlFor="difficulty">Difficulty</Label>
          <Select value={config.difficulty} onValueChange={(val: 'easy' | 'medium' | 'hard') => setConfig(p => ({...p, difficulty: val}))}>
            <SelectTrigger><SelectValue /></SelectTrigger>
            <SelectContent>
              <SelectItem value="easy">Easy</SelectItem>
              <SelectItem value="medium">Medium</SelectItem>
              <SelectItem value="hard">Hard</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </CardContent>
      <CardFooter>
        <Button onClick={handleGenerateQuiz} disabled={isLoading} className="w-full">
          {isLoading ? <><Loader2 className="mr-2 h-4 w-4 animate-spin" /> Generating Quiz...</> : <><Wand2 className="mr-2" /> Generate Quiz</>}
        </Button>
      </CardFooter>
    </Card>
  );
}

function ExamConfirmation({ onStart, config }: { onStart: () => void, config: QuizConfigData }) {
    return (
        <Card className="w-full max-w-2xl">
            <CardHeader>
                <CardTitle className="text-2xl">Exam Preparation: {config.topic}</CardTitle>
                <CardDescription>You are about to begin a simulated exam.</CardDescription>
            </CardHeader>
            <CardContent>
                <Alert>
                    <Clock className="h-4 w-4" />
                    <AlertTitle>Rules</AlertTitle>
                    <AlertDescription>
                        <ul className="list-disc pl-5 space-y-1">
                            <li>The exam is timed. You will have {config.duration} minutes.</li>
                            <li>Once you start, the timer cannot be paused.</li>
                            <li>Your results will be saved upon completion.</li>
                        </ul>
                    </AlertDescription>
                </Alert>
            </CardContent>
            <CardFooter>
                <Button onClick={onStart} className="w-full">Start Exam</Button>
            </CardFooter>
        </Card>
    )
}

function QuizTaker({ quiz, duration, onQuizEnd }: { quiz: DynamicQuizGenerateOutput, duration?: number, onQuizEnd: (answers: AnswerSelection, timeTaken: number) => void }) {
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [selectedAnswers, setSelectedAnswers] = useState<AnswerSelection>({});
  const startTime = useRef(Date.now());
  
  const [timeLeft, setTimeLeft] = useState(duration ? duration * 60 : undefined);
  const currentQuestion = quiz[currentQuestionIndex];
  const progress = ((currentQuestionIndex + 1) / quiz.length) * 100;
  
  const formatTime = (seconds: number) => `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}`;

  useEffect(() => {
    if (timeLeft === undefined) return;
    if (timeLeft <= 0) {
      const timeTaken = duration! * 60;
      onQuizEnd(selectedAnswers, timeTaken);
      return;
    }
    const timer = setInterval(() => setTimeLeft(prev => prev! - 1), 1000);
    return () => clearInterval(timer);
  }, [timeLeft, onQuizEnd, selectedAnswers, duration]);

  const handleFinish = () => {
    const endTime = Date.now();
    const timeTaken = Math.round((endTime - startTime.current) / 1000);
    onQuizEnd(selectedAnswers, timeTaken);
  };

  const handleNext = () => {
    if (currentQuestionIndex < quiz.length - 1) {
      setCurrentQuestionIndex(currentQuestionIndex + 1);
    } else {
      handleFinish();
    }
  };

  const handleAnswerSelect = (answer: string) => {
    setSelectedAnswers(prev => ({ ...prev, [currentQuestionIndex]: answer }));
  };
  
  const renderQuestionInput = (question: QuizQuestion) => {
    switch (question.type) {
      case 'multiple-choice':
        return (
          <RadioGroup value={selectedAnswers[currentQuestionIndex]} onValueChange={handleAnswerSelect} className="space-y-4">
            {question.options.map((option, i) => (
              <div key={i} className="flex items-center space-x-2 p-3 rounded-md border has-[:checked]:bg-accent has-[:checked]:border-primary">
                <RadioGroupItem value={option} id={`option-${i}`} />
                <Label htmlFor={`option-${i}`} className="text-base flex-1 cursor-pointer">{option}</Label>
              </div>
            ))}
          </RadioGroup>
        );
      case 'short-answer':
      case 'calculation':
        return <Textarea placeholder="Your answer..." value={selectedAnswers[currentQuestionIndex] || ''} onChange={(e) => handleAnswerSelect(e.target.value)} rows={4} />;
      case 'essay':
        return <Textarea placeholder="Your essay..." value={selectedAnswers[currentQuestionIndex] || ''} onChange={(e) => handleAnswerSelect(e.target.value)} rows={10} />;
      case 'fill-in-the-blank':
        return <Input placeholder="Fill in the blank..." value={selectedAnswers[currentQuestionIndex] || ''} onChange={(e) => handleAnswerSelect(e.target.value)} />;
      case 'reading-comprehension':
        return (
            <div className="space-y-4">
                <Card className="bg-muted p-4">
                    <CardDescription>{question.context}</CardDescription>
                </Card>
                <Textarea placeholder="Your answer based on the passage..." value={selectedAnswers[currentQuestionIndex] || ''} onChange={(e) => handleAnswerSelect(e.target.value)} rows={4} />
            </div>
        )
      default:
        return null;
    }
  }

  return (
    <Card className="w-full max-w-3xl">
      <CardHeader>
        <div className="flex justify-between items-center mb-4">
          <Progress value={progress} className="w-full" />
          {timeLeft !== undefined && (
            <div className="flex items-center gap-2 ml-4 font-mono text-lg font-semibold text-primary">
                <Clock className="h-5 w-5" />
                <span>{formatTime(timeLeft)}</span>
            </div>
          )}
        </div>
        <CardTitle>Question {currentQuestionIndex + 1} of {quiz.length} <Badge variant="outline" className="align-middle capitalize">{currentQuestion.type.replace('-', ' ')}</Badge></CardTitle>
        <CardDescription className="text-lg pt-2">{currentQuestion.question}</CardDescription>
      </CardHeader>
      <CardContent>
        {renderQuestionInput(currentQuestion)}
      </CardContent>
      <CardFooter>
        <Button onClick={handleNext} disabled={!selectedAnswers[currentQuestionIndex]} className="ml-auto">
          {currentQuestionIndex < quiz.length - 1 ? 'Next Question' : 'Finish Quiz'}
        </Button>
      </CardFooter>
    </Card>
  );
}

function QuizResults({ quiz, answers, duration, timeTaken, config, onRestart }: { quiz: DynamicQuizGenerateOutput, answers: AnswerSelection, duration?: number, timeTaken: number, config: QuizConfigData, onRestart: () => void }) {
  const { user } = useUser();
  const firestore = useFirestore();
  const { toast } = useToast();
  
  const answerableQuestions = quiz.filter(q => q.type !== 'essay' && q.type !== 'reading-comprehension'); // Reading comp is subjective for now
  
  const score = answerableQuestions.reduce((acc, question) => {
    const originalIndex = quiz.findIndex(q => q.question === question.question);
    const userAnswer = answers[originalIndex]?.trim().toLowerCase();
    const correctAnswer = (question as any).correctAnswer?.trim().toLowerCase();
    return userAnswer === correctAnswer ? acc + 1 : acc;
  }, 0);

  const percentage = answerableQuestions.length > 0 ? Math.round((score / answerableQuestions.length) * 100) : 0;
  const formatTime = (seconds: number) => `${Math.floor(seconds / 60)}m ${seconds % 60}s`;

  useEffect(() => {
    if (user && firestore && answerableQuestions.length > 0) {
      const saveResult = async () => {
        const userRef = doc(firestore, 'users', user.uid);
        try {
            await addDoc(collection(firestore, 'users', user.uid, 'quizResults'), {
                topic: config.topic || 'Custom Quiz',
                score: percentage,
                createdAt: serverTimestamp(),
            });

            // Award XP
            const userSnap = await getDoc(userRef);
            if (userSnap.exists()) {
                const userData = userSnap.data();
                const currentLevel = userData.level || 1;
                const currentXp = userData.xp || 0;
                const xpForNextLevel = 100 * currentLevel;
                const newXp = currentXp + percentage; // Award XP equal to score

                if (newXp >= xpForNextLevel) {
                    await updateDoc(userRef, {
                        xp: newXp - xpForNextLevel,
                        level: increment(1)
                    });
                    toast({
                        title: "🎉 Level Up!",
                        description: `You've reached Level ${currentLevel + 1}! Keep up the great work.`
                    });
                } else {
                    await updateDoc(userRef, { xp: newXp });
                }
                 toast({
                    title: `+${percentage} XP`,
                    description: "For completing a quiz!"
                });

                if (percentage === 100) {
                    const badgeName = "Quiz Master";
                    await updateDoc(userRef, {
                        badges: arrayUnion(badgeName)
                    });
                    toast({
                        title: `🏆 Badge Unlocked: ${badgeName}!`,
                        description: "You scored 100% on a quiz!"
                    });
                }
            }
        } catch (error) {
          console.error("Failed to save quiz result:", error);
          toast({ variant: 'destructive', title: 'Could not save quiz result' });
        }
      };
      saveResult();
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user, firestore, percentage, config.topic, answerableQuestions.length, toast]);


  return (
    <Card className="w-full max-w-4xl">
      <CardHeader className="items-center">
        <CardTitle className="text-3xl">Quiz Complete!</CardTitle>
        <div className="flex flex-wrap justify-center gap-x-8 gap-y-4 mt-4 text-center">
            {answerableQuestions.length > 0 && (
                <div>
                    <CardDescription>Overall Score</CardDescription>
                    <p className="text-5xl font-bold text-primary">{percentage}%</p>
                    <p className="text-muted-foreground">({score} out of {answerableQuestions.length} correct)</p>
                </div>
            )}
            <div>
                <CardDescription>Time Taken</CardDescription>
                <p className="text-5xl font-bold text-primary">{formatTime(timeTaken)}</p>
                {duration && <p className="text-muted-foreground">(Allotted: {duration}m)</p>}
            </div>
        </div>
      </CardHeader>
      <CardContent className="space-y-6 mt-4">
        <div className="space-y-4">
          <h3 className="font-semibold text-xl flex items-center gap-2"><BarChart/> Review Your Answers:</h3>
          {quiz.map((question, index) => {
            const userAnswer = answers[index];
            const isScorable = question.type !== 'essay';
            const isCorrect = isScorable && userAnswer?.trim().toLowerCase() === (question as any).correctAnswer?.trim().toLowerCase();
            
            return (
              <Card key={index} className={isScorable ? (isCorrect ? 'border-green-500' : 'border-red-500') : ''}>
                <CardHeader>
                  <CardTitle className="text-base flex items-start gap-2">
                    {isScorable ? (isCorrect ? <CheckCircle className="text-green-500 mt-1" /> : <XCircle className="text-red-500 mt-1" />) : <FileText className="text-muted-foreground mt-1" />}
                    <span>{index + 1}. {question.question}</span>
                  </CardTitle>
                </CardHeader>
                <CardContent className="text-sm space-y-3 pl-12">
                  <div className="p-3 bg-muted/50 rounded-md">
                    <p className="font-semibold">Your answer:</p>
                    <p className={`whitespace-pre-wrap ${isScorable && !isCorrect ? 'text-red-600' : ''}`}>{userAnswer || <span className="italic text-muted-foreground">Not answered</span>}</p>
                  </div>
                  {question.type === 'reading-comprehension' && (
                     <div className="p-3 bg-blue-50 dark:bg-blue-900/20 rounded-md border-l-4 border-blue-500">
                          <p className="font-semibold text-blue-800 dark:text-blue-300">Passage:</p>
                          <p className="text-muted-foreground italic">"{question.context}"</p>
                      </div>
                  )}
                  {(isScorable) && (
                      <div className={`p-3 rounded-md ${isCorrect ? 'bg-green-50 dark:bg-green-900/20' : 'bg-red-50 dark:bg-red-900/20'}`}>
                          {!isCorrect && <p className="font-semibold">Correct answer: <span className="font-normal text-primary">{(question as any).correctAnswer}</span></p>}
                          <p className="font-semibold pt-2">Explanation:</p>
                          <p className="text-muted-foreground">{question.explanation}</p>
                      </div>
                  )}
                   {question.type === 'essay' && (
                      <div className="p-3 bg-blue-50 dark:bg-blue-900/20 rounded-md border-l-4 border-blue-500">
                          <p className="font-semibold text-blue-800 dark:text-blue-300">Model Answer/Guidance:</p>
                          <p className="text-muted-foreground">{question.explanation}</p>
                      </div>
                  )}
                </CardContent>
              </Card>
            );
          })}
        </div>
      </CardContent>
      <CardFooter>
        <Button onClick={onRestart} className="mx-auto">Take Another Quiz</Button>
      </CardFooter>
    </Card>
  );
}

export default function QuizzesPage() {
  const [quizState, setQuizState] = useState<QuizState>('config');
  const [quizData, setQuizData] = useState<DynamicQuizGenerateOutput | null>(null);
  const [quizConfig, setQuizConfig] = useState<QuizConfigData | null>(null);
  const [userAnswers, setUserAnswers] = useState<AnswerSelection>({});
  const [timeTaken, setTimeTaken] = useState(0);
  
  const handleQuizStart = (config: QuizConfigData, quiz: DynamicQuizGenerateOutput) => {
    setQuizConfig(config);
    setQuizData(quiz);
    setUserAnswers({});
    if (config.quizMode === 'exam-prep') {
        setQuizState('confirm');
    } else {
        setQuizState('taking');
    }
  };

  const handleQuizEnd = (answers: AnswerSelection, time: number) => {
    setUserAnswers(answers);
    setTimeTaken(time);
    setQuizState('results');
  };
  
  const handleRestart = () => {
    setQuizData(null);
    setUserAnswers({});
    setQuizConfig(null);
    setQuizState('config');
  };

  return (
    <div className="flex flex-col items-center justify-center p-4 min-h-[calc(100vh-10rem)]">
      {quizState === 'config' && <QuizConfig onQuizStart={handleQuizStart} />}
      {quizState === 'loading' && <Loader2 className="h-12 w-12 animate-spin text-primary" />}
      {quizState === 'confirm' && quizData && quizConfig && <ExamConfirmation config={quizConfig} onStart={() => setQuizState('taking')} />}
      {quizState === 'taking' && quizData && quizConfig && <QuizTaker quiz={quizData} duration={quizConfig?.duration} onQuizEnd={handleQuizEnd} />}
      {quizState === 'results' && quizData && quizConfig && <QuizResults quiz={quizData} answers={userAnswers} duration={quizConfig?.duration} timeTaken={timeTaken} config={quizConfig} onRestart={handleRestart} />}
    </div>
  );
}
