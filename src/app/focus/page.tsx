'use client';

import { useState, useEffect, useRef, useCallback } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Slider } from '@/components/ui/slider';
import { Badge } from '@/components/ui/badge';
import { Play, Pause, RefreshCw, Volume2, VolumeX, Zap, Coffee, Brain, Flame, Target, Award } from 'lucide-react';
import { cn } from '@/lib/utils';
import { useLocalStorage } from '@/hooks/use-local-storage';
import { useToast } from '@/hooks/use-toast';
import { useUser, useFirestore } from '@/firebase';
import { doc, getDoc, updateDoc, increment, arrayUnion } from 'firebase/firestore';


type TimerMode = 'work' | 'shortBreak' | 'longBreak';

const timeSettings: Record<TimerMode, number> = {
    work: 25 * 60,
    shortBreak: 5 * 60,
    longBreak: 15 * 60,
};

const modeConfig: Record<TimerMode, { label: string; color: string; bg: string; icon: React.ReactNode; description: string }> = {
    work: {
        label: 'Focus',
        color: 'text-red-500',
        bg: 'bg-red-500/10 border-red-500/20',
        icon: <Brain className="h-5 w-5" />,
        description: 'Time to focus. Eliminate distractions.',
    },
    shortBreak: {
        label: 'Short Break',
        color: 'text-green-500',
        bg: 'bg-green-500/10 border-green-500/20',
        icon: <Coffee className="h-5 w-5" />,
        description: 'Take a short breather.',
    },
    longBreak: {
        label: 'Long Break',
        color: 'text-blue-500',
        bg: 'bg-blue-500/10 border-blue-500/20',
        icon: <Zap className="h-5 w-5" />,
        description: 'Great work! Take a longer rest.',
    },
};

const ambientSounds = [
    { id: 'rain', label: '🌧️ Rain', frequency: 200, type: 'noise' as const },
    { id: 'forest', label: '🌲 Forest', frequency: 150, type: 'noise' as const },
    { id: 'cafe', label: '☕ Café', frequency: 300, type: 'noise' as const },
    { id: 'waves', label: '🌊 Waves', frequency: 100, type: 'noise' as const },
];

function useAmbientSound(volume: number) {
    const audioCtxRef = useRef<AudioContext | null>(null);
    const noiseNodeRef = useRef<AudioBufferSourceNode | null>(null);
    const gainNodeRef = useRef<GainNode | null>(null);
    const filterRef = useRef<BiquadFilterNode | null>(null);
    const [activeSound, setActiveSound] = useState<string | null>(null);

    const stopSound = useCallback(() => {
        if (noiseNodeRef.current) {
            try { noiseNodeRef.current.stop(); } catch {}
            noiseNodeRef.current = null;
        }
        setActiveSound(null);
    }, []);

    const playSound = useCallback((soundId: string, frequency: number) => {
        if (typeof window === 'undefined') return;

        if (activeSound === soundId) {
            stopSound();
            return;
        }

        stopSound();

        if (!audioCtxRef.current) {
            audioCtxRef.current = new AudioContext();
        }
        const ctx = audioCtxRef.current;

        // Generate brown/white noise buffer
        const bufferSize = ctx.sampleRate * 4;
        const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
        const data = buffer.getChannelData(0);
        let lastOut = 0;
        for (let i = 0; i < bufferSize; i++) {
            const white = Math.random() * 2 - 1;
            // Brown noise
            lastOut = (lastOut + 0.02 * white) / 1.02;
            data[i] = lastOut * 3.5;
        }

        const source = ctx.createBufferSource();
        source.buffer = buffer;
        source.loop = true;

        const filter = ctx.createBiquadFilter();
        filter.type = 'lowpass';
        filter.frequency.value = frequency;

        const gain = ctx.createGain();
        gain.gain.value = volume / 100;

        source.connect(filter);
        filter.connect(gain);
        gain.connect(ctx.destination);
        source.start();

        noiseNodeRef.current = source;
        gainNodeRef.current = gain;
        filterRef.current = filter;
        setActiveSound(soundId);
    }, [activeSound, stopSound, volume]);

    useEffect(() => {
        if (gainNodeRef.current) {
            gainNodeRef.current.gain.value = volume / 100;
        }
    }, [volume]);

    useEffect(() => {
        return () => stopSound();
    }, [stopSound]);

    return { activeSound, playSound, stopSound };
}

