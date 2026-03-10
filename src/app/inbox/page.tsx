import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Mail } from "lucide-react";

export default function InboxPage() {
  return (
    <div className="flex flex-col items-center justify-center min-h-[calc(100vh-10rem)] text-center p-4">
        <Card className="w-full max-w-lg animate-fade-in-up">
            <CardHeader>
                <div className="mx-auto bg-primary/10 p-4 rounded-full w-fit">
                    <Mail className="h-10 w-10 text-primary" />
                </div>
                <CardTitle className="text-3xl font-bold mt-4">Inbox</CardTitle>
            </CardHeader>
            <CardContent>
                <p className="text-muted-foreground text-lg">Coming soon!</p>
                <p className="mt-2">A dedicated space for your notifications, messages from study partners, and updates from the community.</p>
            </CardContent>
        </Card>
    </div>
  );
}
