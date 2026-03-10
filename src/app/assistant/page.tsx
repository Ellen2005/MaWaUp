import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Sparkles } from "lucide-react";

export default function AssistantPage() {
  return (
    <div className="flex flex-col items-center justify-center min-h-[calc(100vh-10rem)] text-center p-4">
        <Card className="w-full max-w-lg animate-fade-in-up">
            <CardHeader>
                <div className="mx-auto bg-primary/10 p-4 rounded-full w-fit">
                    <Sparkles className="h-10 w-10 text-primary" />
                </div>
                <CardTitle className="text-3xl font-bold mt-4">MAWA Assistant</CardTitle>
            </CardHeader>
            <CardContent>
                <p className="text-muted-foreground text-lg">Your AI Tutor is warming up!</p>
                <p className="mt-2">Get ready for smart concept explanations, step-by-step problem-solving, and content summarization from your lecture materials.</p>
            </CardContent>
        </Card>
    </div>
  );
}
