import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Settings } from "lucide-react";

export default function SettingsPage() {
  return (
    <div className="flex flex-col items-center justify-center min-h-[calc(100vh-10rem)] text-center p-4">
        <Card className="w-full max-w-lg animate-fade-in-up">
            <CardHeader>
                <div className="mx-auto bg-primary/10 p-4 rounded-full w-fit">
                    <Settings className="h-10 w-10 text-primary" />
                </div>
                <CardTitle className="text-3xl font-bold mt-4">Settings</CardTitle>
            </CardHeader>
            <CardContent>
                <p className="text-muted-foreground text-lg">We're still tightening the bolts!</p>
                <p className="mt-2">Soon you'll be able to customize your profile, notifications, and other application settings right here.</p>
            </CardContent>
        </Card>
    </div>
  );
}
