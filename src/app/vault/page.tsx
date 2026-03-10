import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Archive } from "lucide-react";

export default function VaultPage() {
  return (
    <div className="flex flex-col items-center justify-center min-h-[calc(100vh-10rem)] text-center p-4">
        <Card className="w-full max-w-lg animate-fade-in-up">
            <CardHeader>
                <div className="mx-auto bg-primary/10 p-4 rounded-full w-fit">
                    <Archive className="h-10 w-10 text-primary" />
                </div>
                <CardTitle className="text-3xl font-bold mt-4">Knowledge Vault</CardTitle>
            </CardHeader>
            <CardContent>
                <p className="text-muted-foreground text-lg">The vault is being secured!</p>
                <p className="mt-2">Soon you'll be able to securely store and manage your personal notes, lecture materials, and educational documents for easy access.</p>
            </CardContent>
        </Card>
    </div>
  );
}
