'use client';
import { Card, CardHeader, CardTitle, CardContent, CardDescription } from "@/components/ui/card";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { LifeBuoy, Mail, File, Cloud, Users, Server } from "lucide-react";

const faqItems = [
    {
        question: "What is MaWaUp?",
        answer: "MaWaUp is an all-in-one academic ecosystem designed to help students organize their studies, collaborate with peers, and leverage AI to learn more effectively. It stands for 'Master Your Way Up'."
    },
    {
        question: "How does the MAWA Assistant work?",
        answer: "The MAWA Assistant is an AI-powered tutor. You can use it to get explanations for complex topics, solve problems step-by-step, generate flashcards from your notes, and get summaries of lecture material."
    },
    {
        question: "How do I message another user?",
        answer: "Navigate to the Messages page from the sidebar. Click 'New Message', enter the registered email address of the user you wish to contact, and start the conversation. The user must have a MaWaUp account."
    },
    {
        question: "Why do I get a 'User not found' error when trying to start a conversation?",
        answer: "This error occurs if the email address you entered does not belong to a registered user. Please double-check the spelling and ensure the person has a MaWaUp account. The app uses a secure lookup method, so the email must match exactly."
    },
    {
        question: "How do file uploads in the Knowledge Vault & Resource Library work?",
        answer: "This is a great question. For security and simplicity, this application only saves file *metadata* (like the name and size) to the database, not the actual file content. This demonstrates the file management UI and database structure. To enable full uploads and downloads in a real-world application, a developer would need to manually set up and connect a cloud storage service like Firebase Cloud Storage. This involves writing additional backend code to handle the file data itself. The 'Download' buttons are currently disabled to reflect this."
    },
    {
        question: "How do I join a Study Room?",
        answer: "You can join any 'Public' room from the 'Discover Public Rooms' section on the Study Rooms page. To join a 'Private' room, you must receive an invitation from the room's administrator via an in-app message in your Messages inbox."
    },
     {
        question: "Are the Whiteboard and Notes in Study Rooms collaborative?",
        answer: "In this version of the app, the Whiteboard and Notes features are functional but not collaborative in real-time. They serve as personal scratchpads within the study room. Building real-time, multi-user collaboration for these features requires a complex backend setup (e.g., a WebSockets server) beyond the scope of this demonstration."
    },
    {
        question: "How does the Focus Zone timer work?",
        answer: "The Focus Zone uses the Pomodoro Technique. When a timer (e.g., a 25-minute work session) ends, a simple alarm will sound. The app must be open in your browser for the alarm to play. After a work session, it will automatically switch to a short break."
    },
     {
        question: "Is there a mobile app?",
        answer: "A dedicated mobile app is on our roadmap. For now, the web application is fully responsive and works great on mobile browsers."
    }
];

export default function SupportPage() {
    return (
        <div className="container mx-auto p-4 max-w-4xl">
            <div className="text-left mb-8">
                <h1 className="text-4xl font-bold tracking-tight flex items-center gap-3"><LifeBuoy className="h-10 w-10"/> Support & FAQ</h1>
                <p className="text-lg text-muted-foreground mt-2">
                    Find answers to common questions and learn how to make the most of MaWaUp.
                </p>
            </div>

            <div className="grid md:grid-cols-3 gap-8">
                <div className="md:col-span-2">
                    <Card>
                        <CardHeader>
                            <CardTitle>Frequently Asked Questions</CardTitle>
                        </CardHeader>
                        <CardContent>
                            <Accordion type="single" collapsible className="w-full">
                                {faqItems.map((item, index) => (
                                    <AccordionItem key={index} value={`item-${index}`}>
                                        <AccordionTrigger>{item.question}</AccordionTrigger>
                                        <AccordionContent>
                                            {item.answer}
                                        </AccordionContent>
                                    </AccordionItem>
                                ))}
                            </Accordion>
                        </CardContent>
                    </Card>
                </div>
                <div>
                     <Card>
                        <CardHeader>
                            <CardTitle>Contact Us</CardTitle>
                            <CardDescription>Need more help? Reach out to our support team.</CardDescription>
                        </CardHeader>
                        <CardContent className="space-y-4">
                            <div className="flex items-start gap-4">
                                <Mail className="h-6 w-6 text-primary mt-1"/>
                                <div>
                                    <h4 className="font-semibold">Email Support</h4>
                                    <p className="text-sm text-muted-foreground">Get in touch via email for any inquiries.</p>
                                    <a href="mailto:support@mawaup.com" className="text-sm text-primary font-medium">support@mawaup.com</a>
                                </div>
                            </div>
                        </CardContent>
                    </Card>
                     <Card className="mt-6">
                        <CardHeader>
                            <CardTitle className="flex items-center gap-2"><Server className="h-5 w-5" /> For Developers</CardTitle>
                            <CardDescription>Notes on manual setup for full functionality.</CardDescription>
                        </CardHeader>
                        <CardContent className="space-y-2 text-sm">
                           <p><strong className="text-primary">File Storage:</strong> To enable uploads/downloads, configure Firebase Cloud Storage and write the backend functions to handle file streams.</p>
                           <p><strong className="text-primary">Real-time Collaboration:</strong> For live whiteboards, notes, and video, integrate a service like WebRTC and a backend signaling server.</p>
                        </CardContent>
                    </Card>
                </div>
            </div>
        </div>
    );
}
