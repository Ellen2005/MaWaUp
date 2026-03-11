'use client';

import { useState, useEffect, useRef } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Zap, Play, Pause, RefreshCw } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

type TimerMode = 'work' | 'shortBreak' | 'longBreak';

const timeSettings: Record<TimerMode, number> = {
    work: 25 * 60,
    shortBreak: 5 * 60,
    longBreak: 15 * 60,
};

// Base64 encoded WAV file for a simple alarm sound
const alarmSound = "data:audio/wav;base64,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MAM4AzgDOAMoAxgC9AKsApwCaAI8AiwCLAIoAjACLAIoAjgCKAI8AjwCJAIUAegByAGcAYgBgAGAAYABgAGAAYABhAGQAZwBqAGwAbgBuAGsAZQBlAGMAZAByAHkAgACHAIgAiwCOAJIAmwCkAKcAswC+AMgA0QDXANgA2ADWANEAzwDKALwAsACjAJQAhgB/AHgAbwBrAGsAcAB2AHcAegB8AH4AgwCKAJUAoACpALUAvQDJAM4AzADLALEAoQCNAH8AbABhAFkASQA8ACcACQD4APIAzgDAALsArQCjAJgAiQB+AHYAcQBvAG8AbwBwAG8AdAB2AHkAfgCFAIsAlgCiAKsAtQC9AMYAygDKAMYAwACyAKMAmwCIAG4AawBmAF8AXQBZAFcAUwBPAEwASwBKAEgARwBHAEcA SABHAEcASABIAEgASABIAEkASgBLAEwATQBOAE8AUABRAFIASwBMAEsASgBHAEUAQwC+ALwAvwC+AL8AvwC/AL8AvwC+ALoAugC5ALkAuAC3ALYAtgCxALEArwCuAKwAqwCpAKkAoQChAJsAmgCLAIsAigCJAIUAhAB/AH8AfgB9AHoAeQB5AHgAdwB3AHQAdAB0AHMAcwByAHIAcQBxAHAAcABwAG8AcwBvAGUAZAAsAAsAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAPYA/QD9AP8A/wD/AP8A/wD/AP8A/wD/AP8A/wD/AP8A/wD/AP8A/wD/AP8A/wD/AP8A/wD/AP8A/wD/AP8A/wD/AP8A/wD/AP8A/wD/AP8A/wD/AP8A/wD/AP8A/wD/AP8A/wD/AP8A/wD/AP8A/wD/AP8A/wD/AP8A/wD/AP8A/wD/AP8A/wD/AP8A/wD/AP8A/wD/AP8A/wD/AP8A/wD/AP8A/wD/AP8A/wD/AP8A/wD/AP8A/wD/AP8A/wD/AP8A/wD/AP8A/wD/AP8A/wD/AP8A/wD/AP8A/wD/AP8A/wD/AP8A/wD/AP8A/wD/AP8A/wD/AP8A/wD/AP8A/wD/AP8A/wD/AP8A/wD/AP8A/wD/AP8A/wD/AP8A/wD/AP8A/wD/AP8A/wD/AP8A/wD/AP8A/wD/AP8A/wD/AP8A/wD/AP8A/wD/AP8A/wD/AP8A/wD/AP8A/wD/AP8A/wD/AP8A/wD/AP8A/wD/AP8A/wD/AP8A/wD/AP8A/wD/AP8A/wD/AP8A/wD/AP8A/wD/AP8A/wD/AP8A/wD/AP8A/wD/AP8A/wD/AP8A/wD/AP8A/wD/AP8A/wD/AP8A/wD/AP8A/wD/AP8A/wD/AP8A/wD/AP8A/wD/AP8A/wD/AP8A/wD/AP8A/wD/AP8A/wD/AP8A/wD/AP8A/wD/AP8A/wD/AP8A/wD/AP8A/wD/AP8A/wD/AP8A/wD/AP8A/wD/AP8A/wD/AP8A/wD/AP8A/wD/AP8A/wD/AP8A/wD/AP8A/wD/AP8A/wD/AP8A/wD/AP8A/wD/AP8A/wD/AP8A/wD/AP8A/wD/AP8A/wD/AP8A/wD/AP8A/wD/AP8A/wD/AP8A/wD/AP8A/wD/AP8A/wD/AP8A/wD/AP8A/wD/AP8A/wD/AP8A/wD/AP8A/wD/AP8A/wD/AP8A/wD/AP8A/wD/AP8A/wD/AP8A/wD/AP8A/wD/AP8A/wD/AP8A/wD/AP8A/wD/AP8A/wD/AP8A/wD/AP8A/wD/AP8A/wD/AP8A/wD/AP8A/wD/AP8A/wD/AP8A/wD/AP8A/wD/AP8A/wD/AP8A/wD/AP8A/wD/AP8A/wD/AP8A/wD/AP8A/wD/AP8A/wD/AP8A/wD/AP8A/wD/AP8A/wD/AP8A/wD/AP8A/wD/AP8A/wD/AP8A/wD/AP8A/wD/AP8A/wD/AP8A/wD/AP8A/wD/AP8A/wD/AP8A/wD/AP8A/wD/AP8A/wD/AP8A/wD/AP8A/wD/AP8A/wD/AP8A/wD/AP8A/wD/AP8A/wD/AP8A/wD/AP8A/wD/AP8A/wD/AP8A/wD/AP8A/wD/AP8A/wD/AP8A/wD/AP8A/wD/AP8A/wD/AP8A/wD/AP8A/wD/AP8A/wD/AP8A/wD/AP8A/wD/AP8A/wD/AP8A/wD/AP8A/wD/AP8A/wD/AP8A/wD/AP8A/wD/AP8A/wD/AP8A/wD/AP8A/wD/AP8A/wD/AP8A/wD/AP8A/wD/AP8A/wD/AP8A/wD/AP8A/wD/AP8A/wD/AP8A/wD/AP8A/wD/AP8A/wD/AP8A/wD/AP8A/wD/AP8A/wD/AP8A/wD/AP8A/wD/AP8A/wD/AP8A/wD/AP8A/wD/AP8A/wD/AP8A/wD/AP8A/wD/AP8A/wD/AP8A/wD/AP8A/wD/AP8A/wD/AP8A/wD/AP8A/wD/AP8A/wD/AP8A/wD/AP8A/wD/AP8A/wD/AP8A/wD/AP8A/wD/AP8A/wD/AP8A/wD/AP8A/wD/AP8A/wD/AP8A/wD/AP8A/wD/AP8A/wD/AP8A/wD/AP8A/wD/AP8A/wD/AP8A/wD/AP8A/wD/AP8A/wD/AP8A/wD/AP8A/wD/AP8A/wD/AP8A/wD/AP8A/wD/AP8A/wD/AP8A/wD/AP8A/wD/AP8A/wD/AP8A/wD/AP8A/wD/AP8A/wD/AP8A/wD/AP8A/wD/AP8A/wD/AP8A/wD/AP8A/wD/AP8A/wD/AP8A/wD/AP8A/wD/AP8A/wD/AP8A/wD/AP8A/wD/AP8A/wD/AP8A/wD/AP8A/wD/AP8A/wD/AP8A/wD/AP8A/wD/AP8A/wD/AP8A/wD/AP8A/wD/AP8A/wD/AP8A/wD/AP8A/wD/AP8A/wD/AP8A/wD/AP8A/wD/AP8A/wD/AP8A/wD/AP8A/wD/AP8A/wD/AP8A/wD/AP8A/wD/AP8A/wD/AP8A/wD/AP8A/wD/AP8A/wD/AP8A/wD/AP8A/wD/AP8A/wD/AP8A/wD/AP8A/wD/AP8A/wD/AP8A/wD/AP8A/wD/AP8A/wD/AP8A/wD/AP8A/wD/AP8A/wD/AP8A/wD/AP8A/wD/AP8A/wD/AP8A/wD/AP8A/wD/AP8A/wD/AP8A/wD/AP8A/wD/AP8A/wD/AP8A/wD/AP8A/wD/AP8A/wD/AP8A/wD/AP8A/wD/AP8A/wD/AP8A/wD/AP8A/wD/AP8A/wD/AP8A/wD/AP8A/wD/AP8A/wD/AP8A/wD/AP8A/wD/AP8A/wD/AP8A/wD/AP8A/wD/AP8A/wD/AP8A/wD/AP8A/wD/AP8A/wD/AP8A/wD/AP8A/wD/AP8A/wD/AP8A/wD/AP8A/wD/AP8A/wD/AP8A/wD/AP8A/wD/AP8A/wD/AP8A/wD/AP8A/wD/AP8A/wD/AP8A/wD/AP8A/wD/AP8A/wD/AP8A/wD/AP8A/wD/AP8A/wD/AP8A/wD/AP8A/wD/AP8A/wD/AP8A/wD/AP8A/wD/AP8A/wD/AP8A/wD/AP8A/wD/AP8A/wD/AP8A/wD/AP8A/wD/AP8A/wD/AP8A/wD/AP8A/wD/AP8A/wD/AP8A/wD/AP8A/wD/AP8A/wD/AP8A/wD/AP8A/wD/AP8A/wD/AP8A/wD/AP8A/wD/AP8A/wD/AP8A/wD/AP8A/wD/AP8A/wD/AP8A/wD/AP8A/wD/AP8A/wD/AP8A/wD/AP8A/wD/AP8A/wD/AP8A/wD/AP8A/wD/AP8A/wD/AP8A/wD/AP8A/wD/AP8A/wD/AP8A/wD/AP8A/wD/AP8A/wD/AP8A/wD/AP8A/wD/AP8A/wD/AP8A/wD/AP8A/wD/AP8A/wD/AP8A/wD/AP8A/wD/AP8A/wD/AP8A/wD/AP8A/wD/AP8A/wD/AP8A/wD/AP8A/wD/AP8A/wD/AP8A/wD/AP8A/wD/AP8A/w-==";

    useEffect(() => {
        // Pre-load the audio element
        if (typeof window !== 'undefined') {
            audioRef.current = new Audio(alarmSound);
        }
    }, []);

    useEffect(() => {
        let interval: NodeJS.Timeout | null = null;

        if (isActive && timeLeft > 0) {
            interval = setInterval(() => {
                setTimeLeft(time => time - 1);
            }, 1000);
        } else if (timeLeft === 0) {
            setIsActive(false);
            audioRef.current?.play();
            toast({ title: "Time's up!", description: `Your ${mode === 'work' ? 'work session' : 'break'} is over.` });
            
            // Automatically switch to the next mode
            if (mode === 'work') {
                switchMode('shortBreak');
            } else {
                switchMode('work');
            }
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

                </CardContent>
            </Card>

        </div>
    );
}
