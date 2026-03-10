"use client";

import { SidebarTrigger } from '@/components/ui/sidebar';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { LifeBuoy, LogOut, Settings, User } from 'lucide-react';
import { usePathname } from 'next/navigation';
import { PlaceHolderImages } from '@/lib/placeholder-images';
import Link from 'next/link';
import { useToast } from '@/hooks/use-toast';

const pageTitles: { [key: string]: string } = {
  '/': 'Dashboard',
  '/planner': 'Academic Planner',
  '/vault': 'Knowledge Vault',
  '/assistant': 'MAWA Assistant',
  '/quizzes': 'Quiz Engine',
  '/study-rooms': 'Study Rooms',
  '/library': 'Resource Library',
  '/analytics': 'Progress Analytics',
  '/settings': 'Settings',
};

const userAvatar = PlaceHolderImages.find(p => p.id === 'user-avatar');

export function Header() {
    const pathname = usePathname();
    const { toast } = useToast();
    const title = pageTitles[pathname] || 'MaWaUp';

    const handleLogout = () => {
      toast({
        title: "Logged Out",
        description: "You have been successfully logged out."
      })
    }
    
    const handleSupport = () => {
       toast({
        title: "Support",
        description: "Redirecting to support page..."
      })
    }

  return (
    <header className="sticky top-0 z-10 flex h-16 items-center gap-4 border-b bg-background/80 backdrop-blur-sm px-4 md:px-6">
        <div className="md:hidden">
            <SidebarTrigger />
        </div>
        <div className="flex-1">
            <h1 className="text-xl font-semibold">{title}</h1>
        </div>
        <DropdownMenu>
            <DropdownMenuTrigger asChild>
            <Button variant="ghost" className="relative h-9 w-9 rounded-full">
                <Avatar className="h-9 w-9">
                    <AvatarImage src={userAvatar?.imageUrl} alt="@student" data-ai-hint={userAvatar?.imageHint} />
                    <AvatarFallback>S</AvatarFallback>
                </Avatar>
            </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent className="w-56" align="end" forceMount>
            <DropdownMenuLabel className="font-normal">
                <div className="flex flex-col space-y-1">
                <p className="text-sm font-medium leading-none">Student Name</p>
                <p className="text-xs leading-none text-muted-foreground">
                    student@example.com
                </p>
                </div>
            </DropdownMenuLabel>
            <DropdownMenuSeparator />
            <Link href="/settings" passHref>
              <DropdownMenuItem>
                  <User className="mr-2 h-4 w-4" />
                  <span>Profile</span>
              </DropdownMenuItem>
            </Link>
            <Link href="/settings" passHref>
              <DropdownMenuItem>
                  <Settings className="mr-2 h-4 w-4" />
                  <span>Settings</span>
              </DropdownMenuItem>
            </Link>
            <DropdownMenuItem onClick={handleSupport}>
                <LifeBuoy className="mr-2 h-4 w-4" />
                <span>Support</span>
            </DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem onClick={handleLogout}>
                <LogOut className="mr-2 h-4 w-4" />
                <span>Log out</span>
            </DropdownMenuItem>
            </DropdownMenuContent>
        </DropdownMenu>
    </header>
  );
}
