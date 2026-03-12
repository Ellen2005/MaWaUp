'use client';

import { useState, ChangeEvent } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from '@/components/ui/dialog';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Upload, Link as LinkIcon, Edit, Video } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { ScrollArea } from '@/components/ui/scroll-area';

export type ResourceType = 'Document' | 'Video Lecture' | 'Course Link' | 'Blog';

export interface Resource {
    title: string;
    description: string;
    type: ResourceType | string;
    link?: string;
    subject: string;
    difficulty: 'Beginner' | 'Intermediate' | 'Advanced' | 'All';
    file?: File;
    content?: string; // For blog posts
}

interface ContributeModalProps {
    isOpen: boolean;
    onOpenChange: (isOpen: boolean) => void;
    onContribute: (resource: Resource) => void;
}

const initialResourceState: Resource = {
    title: '',
    description: '',
    type: 'Document',
    subject: '',
    difficulty: 'Intermediate',
};

export function ContributeModal({ isOpen, onOpenChange, onContribute }: ContributeModalProps) {
    const [activeTab, setActiveTab] = useState<ResourceType>('Document');
    const [resource, setResource] = useState<Resource>(initialResourceState);
    const [fileName, setFileName] = useState('');
    const { toast } = useToast();

    const handleInputChange = (field: keyof Resource, value: string | File) => {
        setResource(prev => ({...prev, [field]: value}));
    };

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
            handleInputChange('file', file);
            setFileName(file.name);
        }
    };
    
    const handleSubmit = () => {
        const resourceToSubmit: Resource = { ...resource, type: activeTab };
        onContribute(resourceToSubmit);
        setResource(initialResourceState); // Reset form
        setFileName('');
    };
    
    return (
        <Dialog open={isOpen} onOpenChange={onOpenChange}>
            <DialogContent className="sm:max-w-2xl flex flex-col h-[90vh]">
                <DialogHeader>
                    <DialogTitle>Contribute to the Library</DialogTitle>
                    <DialogDescription>Share a resource with the community. Select the type of resource you want to add.</DialogDescription>
                </DialogHeader>
                <ScrollArea className="flex-1 pr-6 -mr-2">
                    <Tabs value={activeTab} onValueChange={(value) => setActiveTab(value as ResourceType)} className="w-full">
                        <TabsList className="grid w-full grid-cols-4">
                            <TabsTrigger value="Document"><Upload className="w-4 h-4 mr-2"/> Document</TabsTrigger>
                            <TabsTrigger value="Video Lecture"><Video className="w-4 h-4 mr-2"/> Video</TabsTrigger>
                            <TabsTrigger value="Course Link"><LinkIcon className="w-4 h-4 mr-2"/>Link</TabsTrigger>
                            <TabsTrigger value="Blog"><Edit className="w-4 h-4 mr-2"/>Blog</TabsTrigger>
                        </TabsList>
                        
                        <div className="space-y-4 py-4">
                            <div className="grid grid-cols-2 gap-4">
                                <div className="space-y-2">
                                    <Label htmlFor="title">Title</Label>
                                    <Input id="title" placeholder="e.g., Intro to Python" value={resource.title} onChange={e => handleInputChange('title', e.target.value)} />
                                </div>
                                <div className="space-y-2">
                                    <Label htmlFor="subject">Subject</Label>
                                    <Input id="subject" placeholder="e.g., Computer Science" value={resource.subject} onChange={e => handleInputChange('subject', e.target.value)} />
                                </div>
                            </div>
                            <div className="space-y-2">
                                <Label htmlFor="description">Description</Label>
                                <Textarea id="description" placeholder="A brief summary of the resource." value={resource.description} onChange={e => handleInputChange('description', e.target.value)} />
                            </div>
                        </div>

                        <TabsContent value="Document" className="space-y-4">
                            <Label>Upload File</Label>
                            <Input id="file-upload-modal" type="file" onChange={handleFileChange} className="hidden" />
                            <Button variant="outline" onClick={() => document.getElementById('file-upload-modal')?.click()} className="w-full justify-start gap-2">
                                <Upload className="h-4 w-4" /> {fileName || 'Select a file from your device'}
                            </Button>
                            <p className="text-xs text-muted-foreground">Max file size: 10MB.</p>
                        </TabsContent>
                        <TabsContent value="Video Lecture" className="space-y-4">
                            <Label htmlFor="video-link">Video Link</Label>
                            <Input id="video-link" placeholder="https://youtube.com/watch?v=..." value={resource.link || ''} onChange={e => handleInputChange('link', e.target.value)} />
                        </TabsContent>
                        <TabsContent value="Course Link" className="space-y-4">
                            <Label htmlFor="course-link">Link</Label>
                            <Input id="course-link" placeholder="https://example.com/course" value={resource.link || ''} onChange={e => handleInputChange('link', e.target.value)} />
                        </TabsContent>
                        <TabsContent value="Blog" className="space-y-4">
                            <Label htmlFor="blog-content">Content</Label>
                            <Textarea id="blog-content" placeholder="Write your blog post here... (Markdown supported)" rows={10} value={resource.content || ''} onChange={e => handleInputChange('content', e.target.value)} />
                        </TabsContent>

                        <div className="space-y-2 pt-4">
                            <Label htmlFor="difficulty">Difficulty</Label>
                            <Select value={resource.difficulty} onValueChange={(value) => handleInputChange('difficulty', value as Resource['difficulty'])}>
                                <SelectTrigger><SelectValue/></SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="Beginner">Beginner</SelectItem>
                                    <SelectItem value="Intermediate">Intermediate</SelectItem>
                                    <SelectItem value="Advanced">Advanced</SelectItem>
                                    <SelectItem value="All">All Levels</SelectItem>
                                </SelectContent>
                            </Select>
                        </div>
                    </Tabs>
                </ScrollArea>
                <DialogFooter className="pt-4 border-t">
                    <Button variant="outline" onClick={() => onOpenChange(false)}>Cancel</Button>
                    <Button onClick={handleSubmit}>Contribute</Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
}
