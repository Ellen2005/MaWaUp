import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { CalendarDays } from "lucide-react";

export default function PlannerPage() {
  return (
    <div className="flex flex-col items-center justify-center min-h-[calc(100vh-10rem)] text-center p-4">
        <Card className="w-full max-w-lg animate-fade-in-up">
            <CardHeader>
                <div className="mx-auto bg-primary/10 p-4 rounded-full w-fit">
                    <CalendarDays className="h-10 w-10 text-primary" />
                </div>
                <CardTitle className="text-3xl font-bold mt-4">Academic Planner</CardTitle>
            </CardHeader>
            <CardContent>
                <p className="text-muted-foreground text-lg">This feature is coming soon!</p>
                <p className="mt-2">Stay tuned to organize your academic tasks, assignment deadlines, and study sessions with our intuitive scheduling tools.</p>
            </CardContent>
        </Card>
    </div>
  );
}
