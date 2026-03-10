'use client';

import { useState, useRef, ChangeEvent } from 'react';
import { Card, CardHeader, CardTitle, CardContent, CardDescription, CardFooter } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Archive, Upload, MoreVertical, FileText, Trash2, Download } from "lucide-react";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import { useToast } from '@/hooks/use-toast';

type VaultFile = {
    id: string;
    name: string;
    type: string;
    size: string;
    lastModified: string;
    file: File;
};

export default function VaultPage() {
    const [files, setFiles] = useState<VaultFile[]>([]);
    const [searchTerm, setSearchTerm] = useState('');
    const fileInputRef = useRef<HTMLInputElement>(null);
    const { toast } = useToast();

    const handleFileChange = (e: ChangeEvent<HTMLInputElement>) => {
        const uploadedFiles = e.target.files;
        if (!uploadedFiles) return;

        const newFiles: VaultFile[] = Array.from(uploadedFiles).map(file => ({
            id: `${file.name}-${file.lastModified}`,
            name: file.name,
            type: file.type || 'Unknown',
            size: `${(file.size / 1024 / 1024).toFixed(2)} MB`,
            lastModified: new Date(file.lastModified).toLocaleDateString(),
            file: file,
        }));

        setFiles(prev => [...prev, ...newFiles]);
        toast({
            title: 'Upload successful',
            description: `${newFiles.length} file(s) added to your vault.`,
        });
    };

    const triggerFileUpload = () => {
        fileInputRef.current?.click();
    };
    
    const deleteFile = (id: string) => {
        setFiles(files.filter(f => f.id !== id));
        toast({
            variant: 'destructive',
            title: 'File deleted',
        });
    };
    
    const downloadFile = (file: File) => {
        const url = URL.createObjectURL(file);
        const a = document.createElement('a');
        a.href = url;
        a.download = file.name;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
    };

    const filteredFiles = files.filter(file => 
        file.name.toLowerCase().includes(searchTerm.toLowerCase())
    );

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
                            <Button onClick={triggerFileUpload}>
                                <Upload className="h-4 w-4 mr-2" />
                                Upload Files
                            </Button>
                            <input type="file" ref={fileInputRef} onChange={handleFileChange} className="hidden" multiple />
                        </div>
                    </div>
                </CardHeader>
                <CardContent>
                    {files.length === 0 ? (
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
                                    <TableHead>Last Modified</TableHead>
                                    <TableHead className="w-[50px] text-right"></TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {filteredFiles.map(file => (
                                    <TableRow key={file.id}>
                                        <TableCell><FileText className="text-muted-foreground" /></TableCell>
                                        <TableCell className="font-medium">{file.name}</TableCell>
                                        <TableCell>{file.type}</TableCell>
                                        <TableCell>{file.size}</TableCell>
                                        <TableCell>{file.lastModified}</TableCell>
                                        <TableCell>
                                            <DropdownMenu>
                                                <DropdownMenuTrigger asChild>
                                                    <Button variant="ghost" size="icon" className="h-8 w-8">
                                                        <MoreVertical className="h-4 w-4" />
                                                    </Button>
                                                </DropdownMenuTrigger>
                                                <DropdownMenuContent align="end">
                                                    <DropdownMenuItem onClick={() => downloadFile(file.file)}>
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
                {files.length > 0 && <CardFooter><p className="text-xs text-muted-foreground">Disclaimer: Files are stored in your browser and will be lost on refresh. Backend storage coming soon!</p></CardFooter>}
            </Card>
        </div>
    );
}