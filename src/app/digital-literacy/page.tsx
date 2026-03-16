'use client';
import { Card, CardHeader, CardTitle, CardContent, CardDescription } from "@/components/ui/card";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { BookOpen, Search, ShieldCheck, Cpu, Briefcase, Sparkles, UserCheck } from "lucide-react";
import Link from "next/link";
import { Button } from "@/components/ui/button";

const literacyModules = [
    {
        title: "Digital Basics",
        icon: <Cpu className="h-5 w-5" />,
        content: "Understanding computers, operating systems, file management, and how the internet works. Learn to effectively use tools like Google Docs and Microsoft Word.",
        faqs: [
            { q: "What is an Operating System?", a: "An Operating System (OS) is the most important software that runs on a computer. It manages the computer's memory and processes, as well as all of its software and hardware (e.g., Windows, macOS, Android)." },
            { q: "How do I manage files and folders?", a: "Think of folders as digital filing cabinets. Create folders for different subjects or projects. Give files clear, descriptive names (e.g., 'Biology_Lab_Report_March_2024.docx') to find them easily later." }
        ]
    },
    {
        title: "Smart Internet Research",
        icon: <Search className="h-5 w-5" />,
        content: "Learn how to search effectively, find reliable academic sources, and avoid misinformation. Master the art of using search engines and academic databases for your research.",
        faqs: [
            { q: "How do I find reliable sources?", a: "Use the CRAAP test: Currency (Is it recent?), Relevance (Does it match your topic?), Authority (Who wrote it?), Accuracy (Is it supported by evidence?), and Purpose (Why was it written?). Prioritize sources from academic databases like Google Scholar, JSTOR, or your university library." },
            { q: "Which websites are good for academic research?", a: "Start with Google Scholar, JSTOR, PubMed (for science), and IEEE Xplore (for tech). Your university's online library portal is your best resource as it provides free access to many paid databases." },
            { q: "How can I spot 'fake news'?", a: "Be critical. Check the source, look for an author, verify the date, and watch out for unprofessional design or grammar. If it sounds too sensational, it probably is. Cross-reference with other trusted news sources." }
        ]
    },
    {
        title: "Digital Productivity for Students",
        icon: <Sparkles className="h-5 w-5" />,
        content: "Use technology to study more efficiently. This module covers digital note-taking, time management, organizing materials, and using the MaWaUp Academic Planner effectively.",
        faqs: [
            { q: "What's the best way to take digital notes?", a: "Tools like Notion, OneNote, or even Google Docs are great. Use headings, bullet points, and tables to structure your notes. Linking between notes can help you connect ideas. The key is to be consistent." },
            { q: "How can I manage my time better?", a: "Use a digital calendar like Google Calendar. Block out time for classes, study sessions, and breaks. Use the MaWaUp Academic Planner to track all your deadlines in one place and let the AI help you schedule your time." }
        ]
    },
    {
        title: "Cybersecurity Awareness",
        icon: <ShieldCheck className="h-5 w-5" />,
        content: "Stay safe online. This module teaches you to recognize scams and phishing, create strong passwords, protect your personal data, and browse the web safely.",
        faqs: [
            { q: "How do I create a strong password?", a: "A strong password should be long (at least 12 characters), and include a mix of uppercase letters, lowercase letters, numbers, and symbols. A good technique is to use a passphrase, like 'Correct-Horse-Battery-Staple!', which is easy to remember but hard to guess." },
            { q: "What is phishing?", a: "Phishing is when a scammer tries to trick you into giving them your personal information (like passwords or credit card numbers) by pretending to be someone you trust, like your bank or a tech company, in an email or message." }
        ]
    },
    {
        title: "Responsible Technology Use",
        icon: <UserCheck className="h-5 w-5" />,
        content: "Learn about digital well-being, managing screen time, avoiding plagiarism, and communicating respectfully online. Develop healthy and ethical technology habits.",
        faqs: [
            { q: "What is digital well-being?", a: "It's about having a healthy relationship with technology. This includes managing your screen time, taking regular breaks (use the Focus Zone!), and making sure your online activities don't negatively impact your mental or physical health." },
            { q: "How can I avoid plagiarism?", a: "Always cite your sources! When you use someone else's words or ideas, you must give them credit. Use quotation marks for direct quotes and include a bibliography or reference list. Tools like Grammarly have plagiarism checkers." }
        ]
    },
    {
        title: "AI Literacy",
        icon: <Cpu className="h-5 w-5" />,
        content: "Understand what Artificial Intelligence is, how it works, and how to use it responsibly in your studies. Learn the limitations and risks of AI tools like ChatGPT.",
        faqs: [
            { q: "How should I use AI like ChatGPT for my assignments?", a: "Use it as a learning assistant, not a writer. It's great for brainstorming ideas, explaining concepts, or improving your grammar. Never copy and paste its output directly into your assignment—that's plagiarism. Always verify the information it gives you, as it can make mistakes." },
            { q: "What are the risks of using AI?", a: "The main risks are plagiarism, receiving incorrect or biased information, and becoming over-reliant on the tool instead of developing your own critical thinking skills. Use it wisely as one of many tools in your learning toolbox." }
        ]
    },
    {
        title: "Career Digital Skills",
        icon: <Briefcase className="h-5 w-5" />,
        content: "Prepare for the modern workplace by learning to write professional emails, create a standout CV, build a digital portfolio, and collaborate using remote work tools.",
        faqs: [
            { q: "What's the key to a professional email?", a: "A clear subject line, a polite greeting (e.g., 'Dear Dr. Smith,'), a concise message, and a professional closing (e.g., 'Sincerely,' or 'Best regards,'). Always proofread before sending." },
            { q: "Why do I need a digital portfolio?", a: "A digital portfolio (on a personal website or a platform like LinkedIn) showcases your skills and projects to potential employers in a way a traditional CV cannot. It's your professional story in a dynamic format." }
        ]
    }
];

