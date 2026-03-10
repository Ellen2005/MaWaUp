import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { BrainCircuit } from "lucide-react";

export default function QuizzesPage() {
  return (
    <div className="flex flex-col items-center justify-center min-h-[calc(100vh-10rem)] text-center p-4">
        <Card className="w-full max-w-lg animate-fade-in-up">
            <CardHeader>
                <div className="mx-auto bg-primary/10 p-4 rounded-full w-fit">
                    <BrainCircuit className="h-10 w-10 text-primary" />
                </div>
                <CardTitle className="text-3xl font-bold mt-4">Dynamic Quiz Engine</CardTitle>
            </CardHeader>
            <CardContent>
                <p className="text-muted-foreground text-lg">The Quiz Engine is powering up!</p>
                <p className="mt-2">Prepare to generate customized quizzes and practice questions with our adaptive learning system that adjusts to your performance.</p>
            </CardContent>
        </Card>
    </div>
  );
}
