'use client';
import { Card, CardHeader, CardTitle, CardContent, CardDescription } from "@/components/ui/card";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { LifeBuoy, Mail, File, Cloud } from "lucide-react";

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
        question: "How do file uploads in the Knowledge Vault & Resource Library work?",
        answer: "Currently, the application only stores file metadata (like name and size) in the database. For a fully deployed application where users can upload and download files, you would need to set up a service like Firebase Cloud Storage and connect it to the app. This is a manual setup process."
    },
    {
        question: "How do I join a Study Room?",
        answer: "You can join any public room from the 'Discover Public Rooms' section on the Study Rooms page. To join a private room, you must receive an invitation from the room's administrator via an in-app message."
    },
    {
        question: "How does the Focus Zone timer work?",
        answer: "The Focus Zone uses the Pomodoro Technique. When a timer (e.g., a 25-minute work session) ends, an alarm will sound. The app must be open in your browser for the alarm to play. After a work session, it will automatically switch to a short break."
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
                </div>
            </div>
        </div>
    );
}
