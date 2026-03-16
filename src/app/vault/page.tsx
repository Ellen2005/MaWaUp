
'use client';

import { useState, useRef, ChangeEvent, useMemo } from 'react';
import { Card, CardHeader, CardTitle, CardContent, CardDescription, CardFooter } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Archive, Upload, MoreVertical, FileText, Trash2, Loader2, Download, Sparkles } from "lucide-react";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import { useToast } from '@/hooks/use-toast';
import { useUser, useFirestore, useCollection } from '@/firebase';
import { collection, addDoc, deleteDoc, doc, Timestamp, query, orderBy, serverTimestamp } from 'firebase/firestore';
import Link from 'next/link';
import { mawaAssistantSummarizeExplain, MawaAssistantSummarizeExplainOutput } from '@/ai/flows/mawa-assistant-summarize-explain';

type FirestoreVaultFile = {
    id: string;
    name: string;
    type: string;
    size: number;
    createdAt: Timestamp;
    fileDataUrl: string;
};

type DisplayFile = Omit<FirestoreVaultFile, 'size' | 'createdAt'> & {
    size: string;
    createdAt: string;
}

export default function VaultPage() {
    const { user, isLoading: userLoading } = useUser();
    const firestore = useFirestore();
    const [searchTerm, setSearchTerm] = useState('');
    const fileInputRef = useRef<HTMLInputElement>(null);
    const { toast } = useToast();
    const [isUploading, setIsUploading] = useState(false);
    
    const [analyzingFile, setAnalyzingFile] = useState<DisplayFile | null>(null);
    const [analysisResult, setAnalysisResult] = useState<MawaAssistantSummarizeExplainOutput | null>(null);
    const [isAnalyzing, setIsAnalyzing] = useState(false);

    const vaultQuery = useMemo(() => {
        if (!user || !firestore) return null;
        return query(collection(firestore, 'users', user.uid, 'vaultFiles'), orderBy('createdAt', 'desc'));
    }, [user, firestore]);

    const { data: firestoreFiles, isLoading: filesLoading } = useCollection<FirestoreVaultFile>(vaultQuery);
    
    const files: DisplayFile[] = useMemo(() => {
        if (!firestoreFiles) return [];
        return firestoreFiles.map(file => ({
            ...file,
            size: `${(file.size / 1024 / 1024).toFixed(2)} MB`,
            createdAt: file.createdAt ? file.createdAt.toDate().toLocaleDateString() : "Just now",
        }))
    }, [firestoreFiles]);


    const handleFileChange = async (e: ChangeEvent<HTMLInputElement>) => {
        if (!user || !firestore) {
            toast({ variant: 'destructive', title: 'You must be logged in to upload files.' });
            return;
        }
        const uploadedFiles = e.target.files;
        if (!uploadedFiles) return;

        setIsUploading(true);

        const uploadPromises = Array.from(uploadedFiles).map(file => {
            if (file.size > 10 * 1024 * 1024) { // 10MB limit
                toast({
                    variant: "destructive",
                    title: "File too large",
                    description: `${file.name} is larger than 10MB.`,
                });
                return Promise.reject(new Error('File too large'));
            }
            return new Promise((resolve, reject) => {
                const reader = new FileReader();
                reader.onload = async (loadEvent) => {
                    const fileDataUrl = loadEvent.target?.result as string;
                    const newFile = {
                        name: file.name,
                        type: file.type || 'Unknown',
                        size: file.size,
                        createdAt: serverTimestamp(),
                        fileDataUrl: fileDataUrl
                    };
                    try {
                        await addDoc(collection(firestore, 'users', user.uid, 'vaultFiles'), newFile);
                        resolve(true);
                    } catch (error) {
                        reject(error);
                    }
                };
                reader.onerror = error => reject(error);
                reader.readAsDataURL(file);
            });
        });

        try {
            await Promise.all(uploadPromises);
            toast({
                title: 'Upload successful',
                description: `${uploadedFiles.length} file(s) added to your vault.`,
            });
        } catch (error: any) {
            if (error.message !== 'File too large') {
                toast({ variant: 'destructive', title: 'Upload failed', description: error.message });
            }
        } finally {
            setIsUploading(false);
            if(fileInputRef.current) {
                fileInputRef.current.value = '';
            }
        }
    };

    const triggerFileUpload = () => {
        fileInputRef.current?.click();
    };
    
    const deleteFile = async (id: string) => {
        if (!user || !firestore) return;
        try {
            await deleteDoc(doc(firestore, 'users', user.uid, 'vaultFiles', id));
            toast({
                title: 'File deleted',
            });
        } catch (error: any) {
            toast({ variant: 'destructive', title: 'Error deleting file', description: error.message });
        }
    };

    const handleDownload = (file: DisplayFile) => {
        if (!file.fileDataUrl) {
            toast({ variant: 'destructive', title: 'Download not available' });
            return;
        }
        const link = document.createElement('a');
        link.href = file.fileDataUrl;
        link.download = file.name;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
    };

    const handleAnalyze = async (file: DisplayFile) => {
        setAnalyzingFile(file);
        setIsAnalyzing(true);
        setAnalysisResult(null);
        try {
            const output = await mawaAssistantSummarizeExplain({ lectureContent: '', mediaContent: file.fileDataUrl });
            setAnalysisResult(output);
        } catch (error) {
            toast({ variant: 'destructive', title: 'Analysis failed', description: 'Could not get analysis from AI.' });
            setAnalyzingFile(null); // Close dialog on error
        }
        setIsAnalyzing(false);
    };

    const filteredFiles = files.filter(file => 
        file.name.toLowerCase().includes(searchTerm.toLowerCase())
    );

    const isLoading = userLoading || filesLoading;

    if (isLoading) {
        return (
          <div className="flex h-[calc(100vh-10rem)] w-full items-center justify-center">
              <Loader2 className="h-8 w-8 animate-spin" />
          </div>
        );
    }
    
    if (!user) {
        return (
            <div className="container mx-auto p-4 flex flex-col items-center">
                <div className="text-center mb-8">
                    <Archive className="h-16 w-16 text-primary mx-auto mb-4" />
                    <h1 className="text-4xl font-bold tracking-tight">Knowledge Vault</h1>
                    <p className="text-lg text-muted-foreground mt-2 max-w-2xl mx-auto">
                        Securely store, manage, and access your notes and documents.
                    </p>
                </div>
                <Card className="max-w-lg mx-auto">
                    <CardHeader>
                        <CardTitle>Log in to access your Vault</CardTitle>
                        <CardDescription>Your files are saved securely to your account.</CardDescription>
                    </CardHeader>
                    <CardContent>
                        <Button asChild className="w-full">
                            <Link href="/login">Log In or Sign Up</Link>
                        </Button>
                    </CardContent>
                </Card>
            </div>
        )
    }

    return (
        <div className="container mx-auto p-4">
            <div className="text-center mb-8">
                <Archive className="h-16 w-16 text-primary mx-auto mb-4" />
                <h1 className="text-4xl font-bold tracking-tight">Knowledge Vault</h1>
                <p className="text-lg text-muted-foreground mt-2 max-w-2xl mx-auto">
                    Securely store, manage, and access your notes and documents.
                </p>
            </div>
            
            <Card>
                <CardHeader>
                    <div className="flex flex-col md:flex-row items-center justify-between gap-4">
                        <CardTitle>Your Documents</CardTitle>
                        <div className="flex gap-2 w-full md:w-auto">
                            <Input 
                                placeholder="Search files..."
                                value={searchTerm}
                                onChange={e => setSearchTerm(e.target.value)}
                                className="max-w-xs"
                            />
                            <Button onClick={triggerFileUpload} disabled={isUploading}>
                                {isUploading ? <Loader2 className="h-4 w-4 mr-2 animate-spin" /> : <Upload className="h-4 w-4 mr-2" />}
                                Upload Files
                            </Button>
                            <input type="file" ref={fileInputRef} onChange={handleFileChange} className="hidden" multiple />
                        </div>
                    </div>
                </CardHeader>
                <CardContent>
                    {files.length === 0 && !filesLoading ? (
                        <div className="text-center py-16 border-2 border-dashed rounded-lg">
                            <p className="text-muted-foreground">Your vault is empty.</p>
                            <Button variant="link" onClick={triggerFileUpload}>Upload your first document</Button>
                        </div>
                    ) : (
                        <Table>
                            <TableHeader>
                                <TableRow>
                                    <TableHead className="w-[50px]"></TableHead>
                                    <TableHead>Name</TableHead>
                                    <TableHead>Type</TableHead>
                                    <TableHead>Size</TableHead>
                                    <TableHead>Date Added</TableHead>
                                    <TableHead className="w-[50px] text-right"></TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {filesLoading ? (
                                    <TableRow><TableCell colSpan={6} className="text-center"><Loader2 className="mx-auto h-8 w-8 animate-spin" /></TableCell></TableRow>
                                ) : filteredFiles.map(file => (
                                    <TableRow key={file.id}>
                                        <TableCell><FileText className="text-muted-foreground" /></TableCell>
                                        <TableCell className="font-medium">{file.name}</TableCell>
                                        <TableCell>{file.type}</TableCell>
                                        <TableCell>{file.size}</TableCell>
                                        <TableCell>{file.createdAt}</TableCell>
                                        <TableCell>
                                            <DropdownMenu>
                                                <DropdownMenuTrigger asChild>
                                                    <Button variant="ghost" size="icon" className="h-8 w-8">
                                                        <MoreVertical className="h-4 w-4" />
                                                    </Button>
                                                </DropdownMenuTrigger>
                                                <DropdownMenuContent align="end">
                                                    <DropdownMenuItem onClick={() => handleAnalyze(file)}>
                                                        <Sparkles className="mr-2 h-4 w-4" />
                                                        Analyze with AI
                                                    </DropdownMenuItem>
                                                    <DropdownMenuItem onClick={() => handleDownload(file)}>
                                                        <Download className="mr-2 h-4 w-4" />
                                                        Download
                                                    </DropdownMenuItem>
                                                    <DropdownMenuItem className="text-red-500" onClick={() => deleteFile(file.id)}>
                                                        <Trash2 className="mr-2 h-4 w-4" />
                                                        Delete
                                                    </DropdownMenuItem>
                                                </DropdownMenuContent>
                                            </DropdownMenu>
                                        </TableCell>
                                    </TableRow>
                                ))}
                            </TableBody>
                        </Table>
                    )}
                </CardContent>
                 <CardFooter>
                    <p className="text-xs text-muted-foreground">
                        Max file size: 10MB. Note: This demo stores file data directly in Firestore, which is not recommended for large files in production environments.
                    </p>
                </CardFooter>
            </Card>

            <Dialog open={!!analyzingFile} onOpenChange={(open) => !open && setAnalyzingFile(null)}>
                <DialogContent className="sm:max-w-3xl h-[80vh] flex flex-col">
                    <DialogHeader>
                        <DialogTitle>AI Analysis of: {analyzingFile?.name}</DialogTitle>
                        <DialogDescription>
                            Here's a summary and explanation of key topics from your document.
                        </DialogDescription>
                    </DialogHeader>
                    <ScrollArea className="flex-1 my-4 pr-6 -mr-6">
                        {isAnalyzing && (
                            <div className="flex items-center justify-center h-full">
                                <Loader2 className="h-10 w-10 animate-spin text-primary" />
                            </div>
                        )}
                        {analysisResult && (
                            <div className="space-y-6">
                                <Card>
                                    <CardHeader><CardTitle>Summary</CardTitle></CardHeader>
                                    <CardContent><p className="text-sm text-muted-foreground whitespace-pre-wrap">{analysisResult.summary}</p></CardContent>
                                </Card>
                                <Card>
                                    <CardHeader><CardTitle>Explanation of Difficult Topics</CardTitle></CardHeader>
                                    <CardContent><p className="text-sm text-muted-foreground whitespace-pre-wrap">{analysisResult.explanationOfDifficultTopics}</p></CardContent>
                                </Card>
                            </div>
                        )}
                    </ScrollArea>
                </DialogContent>
            </Dialog>

        </div>
    );
}
