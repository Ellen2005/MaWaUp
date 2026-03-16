'use client';
import { useState, useRef, useEffect } from 'react';
import { Card, CardHeader, CardTitle, CardContent, CardFooter, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Loader2, Mic, MicOff, Send, Sparkles, Volume2, User, ThumbsUp, ThumbsDown } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { mawaTts } from '@/ai/flows/mawa-tts';
import { useSpeechToText } from '@/hooks/use-speech-to-text';
import { useUser, useFirestore } from '@/firebase';
import { addDoc, collection, serverTimestamp } from 'firebase/firestore';


export type Message = {
  role: 'user' | 'model';
  content: string;
};

interface MawaChatbotProps {
    messages: Message[];
    onSendMessage: (message: string) => Promise<void>;
    isLoading: boolean;
}

export function MawaChatbot({ messages, onSendMessage, isLoading }: MawaChatbotProps) {
  const [input, setInput] = useState('');
  const [isSpeaking, setIsSpeaking] = useState(false);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const scrollAreaRef = useRef<HTMLDivElement>(null);
  const { toast } = useToast();
  const { user } = useUser();
  const firestore = useFirestore();


  const { isRecording, transcript, startRecording, stopRecording } = useSpeechToText({
    onTranscript: (text) => setInput(text),
  });

  useEffect(() => {
    if (scrollAreaRef.current) {
      scrollAreaRef.current.scrollTo({
        top: scrollAreaRef.current.scrollHeight,
        behavior: 'smooth',
      });
    }
  }, [messages]);

  useEffect(() => {
    setInput(transcript);
  }, [transcript]);

  const handleSendMessage = async () => {
    if (!input.trim() || isLoading) return;
    await onSendMessage(input);
    setInput('');
    stopRecording();
  };
  
  const handleFeedback = async (messageContent: string, rating: 'good' | 'bad') => {
      if (!user || !firestore) {
          toast({ variant: 'destructive', title: 'Please log in to leave feedback.' });
          return;
      }
      try {
          await addDoc(collection(firestore, 'feedback'), {
              userId: user.uid,
              messageContent,
              rating,
              createdAt: serverTimestamp(),
          });
          toast({ title: 'Feedback submitted!', description: 'Thank you for helping us improve.' });
      } catch (error) {
          console.error("Error submitting feedback:", error);
          toast({ variant: 'destructive', title: 'Error', description: 'Could not submit feedback.' });
      }
  };

  const handleTextToSpeech = async (text: string) => {
    if (isSpeaking) {
      audioRef.current?.pause();
      audioRef.current = null;
      setIsSpeaking(false);
      return;
    }
    setIsSpeaking(true);
    try {
      const { audio } = await mawaTts({ text });
      const newAudio = new Audio(audio);
      audioRef.current = newAudio;
      newAudio.play();
      newAudio.onended = () => {
        setIsSpeaking(false);
        audioRef.current = null;
      };
    } catch (error) {
      console.error('TTS error:', error);
      toast({
        variant: 'destructive',
        title: 'An error occurred',
        description: 'Could not generate audio.',
      });
      setIsSpeaking(false);
    }
  };
  
  return (
    <Card className="w-full h-full flex flex-col">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Sparkles className="text-primary" />
          MaWaUp Bot
        </CardTitle>
        <CardDescription>Your personal AI tutor. Ask me anything about your courses!</CardDescription>
      </CardHeader>
      <CardContent className="flex-1 overflow-hidden">
        <ScrollArea className="h-full pr-4" ref={scrollAreaRef}>
          <div className="space-y-4">
            {messages.map((message, index) => (
              <div key={index} className={`flex items-start gap-3 ${message.role === 'user' ? 'justify-end' : ''}`}>
                {message.role === 'model' && (
                  <Avatar className="w-8 h-8 border-2 border-primary">
                    <AvatarFallback><Sparkles className="w-4 h-4" /></AvatarFallback>
                  </Avatar>
                )}
                <div className={`p-3 rounded-lg max-w-[80%] ${message.role === 'user' ? 'bg-primary text-primary-foreground' : 'bg-muted'}`}>
                  <p className="whitespace-pre-wrap">{message.content}</p>
                  {message.role === 'model' && message.content && (
                     <div className="flex items-center gap-2 mt-2 pt-2 border-t border-muted-foreground/10">
                        <Button variant="ghost" size="icon" className="h-6 w-6" onClick={() => handleTextToSpeech(message.content)}>
                            <Volume2 className="h-4 w-4 text-muted-foreground" />
                        </Button>
                        <div className="border-l h-5" />
                        <Button variant="ghost" size="icon" className="h-6 w-6" onClick={() => handleFeedback(message.content, 'good')}>
                            <ThumbsUp className="h-4 w-4 text-muted-foreground hover:text-green-500" />
                        </Button>
                        <Button variant="ghost" size="icon" className="h-6 w-6" onClick={() => handleFeedback(message.content, 'bad')}>
                            <ThumbsDown className="h-4 w-4 text-muted-foreground hover:text-red-500" />
                        </Button>
                    </div>
                  )}
                </div>
                {message.role === 'user' && (
                  <Avatar className="w-8 h-8 border">
                    <AvatarFallback><User className="w-4 h-4" /></AvatarFallback>
                  </Avatar>
                )}
              </div>
            ))}
            {isLoading && (
              <div className="flex items-start gap-3">
                <Avatar className="w-8 h-8 border-2 border-primary">
                  <AvatarFallback><Sparkles className="w-4 h-4" /></AvatarFallback>
                </Avatar>
                <div className="p-3 rounded-lg bg-muted flex items-center">
                  <Loader2 className="w-5 h-5 animate-spin" />
                </div>
              </div>
            )}
          </div>
        </ScrollArea>
      </CardContent>
      <CardFooter>
        <div className="flex w-full items-center space-x-2 relative">
          <Input
            id="message"
            placeholder={isRecording ? "Listening..." : "Type your message..."}
            className="flex-1 pr-20"
            autoComplete="off"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleSendMessage()}
            disabled={isLoading}
          />
          <Button type="button" size="icon" className="absolute right-[4.5rem]" variant={isRecording ? "destructive" : "outline"} onClick={isRecording ? stopRecording : startRecording}>
            {isRecording ? <MicOff /> : <Mic />}
            <span className="sr-only">{isRecording ? "Stop recording" : "Start recording"}</span>
          </Button>
          <Button type="submit" size="icon" className="absolute right-1" onClick={handleSendMessage} disabled={isLoading || !input.trim()}>
            <Send className="h-4 w-4" />
            <span className="sr-only">Send</span>
          </Button>
        </div>
      </CardFooter>
    </Card>
  );
}
