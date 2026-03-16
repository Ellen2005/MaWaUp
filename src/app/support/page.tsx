'use client';
import { Card, CardHeader, CardTitle, CardContent, CardDescription } from "@/components/ui/card";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { LifeBuoy, Mail, Cloud, Users, Server } from "lucide-react";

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
        answer: "This error occurs if the email address you entered does not belong to a registered user. Please double-check the spelling and ensure the person has a MaWaUp account. Upon signup, the app creates a special lookup record to make users discoverable by email."
    },
    {
        question: "How do file uploads in the Knowledge Vault & Resource Library work?",
        answer: "When you upload a file in the Knowledge Vault or contribute a Document to the library, the entire file is encoded and stored directly in the Firestore database. This allows you to download your files from any device. However, be aware that storing large files in Firestore can become expensive in a real-world, scaled application. For production use, it's recommended to integrate a dedicated file storage service like Firebase Cloud Storage."
    },
    {
        question: "How do I join a Study Room?",
        answer: "You can join any 'Public' room from the 'Discover Public Rooms' section on the Study Rooms page. To join a 'Private' room, you must receive an invitation from the room's administrator. Invitations appear in your 'Inbox', which you can access from the sidebar."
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
    },
    {
        question: "What is Digital Literacy and why is it important?",
        answer: "Digital literacy is the ability to find, evaluate, create, and communicate information using digital technologies. It's more than just knowing how to use a computer; it involves critical thinking, online safety, and understanding how the digital world works. In academics, it's crucial for conducting effective research, collaborating with peers, and presenting your findings in a modern format. It is also a key skill for almost every career today."
    },
    {
        question: "How can I find reliable sources for my research? (The CRAAP Test)",
        answer: "When evaluating online sources, use the CRAAP test to determine credibility:\n\n- **Currency:** When was the information published or updated? Is it recent enough for your topic?\n- **Relevance:** Does the information relate to your topic and answer your question? Who is the intended audience?\n- **Authority:** Who is the author or publisher? What are their credentials? Are they an expert in the field?\n- **Accuracy:** Where does the information come from? Is it supported by evidence? Can you verify it from other sources? Are there spelling or grammatical errors?\n- **Purpose:** Why was the information created? Is it to inform, teach, sell, entertain, or persuade? Is it fact, opinion, or propaganda? Are there any biases?"
    },
    {
        question: "Which websites are good for academic research?",
        answer: "While general search engines are a starting point, academic databases are more reliable. Here are some highly recommended sources:\n\n- **Google Scholar:** A search engine specifically for scholarly literature.\n- **JSTOR:** A digital library containing academic journals, books, and primary sources.\n- **PubMed:** A database for biomedical and life sciences literature.\n- **IEEE Xplore:** A resource for engineering, computer science, and technology research.\n- **ScienceDirect:** A leading platform for peer-reviewed scientific and medical research.\n- **Project Gutenberg:** A library of over 60,000 free eBooks whose copyrights have expired.\n- **Your University Library's Online Portal:** This is often the best resource, providing free access to many paid academic databases."
    },
    {
        question: "How can I spot misinformation or fake news?",
        answer: "Be a critical consumer of information. Here are a few tips:\n\n1. **Consider the Source:** Click away from the story to investigate the site, its mission, and its contact info.\n2. **Check the Author:** Do a quick search on the author. Are they credible? Are they real?\n3. **Look for Supporting Sources:** Click on links and check if the information presented actually supports the story.\n4. **Check the Date:** Old news stories can be reposted and made to seem current.\n5. **Watch for Unprofessional Design:** Many fake news sites have poor design, spelling mistakes, or use all caps.\n6. **Ask the Experts:** Consult a librarian or your instructor if you're unsure about a source's credibility."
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
                           <p><strong className="text-primary">File Storage:</strong> This demo app stores file data directly in Firestore. For production, switch to Firebase Cloud Storage to reduce costs and improve performance.</p>
                           <p><strong className="text-primary">Real-time Collaboration:</strong> For live whiteboards, notes, and video, integrate a service like WebRTC and a backend signaling server.</p>
                        </CardContent>
                    </Card>
                </div>
            </div>
        </div>
    );
}