function playAlarm() {
    if (typeof window === 'undefined') return;
    const ctx = new AudioContext();
    const times = [0, 0.3, 0.6];
    times.forEach(t => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.frequency.value = 880;
        osc.type = 'sine';
        gain.gain.setValueAtTime(0.5, ctx.currentTime + t);
        gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + t + 0.25);
        osc.start(ctx.currentTime + t);
        osc.stop(ctx.currentTime + t + 0.25);
    });
}

function LearningHabitTracker({ streak, todaySessions }: { streak: number, todaySessions: number }) {
  return (
    <Card>
      <CardHeader className="pb-3">
        <CardTitle className="text-base">Learning Habits</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="flex items-center justify-between p-3 bg-muted rounded-md">
            <div className="flex items-center gap-2">
                <Flame className="h-5 w-5 text-orange-500"/>
                <p className="font-semibold">Study Streak</p>
            </div>
            <p className="font-bold text-lg">{streak} Day{streak !== 1 && 's'}</p>
        </div>
         <div className="flex items-center justify-between p-3 bg-muted rounded-md">
            <div className="flex items-center gap-2">
                <Target className="h-5 w-5 text-blue-500"/>
                <p className="font-semibold">Today's Sessions</p>
            </div>
            <p className="font-bold text-lg">{todaySessions}</p>
        </div>
      </CardContent>
    </Card>
  );
}

