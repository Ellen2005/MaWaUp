import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { AreaChart } from "lucide-react";

export default function AnalyticsPage() {
  return (
    <div className="flex flex-col items-center justify-center min-h-[calc(100vh-10rem)] text-center p-4">
        <Card className="w-full max-w-lg animate-fade-in-up">
            <CardHeader>
                <div className="mx-auto bg-primary/10 p-4 rounded-full w-fit">
                    <AreaChart className="h-10 w-10 text-primary" />
                </div>
                <CardTitle className="text-3xl font-bold mt-4">Personal Progress Analytics</CardTitle>
            </CardHeader>
            <CardContent>
                <p className="text-muted-foreground text-lg">This feature is coming soon!</p>
                <p className="mt-2">Soon, you'll be able to track your study habits, see quiz results, and get AI-powered recommendations to fill your knowledge gaps.</p>
            </CardContent>
        </Card>
    </div>
  );
}
