'use client';
import { useState, useEffect, useMemo } from 'react';
import { Card, CardHeader, CardTitle, CardContent, CardDescription } from "@/components/ui/card";
import { Settings, User, Bell, Palette, Loader2, Award } from "lucide-react";
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Switch } from '@/components/ui/switch';
import { Separator } from '@/components/ui/separator';
import { useToast } from '@/hooks/use-toast';
import { useTheme } from 'next-themes';
import { useUser, useFirestore, useAuth, useDoc } from '@/firebase';
import { doc, updateDoc } from 'firebase/firestore';
import { updateProfile } from 'firebase/auth';
import { useRouter } from 'next/navigation';
import { Progress } from '@/components/ui/progress';

type UserProfile = {
    name: string;
    email: string;
    level: number;
    xp: number;
    badges: string[];
}

export default function SettingsPage() {
    const { toast } = useToast();
    const { theme, setTheme } = useTheme();
    const { user, isLoading: isUserLoading } = useUser();
    const router = useRouter();
    const firestore = useFirestore();
    const auth = useAuth();
    
    const userDocRef = useMemo(() => user ? doc(firestore, 'users', user.uid) : null, [user, firestore]);
    const { data: userProfile, isLoading: isProfileLoading } = useDoc<UserProfile>(userDocRef);

    const [name, setName] = useState('');
    const [isSaving, setIsSaving] = useState(false);
    const [notifications, setNotifications] = useState({
        email: true,
        reminders: true,
    });

    useEffect(() => {
        if (user) {
            setName(user.displayName || '');
        }
    }, [user]);

    // Redirect if not logged in
    useEffect(() => {
        if (!isUserLoading && !user) {
            router.push('/login');
        }
    }, [isUserLoading, user, router]);

    const handleSaveChanges = async () => {
        if (!user || !firestore || !auth?.currentUser) {
            toast({ variant: 'destructive', title: 'You must be logged in to save settings.'});
            return;
        }
        setIsSaving(true);
        try {
            // Update firestore document
            if (name !== user.displayName) {
                const userDocRef = doc(firestore, 'users', user.uid);
                await updateDoc(userDocRef, { name });

                // Update auth profile
                await updateProfile(auth.currentUser, { displayName: name });
            }

            toast({
                title: 'Settings Saved',
                description: 'Your changes have been saved successfully.',
            });
        } catch (error: any) {
            toast({
                variant: 'destructive',
                title: 'Error saving settings',
                description: error.message,
            });
        }
        setIsSaving(false);
    };

    const handleNotificationChange = (id: keyof typeof notifications, checked: boolean) => {
        setNotifications(prev => ({ ...prev, [id]: checked }));
    };

    const isLoading = isUserLoading || isProfileLoading;
    
    if (isLoading || !user || !userProfile) {
        return (
            <div className="flex justify-center items-center h-full min-h-[calc(100vh-10rem)]">
                <Loader2 className="h-8 w-8 animate-spin" />
            </div>
        )
    }

    const xpForNextLevel = 100 * (userProfile.level || 1);
    const xpProgress = userProfile.xp ? (userProfile.xp / xpForNextLevel) * 100 : 0;

    return (
    <div className="container mx-auto p-4 max-w-4xl">
        <div className="text-left mb-8">
            <h1 className="text-4xl font-bold tracking-tight flex items-center gap-3"><Settings className="h-10 w-10"/> Settings</h1>
            <p className="text-lg text-muted-foreground mt-2">
                Manage your account, preferences, and notification settings.
            </p>
        </div>

        <div className="space-y-8">
            {/* Profile Settings */}
            <Card>
                <CardHeader>
                    <CardTitle className="flex items-center gap-2"><User /> Profile</CardTitle>
                    <CardDescription>Update your personal information and view your progress.</CardDescription>
                </CardHeader>
                <CardContent className="space-y-6">
                    <div className="flex items-center gap-6">
                        <Avatar className="h-20 w-20">
                            <AvatarImage src={user.photoURL || undefined} />
                            <AvatarFallback>{name.charAt(0).toUpperCase() || 'U'}</AvatarFallback>
                        </Avatar>
                        <div className="flex-1">
                            <Label>Level {userProfile.level || 1}</Label>
                            <Progress value={xpProgress} className="mt-2" />
                            <p className="text-sm text-muted-foreground mt-1 text-right">{userProfile.xp || 0} / {xpForNextLevel} XP</p>
                        </div>
                    </div>
                    <div className="grid md:grid-cols-2 gap-4">
                        <div className="space-y-2">
                            <Label htmlFor="fullName">Full Name</Label>
                            <Input id="fullName" value={name} onChange={e => setName(e.target.value)} disabled={isSaving}/>
                        </div>
                        <div className="space-y-2">
                            <Label htmlFor="email">Email Address</Label>
                            <Input id="email" type="email" value={user.email || ''} readOnly />
                        </div>
                    </div>
                </CardContent>
            </Card>
            
            {/* Gamification */}
            <Card>
                <CardHeader>
                    <CardTitle className="flex items-center gap-2"><Award /> Badges & Achievements</CardTitle>
                    <CardDescription>View the badges you have earned on your learning journey.</CardDescription>
                </CardHeader>
                <CardContent>
                    {userProfile.badges && userProfile.badges.length > 0 ? (
                        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
                            {userProfile.badges.map(badge => (
                                <div key={badge} className="flex flex-col items-center text-center p-4 border rounded-lg bg-muted/50">
                                    <Award className="h-10 w-10 text-yellow-500 mb-2" />
                                    <p className="font-semibold text-sm">{badge}</p>
                                </div>
                            ))}
                        </div>
                    ) : (
                        <p className="text-muted-foreground text-center py-8">Your earned badges will appear here. Keep learning to unlock them!</p>
                    )}
                </CardContent>
            </Card>


            {/* Preferences */}
            <Card>
                <CardHeader>
                    <CardTitle className="flex items-center gap-2"><Palette /> Preferences</CardTitle>
                    <CardDescription>Customize the look and feel of the application.</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                    <div className="flex items-center justify-between p-4 border rounded-lg">
                        <div>
                            <Label>Appearance</Label>
                            <p className="text-sm text-muted-foreground">Choose between light, dark, or system theme.</p>
                        </div>
                        <div className="flex items-center gap-2">
                            <Button variant={theme === 'light' ? 'secondary' : 'outline'} size="sm" onClick={() => setTheme('light')}>Light</Button>
                            <Button variant={theme === 'dark' ? 'secondary' : 'outline'} size="sm" onClick={() => setTheme('dark')}>Dark</Button>
                            <Button variant={theme === 'system' ? 'secondary' : 'outline'} size="sm" onClick={() => setTheme('system')}>System</Button>
                        </div>
                    </div>
                </CardContent>
            </Card>

            {/* Notification Settings */}
            <Card>
                <CardHeader>
                    <CardTitle className="flex items-center gap-2"><Bell /> Notifications</CardTitle>
                    <CardDescription>Choose how you want to be notified.</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                    <div className="flex items-center justify-between">
                        <div>
                            <Label htmlFor="email-notifications">Email Notifications</Label>
                            <p className="text-sm text-muted-foreground">Receive updates about your account and new features.</p>
                        </div>
                        <Switch id="email-notifications" checked={notifications.email} onCheckedChange={(checked) => handleNotificationChange('email', checked)} />
                    </div>
                     <Separator />
                    <div className="flex items-center justify-between">
                        <div>
                            <Label htmlFor="study-reminders">Study Reminders</Label>
                            <p className="text-sm text-muted-foreground">Notifications for upcoming deadlines and study sessions.</p>
                        </div>
                        <Switch id="study-reminders" checked={notifications.reminders} onCheckedChange={(checked) => handleNotificationChange('reminders', checked)} />
                    </div>
                </CardContent>
            </Card>

            <div className="flex justify-end">
                <Button onClick={handleSaveChanges} disabled={isSaving}>
                    {isSaving ? <><Loader2 className="mr-2 h-4 w-4 animate-spin"/> Saving...</> : 'Save Changes'}
                </Button>
            </div>
        </div>
    </div>
  );
}
