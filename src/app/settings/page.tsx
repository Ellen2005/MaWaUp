'use client';
import { useState } from 'react';
import { Card, CardHeader, CardTitle, CardContent, CardDescription, CardFooter } from "@/components/ui/card";
import { Settings, User, Bell, Palette, Upload } from "lucide-react";
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Switch } from '@/components/ui/switch';
import { Separator } from '@/components/ui/separator';
import { PlaceHolderImages } from '@/lib/placeholder-images';
import { useToast } from '@/hooks/use-toast';

type Theme = 'light' | 'dark' | 'system';

export default function SettingsPage() {
    const userAvatar = PlaceHolderImages.find(p => p.id === 'user-avatar');
    const { toast } = useToast();
    
    const [name, setName] = useState('Student Name');
    const [theme, setTheme] = useState<Theme>('dark');
    const [notifications, setNotifications] = useState({
        email: true,
        push: false,
        reminders: true,
    });

    const handleSaveChanges = () => {
        toast({
            title: 'Settings Saved',
            description: 'Your changes have been saved successfully.',
        });
    };

    const handleNotificationChange = (id: keyof typeof notifications, checked: boolean) => {
        setNotifications(prev => ({ ...prev, [id]: checked }));
    };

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
                    <CardDescription>Update your personal information and profile picture.</CardDescription>
                </CardHeader>
                <CardContent className="space-y-6">
                    <div className="flex items-center gap-6">
                        <Avatar className="h-20 w-20">
                            <AvatarImage src={userAvatar?.imageUrl} data-ai-hint={userAvatar?.imageHint} />
                            <AvatarFallback>SN</AvatarFallback>
                        </Avatar>
                        <Button variant="outline"><Upload className="mr-2 h-4 w-4"/> Change Avatar</Button>
                    </div>
                    <div className="grid md:grid-cols-2 gap-4">
                        <div className="space-y-2">
                            <Label htmlFor="fullName">Full Name</Label>
                            <Input id="fullName" value={name} onChange={e => setName(e.target.value)} />
                        </div>
                        <div className="space-y-2">
                            <Label htmlFor="email">Email Address</Label>
                            <Input id="email" type="email" defaultValue="student@example.com" readOnly />
                        </div>
                    </div>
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
                            <Label htmlFor="push-notifications">Push Notifications</Label>
                            <p className="text-sm text-muted-foreground">Get instant alerts on your devices.</p>
                        </div>
                        <Switch id="push-notifications" checked={notifications.push} onCheckedChange={(checked) => handleNotificationChange('push', checked)} />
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
                <Button onClick={handleSaveChanges}>Save Changes</Button>
            </div>
        </div>
    </div>
  );
}
