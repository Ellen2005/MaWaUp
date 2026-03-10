'use client';

import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Zap, Play, Pause, RefreshCw, Music } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

type TimerMode = 'work' | 'shortBreak' | 'longBreak';

const timeSettings: Record<TimerMode, number> = {
    work: 25 * 60,
    shortBreak: 5 * 60,
    longBreak: 15 * 60,
};

export default function FocusZonePage() {
    const [mode, setMode] = useState<TimerMode>('work');
    const [timeLeft, setTimeLeft] = useState(timeSettings.work);
    const [isActive, setIsActive] = useState(false);
    const { toast } = useToast();

    useEffect(() => {
        let interval: NodeJS.Timeout | null = null;

        if (isActive && timeLeft > 0) {
            interval = setInterval(() => {
                setTimeLeft(time => time - 1);
            }, 1000);
        } else if (timeLeft === 0) {
            setIsActive(false);
            // Here you could auto-play a sound
            toast({ title: "Time's up!", description: `Your ${mode === 'work' ? 'work session' : 'break'} is over.` });
        }

        return () => {
            if (interval) clearInterval(interval);
        };
    }, [isActive, timeLeft, mode, toast]);
    
    const toggleTimer = () => {
        setIsActive(!isActive);
    };

    const resetTimer = (newMode: TimerMode = mode) => {
        setIsActive(false);
        setMode(newMode);
        setTimeLeft(timeSettings[newMode]);
    };

    const switchMode = (newMode: TimerMode) => {
        if (isActive) {
            toast({ variant: 'destructive', title: "Can't switch mode while timer is active."});
            return;
        }
        resetTimer(newMode);
    };
    
    const formatTime = (seconds: number) => {
        const mins = Math.floor(seconds / 60).toString().padStart(2, '0');
        const secs = (seconds % 60).toString().padStart(2, '0');
        return `${mins}:${secs}`;
    };

    return (
        <div className="container mx-auto p-4 flex flex-col items-center">
            <div className="text-center mb-8">
                <Zap className="h-16 w-16 text-primary mx-auto mb-4" />
                <h1 className="text-4xl font-bold tracking-tight">Focus Zone</h1>
                <p className="text-lg text-muted-foreground mt-2 max-w-2xl mx-auto">
                    A distraction-free environment to help you concentrate and be productive.
                </p>
            </div>
            
            <Card className="w-full max-w-md text-center">
                <CardHeader>
                    <CardTitle className="text-3xl">Pomodoro Timer</CardTitle>
                    <CardDescription>Stay focused with timed work and break intervals.</CardDescription>
                </CardHeader>
                <CardContent className="flex flex-col items-center gap-6">
                    <div className="flex gap-2">
                        <Button variant={mode === 'work' ? 'default' : 'outline'} onClick={() => switchMode('work')}>Work</Button>
                        <Button variant={mode === 'shortBreak' ? 'default' : 'outline'} onClick={() => switchMode('shortBreak')}>Short Break</Button>
                        <Button variant={mode === 'longBreak' ? 'default' : 'outline'} onClick={() => switchMode('longBreak')}>Long Break</Button>
                    </div>

                    <div className="font-mono text-8xl font-bold my-4 p-6 bg-muted rounded-lg">
                        {formatTime(timeLeft)}
                    </div>
                    
                    <div className="flex gap-4">
                        <Button size="lg" onClick={toggleTimer}>
                            {isActive ? <Pause className="mr-2"/> : <Play className="mr-2"/>}
                            {isActive ? 'Pause' : 'Start'}
                        </Button>
                        <Button size="lg" variant="secondary" onClick={() => resetTimer()}>
                            <RefreshCw className="mr-2"/> Reset
                        </Button>
                    </div>

                    <div className="w-full pt-6">
                        <h4 className="font-semibold mb-2">Calming Sounds</h4>
                        <div className="flex justify-center gap-2">
                            <Button variant="outline" size="sm" disabled><Music className="mr-2"/>Rain</Button>
                            <Button variant="outline" size="sm" disabled><Music className="mr-2"/>Forest</Button>
                            <Button variant="outline" size="sm" disabled><Music className="mr-2"/>Cafe</Button>
                        </div>
                        <p className="text-xs text-muted-foreground mt-2">Background sounds coming soon.</p>
                    </div>

                </CardContent>
            </Card>

        </div>
    );
}