export default function FocusPage() {
    const { user } = useUser();
    const firestore = useFirestore();
    const [mode, setMode] = useState<TimerMode>('work');
    const [timeLeft, setTimeLeft] = useState(timeSettings.work);
    const [isRunning, setIsRunning] = useState(false);
    const [sessionsInView, setSessionsInView] = useState(0); // For the current view session
    const [volume, setVolume] = useState(50);
    const [isMuted, setIsMuted] = useState(false);
    const intervalRef = useRef<NodeJS.Timeout | null>(null);
    const { activeSound, playSound } = useAmbientSound(isMuted ? 0 : volume);
    const { toast } = useToast();
    
    const [stats, setStats] = useLocalStorage('mawaup-focus-stats', {
        streak: 0,
        lastSessionDate: null as string | null,
        todaySessions: 0,
    });

    const config = modeConfig[mode];
    const totalTime = timeSettings[mode];
    const progress = ((totalTime - timeLeft) / totalTime) * 100;

    const minutes = Math.floor(timeLeft / 60);
    const seconds = timeLeft % 60;
    const display = `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;

    const handleModeChange = (newMode: TimerMode) => {
        setMode(newMode);
        setTimeLeft(timeSettings[newMode]);
        setIsRunning(false);
        if (intervalRef.current) clearInterval(intervalRef.current);
    };

    const handleReset = () => {
        setTimeLeft(timeSettings[mode]);
        setIsRunning(false);
        if (intervalRef.current) clearInterval(intervalRef.current);
    };
    
    const updateStats = useCallback(async () => {
        if (!user || !firestore) return;

        const today = new Date().toDateString();
        const yesterday = new Date(Date.now() - 864e5).toDateString();
        
        let awardedBadges: string[] = [];

        setStats(prev => {
            const isNewDay = prev.lastSessionDate !== today;
            const isContinuingStreak = prev.lastSessionDate === yesterday;

            let newStreak = prev.streak;
            if (isNewDay) {
                newStreak = isContinuingStreak ? prev.streak + 1 : 1;
            }
            
            const newTodaySessions = isNewDay ? 1 : prev.todaySessions + 1;

            // Check for streak milestones
            if (newStreak > prev.streak && [3, 7, 14, 30].includes(newStreak)) {
                const badgeName = `${newStreak}-Day Study Streak`;
                awardedBadges.push(badgeName);
                toast({ title: `🔥 Badge Unlocked: ${badgeName}!`, description: "You're building a great habit! Keep it up.", duration: 5000 });
            }
            // Check for session milestones
            if (newTodaySessions > (isNewDay ? 0 : prev.todaySessions) && [3, 5, 10].includes(newTodaySessions)) {
                 const badgeName = `${newTodaySessions} Sessions in a Day`;
                 awardedBadges.push(badgeName);
                 toast({ title: `🎯 Badge Unlocked: ${badgeName}!`, description: 'Incredible focus! You\'re on fire.', duration: 5000 });
            }

            return {
                streak: newStreak,
                lastSessionDate: today,
                todaySessions: newTodaySessions
            };
        });

        const userRef = doc(firestore, 'users', user.uid);
        
        // Save any newly awarded badges to Firestore
        if (awardedBadges.length > 0) {
            await updateDoc(userRef, {
                badges: arrayUnion(...awardedBadges)
            });
        }

        // Award XP
        const XP_PER_SESSION = 25;
        try {
            const userSnap = await getDoc(userRef);
            if (userSnap.exists()) {
                const userData = userSnap.data();
                const currentLevel = userData.level || 1;
                const currentXp = userData.xp || 0;
                const xpForNextLevel = 100 * currentLevel;
                const newXp = currentXp + XP_PER_SESSION;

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
                    title: `+${XP_PER_SESSION} XP`,
                    description: "For completing a focus session!"
                });
            }
        } catch (e) {
            console.error("Failed to award XP:", e);
        }
    }, [user, firestore, setStats, toast]);

    useEffect(() => {
        if (isRunning) {
            intervalRef.current = setInterval(() => {
                setTimeLeft(prev => {
                    if (prev <= 1) {
                        clearInterval(intervalRef.current!);
                        setIsRunning(false);
                        playAlarm();
                        if (mode === 'work') {
                           setSessionsInView(s => s + 1);
                           updateStats();
                        }
                        return 0;
                    }
                    return prev - 1;
                });
            }, 1000);
        } else {
            if (intervalRef.current) clearInterval(intervalRef.current);
        }
        return () => {
            if (intervalRef.current) clearInterval(intervalRef.current);
        };
    }, [isRunning, mode, updateStats]);

    // Circumference for SVG circle
    const radius = 120;
    const circumference = 2 * Math.PI * radius;
    const strokeDashoffset = circumference - (progress / 100) * circumference;
    
    const todayString = new Date().toDateString();
    const currentTodaySessions = stats.lastSessionDate === todayString ? stats.todaySessions : 0;

    return (
        <div className="container mx-auto p-4 max-w-4xl">
            <div className="text-center mb-8">
                <Brain className="h-16 w-16 text-primary mx-auto mb-4" />
                <h1 className="text-4xl font-bold tracking-tight">Focus Zone</h1>
                <p className="text-lg text-muted-foreground mt-2">
                    Stay productive with the Pomodoro technique and track your learning habits.
                </p>
            </div>

            <div className="grid md:grid-cols-3 gap-6 items-start">
                {/* Timer Card */}
                <div className="md:col-span-2">
                    <Card className={cn("border-2 transition-colors", config.bg)}>
                        <CardHeader className="pb-2">
                            {/* Mode Tabs */}
                            <div className="flex gap-2 justify-center">
                                {(Object.keys(modeConfig) as TimerMode[]).map(m => (
                                    <Button
                                        key={m}
                                        variant={mode === m ? 'default' : 'ghost'}
                                        size="sm"
                                        onClick={() => handleModeChange(m)}
                                        className="flex items-center gap-1"
                                    >
                                        {modeConfig[m].icon}
                                        {modeConfig[m].label}
                                    </Button>
                                ))}
                            </div>
                        </CardHeader>
                        <CardContent className="flex flex-col items-center gap-6 pt-4">
                            {/* Circular Timer */}
                            <div className="relative flex items-center justify-center">
                                <svg width="280" height="280" className="-rotate-90">
                                    {/* Background circle */}
                                    <circle
                                        cx="140"
                                        cy="140"
                                        r={radius}
                                        fill="none"
                                        stroke="currentColor"
                                        strokeWidth="8"
                                        className="text-muted/20"
                                    />
                                    {/* Progress circle */}
                                    <circle
                                        cx="140"
                                        cy="140"
                                        r={radius}
                                        fill="none"
                                        stroke="currentColor"
                                        strokeWidth="8"
                                        strokeLinecap="round"
                                        strokeDasharray={circumference}
                                        strokeDashoffset={strokeDashoffset}
                                        className={cn("transition-all duration-1000", config.color)}
                                    />
                                </svg>
                                <div className="absolute flex flex-col items-center">
                                    <span className="text-6xl font-mono font-bold tracking-tight">{display}</span>
                                    <span className={cn("text-sm font-medium mt-1", config.color)}>{config.description}</span>
                                </div>
                            </div>

                            {/* Controls */}
                            <div className="flex items-center gap-4">
                                <Button
                                    variant="outline"
                                    size="icon"
                                    onClick={handleReset}
                                    className="h-12 w-12 rounded-full"
                                >
                                    <RefreshCw className="h-5 w-5" />
                                </Button>
                                <Button
                                    size="lg"
                                    onClick={() => setIsRunning(r => !r)}
                                    className={cn("h-14 w-14 rounded-full text-lg", isRunning ? "bg-red-500 hover:bg-red-600" : "")}
                                >
                                    {isRunning ? <Pause className="h-6 w-6" /> : <Play className="h-6 w-6" />}
                                </Button>
                                <Badge variant="outline" className="h-12 px-4 text-sm">
                                    🍅 {sessionsInView}
                                </Badge>
                            </div>
                        </CardContent>
                    </Card>
                </div>

                {/* Ambient Sound & Volume */}
                <div className="space-y-4">
                    <LearningHabitTracker streak={stats.streak} todaySessions={currentTodaySessions} />
                    <Card>
                        <CardHeader className="pb-3">
                            <CardTitle className="text-base">Ambient Sound</CardTitle>
                            <CardDescription>Pick a background sound to help you focus.</CardDescription>
                        </CardHeader>
                        <CardContent className="space-y-3">
                            <div className="grid grid-cols-2 gap-2">
                                {ambientSounds.map(sound => (
                                    <Button
                                        key={sound.id}
                                        variant={activeSound === sound.id ? 'default' : 'outline'}
                                        size="sm"
                                        onClick={() => playSound(sound.id, sound.frequency)}
                                        className="w-full"
                                    >
                                        {sound.label}
                                    </Button>
                                ))}
                            </div>
                        </CardContent>
                    </Card>

                    <Card>
                        <CardHeader className="pb-3">
                            <CardTitle className="text-base flex items-center justify-between">
                                Volume
                                <Button
                                    variant="ghost"
                                    size="icon"
                                    className="h-8 w-8"
                                    onClick={() => setIsMuted(m => !m)}
                                >
                                    {isMuted ? <VolumeX className="h-4 w-4" /> : <Volume2 className="h-4 w-4" />}
                                </Button>
                            </CardTitle>
                        </CardHeader>
                        <CardContent>
                            <Slider
                                value={[isMuted ? 0 : volume]}
                                min={0}
                                max={100}
                                step={1}
                                onValueChange={([val]) => {
                                    setVolume(val);
                                    setIsMuted(val === 0);
                                }}
                            />
                            <p className="text-xs text-muted-foreground mt-2 text-right">{isMuted ? 0 : volume}%</p>
                        </CardContent>
                    </Card>

                </div>
            </div>
        </div>
    );
}
