import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { UsersRound, ScreenShare, MessageSquare, ListTodo } from "lucide-react";

export default function StudyRoomsPage() {
  return (
    <div className="flex flex-col items-center justify-center min-h-[calc(100vh-10rem)] text-center p-4">
        <Card className="w-full max-w-lg animate-fade-in-up">
            <CardHeader>
                <div className="mx-auto bg-primary/10 p-4 rounded-full w-fit">
                    <UsersRound className="h-10 w-10 text-primary" />
                </div>
                <CardTitle className="text-3xl font-bold mt-4">Collaborative Study Rooms</CardTitle>
            </CardHeader>
            <CardContent>
                <p className="text-muted-foreground text-lg">The doors are currently closed!</p>
                <p className="mt-2">This feature is under construction. Get ready for an immersive collaborative experience.</p>
                <div className="flex justify-center gap-6 text-muted-foreground mt-8">
                    <div className="flex flex-col items-center gap-2">
                        <ScreenShare className="h-8 w-8" />
                        <span>Screen Sharing</span>
                    </div>
                    <div className="flex flex-col items-center gap-2">
                        <MessageSquare className="h-8 w-8" />
                        <span>Live Chat</span>
                    </div>
                    <div className="flex flex-col items-center gap-2">
                        <ListTodo className="h-8 w-8" />
                        <span>Shared Tasks</span>
                    </div>
                </div>
            </CardContent>
        </Card>
    </div>
  );
}
