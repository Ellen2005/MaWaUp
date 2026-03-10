'use client';

import { useState } from 'react';
import { dynamicQuizGenerate, DynamicQuizGenerateOutput } from '@/ai/flows/dynamic-quiz-generate';
import { useToast } from '@/hooks/use-toast';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Loader2, BrainCircuit, Wand2 } from 'lucide-react';
import { Progress } from '@/components/ui/progress';
import { CheckCircle, XCircle } from 'lucide-react';

type QuizState = 'config' | 'loading' | 'taking' | 'results';
type AnswerSelection = { [key: number]: string };

function QuizConfig({ onQuizStart }: { onQuizStart: (quiz: DynamicQuizGenerateOutput) => void }) {
  const [topic, setTopic] = useState('');
  const [numberOfQuestions, setNumberOfQuestions] = useState(5);
  const [difficulty, setDifficulty] = useState('medium');
  const [isLoading, setIsLoading] = useState(false);
  const { toast } = useToast();

  const handleGenerateQuiz = async () => {
    if (!topic.trim()) {
      toast({
        variant: 'destructive',
        title: 'Topic is required',
        description: 'Please enter a topic for your quiz.',
      });
      return;
    }
    setIsLoading(true);
    try {
      const quiz = await dynamicQuizGenerate({
        topic,
        numberOfQuestions,
        difficulty: difficulty as 'easy' | 'medium' | 'hard',
      });
      if (quiz && quiz.length > 0) {
        onQuizStart(quiz);
      } else {
        throw new Error('AI returned an empty quiz.');
      }
    } catch (error) {
      console.error('Error generating quiz:', error);
      toast({
        variant: 'destructive',
        title: 'An error occurred',
        description: 'Failed to generate the quiz. Please try again.',
      });
      setIsLoading(false);
    }
  };

  return (
    <Card className="w-full max-w-lg">
      <CardHeader>
        <div className="mx-auto bg-primary/10 p-4 rounded-full w-fit">
          <BrainCircuit className="h-10 w-10 text-primary" />
        </div>
        <CardTitle className="text-3xl font-bold mt-4 text-center">Dynamic Quiz Engine</CardTitle>
        <CardDescription className="text-center">
          Create a personalized quiz on any topic to test your knowledge.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="space-y-2">
          <Label htmlFor="topic">Topic</Label>
          <Input id="topic" placeholder="e.g., 'Cellular Biology'" value={topic} onChange={(e) => setTopic(e.target.value)} />
        </div>
        <div className="space-y-2">
          <Label htmlFor="num-questions">Number of Questions</Label>
          <Select value={String(numberOfQuestions)} onValueChange={(val) => setNumberOfQuestions(Number(val))}>
            <SelectTrigger id="num-questions"><SelectValue /></SelectTrigger>
            <SelectContent>
              {[3, 5, 10, 15].map(n => <SelectItem key={n} value={String(n)}>{n} Questions</SelectItem>)}
            </SelectContent>
          </Select>
        </div>
        <div className="space-y-2">
          <Label htmlFor="difficulty">Difficulty</Label>
          <Select value={difficulty} onValueChange={setDifficulty}>
            <SelectTrigger id="difficulty"><SelectValue /></SelectTrigger>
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

function QuizTaker({ quiz, onQuizEnd }: { quiz: DynamicQuizGenerateOutput, onQuizEnd: (answers: AnswerSelection) => void }) {
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [selectedAnswers, setSelectedAnswers] = useState<AnswerSelection>({});
  const currentQuestion = quiz[currentQuestionIndex];
  const progress = ((currentQuestionIndex + 1) / quiz.length) * 100;

  const handleNext = () => {
    if (currentQuestionIndex < quiz.length - 1) {
      setCurrentQuestionIndex(currentQuestionIndex + 1);
    } else {
      onQuizEnd(selectedAnswers);
    }
  };

  const handleAnswerSelect = (answer: string) => {
    setSelectedAnswers({
      ...selectedAnswers,
      [currentQuestionIndex]: answer
    });
  };

  return (
    <Card className="w-full max-w-2xl">
      <CardHeader>
        <Progress value={progress} className="w-full mb-4" />
        <CardTitle>Question {currentQuestionIndex + 1} of {quiz.length}</CardTitle>
        <CardDescription className="text-lg pt-2">{currentQuestion.question}</CardDescription>
      </CardHeader>
      <CardContent>
        <RadioGroup
          value={selectedAnswers[currentQuestionIndex]}
          onValueChange={handleAnswerSelect}
          className="space-y-4"
        >
          {currentQuestion.options.map((option, i) => (
            <div key={i} className="flex items-center space-x-2">
              <RadioGroupItem value={option} id={`option-${i}`} />
              <Label htmlFor={`option-${i}`} className="text-base flex-1 cursor-pointer">{option}</Label>
            </div>
          ))}
        </RadioGroup>
      </CardContent>
      <CardFooter>
        <Button onClick={handleNext} disabled={!selectedAnswers[currentQuestionIndex]} className="ml-auto">
          {currentQuestionIndex < quiz.length - 1 ? 'Next Question' : 'Finish Quiz'}
        </Button>
      </CardFooter>
    </Card>
  );
}

function QuizResults({ quiz, answers, onRestart }: { quiz: DynamicQuizGenerateOutput, answers: AnswerSelection, onRestart: () => void }) {
  const score = quiz.reduce((acc, question, index) => {
    return question.correctAnswer === answers[index] ? acc + 1 : acc;
  }, 0);
  const percentage = Math.round((score / quiz.length) * 100);

  return (
    <Card className="w-full max-w-2xl">
      <CardHeader className="items-center">
        <CardTitle className="text-3xl">Quiz Complete!</CardTitle>
        <CardDescription>You scored</CardDescription>
        <p className="text-6xl font-bold text-primary">{percentage}%</p>
        <p className="text-muted-foreground">({score} out of {quiz.length} correct)</p>
      </CardHeader>
      <CardContent className="space-y-6">
        <div className="space-y-4">
          <h3 className="font-semibold text-lg">Review Your Answers:</h3>
          {quiz.map((question, index) => {
            const userAnswer = answers[index];
            const isCorrect = userAnswer === question.correctAnswer;
            return (
              <Card key={index} className={isCorrect ? 'border-green-500' : 'border-red-500'}>
                <CardHeader>
                  <CardTitle className="text-base flex items-start gap-2">
                    {isCorrect ? <CheckCircle className="text-green-500 mt-1" /> : <XCircle className="text-red-500 mt-1" />}
                    {question.question}
                  </CardTitle>
                </CardHeader>
                <CardContent className="text-sm space-y-2 pl-12">
                  <p className={isCorrect ? 'text-green-600' : 'text-red-600'}>Your answer: {userAnswer}</p>
                  {!isCorrect && <p className="text-primary">Correct answer: {question.correctAnswer}</p>}
                  <p className="text-muted-foreground pt-2">
                    <span className="font-semibold">Explanation: </span>
                    {question.explanation}
                  </p>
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
  const [userAnswers, setUserAnswers] = useState<AnswerSelection>({});

  const handleQuizStart = (quiz: DynamicQuizGenerateOutput) => {
    setQuizData(quiz);
    setUserAnswers({});
    setQuizState('taking');
  };

  const handleQuizEnd = (answers: AnswerSelection) => {
    setUserAnswers(answers);
    setQuizState('results');
  };
  
  const handleRestart = () => {
    setQuizData(null);
    setUserAnswers({});
    setQuizState('config');
  };

  return (
    <div className="flex flex-col items-center justify-center p-4">
      {quizState === 'config' && <QuizConfig onQuizStart={handleQuizStart} />}
      {quizState === 'taking' && quizData && <QuizTaker quiz={quizData} onQuizEnd={handleQuizEnd} />}
      {quizState === 'results' && quizData && <QuizResults quiz={quizData} answers={userAnswers} onRestart={handleRestart} />}
    </div>
  );
}