export default function DigitalLiteracyPage() {
    return (
        <div className="container mx-auto p-4 max-w-4xl">
            <div className="text-left mb-8">
                <h1 className="text-4xl font-bold tracking-tight flex items-center gap-3"><BookOpen className="h-10 w-10"/> Digital Literacy Hub</h1>
                <p className="text-lg text-muted-foreground mt-2">
                    Learn how to use technology effectively, safely, and intelligently for academic success and beyond.
                </p>
            </div>

            <Card>
                <CardHeader>
                    <CardTitle>Learning Modules</CardTitle>
                    <CardDescription>Select a module to start learning.</CardDescription>
                </CardHeader>
                <CardContent>
                    <Accordion type="single" collapsible className="w-full">
                        {literacyModules.map((module, index) => (
                            <AccordionItem key={index} value={`item-${index}`}>
                                <AccordionTrigger>
                                    <div className="flex items-center gap-3">
                                        {module.icon}
                                        <span className="font-semibold">{module.title}</span>
                                    </div>
                                </AccordionTrigger>
                                <AccordionContent className="pl-10 space-y-4">
                                    <p className="text-muted-foreground">{module.content}</p>
                                    <h4 className="font-semibold mt-4">Key Questions:</h4>
                                    <Accordion type="single" collapsible className="w-full">
                                        {module.faqs.map((faq, faqIndex) => (
                                             <AccordionItem key={faqIndex} value={`faq-${faqIndex}`}>
                                                <AccordionTrigger className="text-sm">{faq.q}</AccordionTrigger>
                                                <AccordionContent>
                                                    {faq.a.split('\n').map((line, i) => <p key={i} className="mb-2">{line}</p>)}
                                                </AccordionContent>
                                             </AccordionItem>
                                        ))}
                                    </Accordion>
                                </AccordionContent>
                            </AccordionItem>
                        ))}
                    </Accordion>
                </CardContent>
            </Card>
             <div className="text-center mt-8">
                <p className="text-muted-foreground">Ready to test your knowledge?</p>
                <Button asChild variant="link" className="text-lg">
                    <Link href="/quizzes">Go to the Quiz Engine</Link>
                </Button>
            </div>
        </div>
    );
}
