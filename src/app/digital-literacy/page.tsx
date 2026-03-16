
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
        content: "Understanding the fundamental concepts of computers, operating systems, file management, and how the internet works. This module is your first step to becoming confident with technology.",
        faqs: [
            { q: "What is hardware vs. software?", a: "Hardware refers to the physical parts of a computer you can touch (like the monitor, keyboard, and mouse). Software is a set of instructions or programs that tells the hardware what to do (like your web browser, games, or this app)." },
            { q: "What is an Operating System (OS)?", a: "An Operating System is the most important software on a computer. It manages all other software and hardware, and it's what allows you to interact with your device. Examples include Windows, macOS, Android, and iOS." },
            { q: "How should I organize my files and folders?", a: "Think of folders like digital filing cabinets. Create folders for each course or project (e.g., 'Physics 101', 'History Paper'). Give files clear, descriptive names (e.g., 'Physics_Lab_Report_Electric_Fields.docx') to find them easily later. Avoid saving everything to your desktop!" }
        ]
    },
    {
        title: "Smart Internet Research",
        icon: <Search className="h-5 w-5" />,
        content: "The internet is the world's largest library, but not all books are true. This module teaches you to search effectively, find reliable academic sources, and critically evaluate information.",
        faqs: [
            { q: "How can I improve my Google search results?", a: "Use search operators to narrow down results:\n- Use quotes for exact phrases: `\"impact of social media on youth\"`\n- Use a minus sign to exclude words: `social media -instagram`\n- Search within a specific website: `digital literacy site:unicef.org`\n- Search for specific file types: `market analysis filetype:pdf`" },
            { q: "How do I find reliable academic sources? (The CRAAP Test)", a: "Use the CRAAP test to evaluate sources:\n\n- **Currency:** When was it published? Is it up-to-date for your topic?\n- **Relevance:** Does it directly relate to your question? Is it at the right academic level?\n- **Authority:** Who is the author or publisher? Are they an expert in the field? Check their credentials.\n- **Accuracy:** Is the information supported by evidence and citations? Can you verify it with other trusted sources?\n- **Purpose:** Why was this written? Is it to inform, persuade, or sell something? Be aware of potential bias." },
            { q: "Which websites are best for academic research?", a: "Start with dedicated academic search engines and databases:\n- **Google Scholar:** The best starting point for finding scholarly articles, theses, and books.\n- **JSTOR:** A massive digital library of academic journals, primary sources, and books.\n- **PubMed:** Essential for medical and life sciences research.\n- **IEEE Xplore:** A key resource for engineering and computer science.\n- **Your University's Online Library:** This is your most powerful tool. It provides free access to dozens of paid databases and journals." },
            { q: "How can I spot misinformation or 'fake news'?", a: "Be skeptical. Look for an author and check their credibility. Check the publication date. Are there sources cited? Watch out for unprofessional design, emotional language, and lots of grammar errors. If a headline seems designed to make you angry or shocked, it's a red flag. Always try to find the same information from a different, well-known source to confirm it." }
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
        content: "Stay safe in the digital world. This module teaches you to recognize online threats, protect your personal information, and develop secure habits.",
        faqs: [
            { q: "How do I create a strong password?", a: "A strong password is long and complex. Don't use personal information like birthdays.\n- **Use a passphrase:** A sequence of random words is easy to remember but hard to guess (e.g., 'Correct-Horse-Battery-Staple').\n- **Mix it up:** Include uppercase letters, lowercase letters, numbers, and symbols.\n- **Use a password manager:** Tools like Bitwarden or 1Password can generate and store unique, strong passwords for every site." },
            { q: "What is phishing and how do I spot it?", a: "Phishing is a scam where an attacker pretends to be a legitimate company (like your bank or Google) to trick you into giving them your password or financial information. \n\n**Red flags:**\n- Urgent or threatening language ('Your account will be suspended!').\n- Generic greetings ('Dear Customer').\n- Spelling and grammar mistakes.\n- Suspicious sender email addresses (hover over the 'From' name to see the real address).\n- Links that lead to a different URL than what's displayed." },
            { q: "Why is Two-Factor Authentication (2FA) important?", a: "2FA adds a second layer of security to your accounts. Even if a scammer steals your password, they can't log in without the second factor (like a code from your phone). You should enable 2FA on all important accounts, especially email and banking." },
            { q: "How can I protect my privacy online?", a: "Your data is valuable. Protect it by:\n- **Limiting what you share:** Be careful what you post on social media.\n- **Reviewing privacy settings:** Go through the privacy settings on Facebook, Google, and other services and set them to your comfort level.\n- **Using a VPN (Virtual Private Network):** A VPN encrypts your internet traffic, making it harder for others to snoop on your activity, especially on public Wi-Fi."}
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
        title: "AI Literacy: Partnering with AI",
        icon: <Cpu className="h-5 w-5" />,
        content: "Understand what Artificial Intelligence is and how to use it as a powerful and responsible partner in your studies. Learn to ask the right questions to get the best results.",
        faqs: [
            { q: "How should I use AI like ChatGPT for my assignments?", a: "Use it as a learning assistant, not a replacement for your own thinking.\n\n**Good uses:**\n- **Brainstorming:** 'Give me 10 ideas for a research paper on the Roman Empire.'\n- **Explaining concepts:** 'Explain quantum computing to me like I'm a high school student.'\n- **Improving your writing:** 'Review this paragraph for clarity and grammar.'\n- **Summarizing long texts:** Paste an article and ask for the key takeaways.\n\n**Bad uses (Plagiarism):**\n- 'Write an essay about the causes of World War 1.'\n- Copying and pasting AI-generated text directly into your work." },
            { q: "How do I write effective prompts for an AI?", a: "The quality of the AI's answer depends on the quality of your question. Follow the **C.R.A.F.T.** method:\n\n- **Context:** Provide background information. 'I am a university student writing a 5-page paper on...' \n- **Role:** Assign a role to the AI. 'Act as an expert historian specializing in the Tudor period...'\n- **Action:** Tell it exactly what to do. 'Summarize the following text in three bullet points...'\n- **Format:** Specify the output you want. 'Provide the answer in a table with two columns: \"Cause\" and \"Effect\".'\n- **Tone:** Define the style. 'Explain it in a simple, friendly tone.'"},
            { q: "What are the risks of using AI?", a: "Be aware of the limitations:\n- **Hallucinations:** AI models can confidently make up facts and sources that are completely wrong. ALWAYS verify critical information from a reliable source.\n- **Bias:** AI is trained on vast amounts of internet data, and it can inherit human biases present in that data.\n- **Over-reliance:** Don't let AI do your thinking for you. The goal is to use it to improve your own skills, not to replace them." }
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
