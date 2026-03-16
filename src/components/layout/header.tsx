"use client";

import { useState } from 'react';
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
import { LifeBuoy, LogOut, Settings, User, LogInIcon, MessageSquare, Search } from 'lucide-react';
import { usePathname, useRouter } from 'next/navigation';
import Link from 'next/link';
import { useToast } from '@/hooks/use-toast';
import { useUser, useAuth } from '@/firebase';
import { signOut } from 'firebase/auth';
import { GlobalSearchDialog } from './global-search';

const pageTitles: { [key: string]: string } = {
  '/': 'Dashboard',
  '/planner': 'Academic Planner',
  '/vault': 'Knowledge Vault',
  '/assistant': 'MAWA Assistant',
  '/quizzes': 'Quiz Engine',
  '/study-rooms': 'Study Rooms',
  '/library': 'Resource Library',
  '/analytics': 'Progress Analytics',
  '/digital-literacy': 'Digital Literacy Hub',
  '/settings': 'Settings',
  '/messages': 'Messages',
  '/focus': 'Focus Zone',
  '/support': 'Support & FAQ',
  '/forgot-password': 'Forgot Password'
};


export function Header() {
    const pathname = usePathname();
    const router = useRouter();
    const { toast } = useToast();
    const { user, isLoading } = useUser();
    const [isSearchOpen, setIsSearchOpen] = useState(false);
    
    // Find the title for the current page, supporting dynamic routes
    const title = Object.keys(pageTitles).find(key => pathname.startsWith(key) && (key !== '/' || pathname === '/')) || pathname;
    const pageTitle = pageTitles[title] || 'MaWaUp';


    const auth = useAuth();

    const handleLogout = async () => {
      if (!auth) return;
      await signOut(auth);
      toast({
        title: "Logged Out",
        description: "You have been successfully logged out."
      })
      router.push('/login');
    }

  return (
    <>
    <GlobalSearchDialog open={isSearchOpen} onOpenChange={setIsSearchOpen} />
    <header className="sticky top-0 z-10 flex h-16 items-center gap-4 border-b bg-background/80 backdrop-blur-sm px-4 md:px-6">
        <div className="md:hidden">
            <SidebarTrigger />
        </div>
        <div className="flex-1">
            <h1 className="text-xl font-semibold">{pageTitle}</h1>
        </div>
        
        {user && (
          <Button variant="ghost" size="icon" onClick={() => setIsSearchOpen(true)}>
            <Search />
            <span className="sr-only">Search</span>
          </Button>
        )}

        {isLoading ? (
          <div className="h-9 w-9 rounded-full bg-muted animate-pulse" />
        ) : user ? (
          <DropdownMenu>
              <DropdownMenuTrigger asChild>
              <Button variant="ghost" className="relative h-9 w-9 rounded-full">
                  <Avatar className="h-9 w-9">
                      <AvatarImage src={user.photoURL || undefined} alt={user.displayName || "user avatar"} />
                      <AvatarFallback>{user.displayName?.charAt(0).toUpperCase() || 'S'}</AvatarFallback>
                  </Avatar>
              </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent className="w-56" align="end" forceMount>
              <DropdownMenuLabel className="font-normal">
                  <div className="flex flex-col space-y-1">
                  <p className="text-sm font-medium leading-none">{user.displayName}</p>
                  <p className="text-xs leading-none text-muted-foreground">
                      {user.email}
                  </p>
                  </div>
              </DropdownMenuLabel>
              <DropdownMenuSeparator />
               <Link href="/messages" passHref>
                <DropdownMenuItem>
                    <MessageSquare className="mr-2 h-4 w-4" />
                    <span>Messages</span>
                </DropdownMenuItem>
              </Link>
              <Link href="/settings" passHref>
                <DropdownMenuItem>
                    <Settings className="mr-2 h-4 w-4" />
                    <span>Settings</span>
                </DropdownMenuItem>
              </Link>
              <Link href="/support" passHref>
                  <DropdownMenuItem>
                      <LifeBuoy className="mr-2 h-4 w-4" />
                      <span>Support</span>
                  </DropdownMenuItem>
              </Link>
              <DropdownMenuSeparator />
              <DropdownMenuItem onClick={handleLogout}>
                  <LogOut className="mr-2 h-4 w-4" />
                  <span>Log out</span>
              </DropdownMenuItem>
              </DropdownMenuContent>
          </DropdownMenu>
        ) : (
          pathname !== '/login' && pathname !== '/signup' && (
            <Button asChild>
              <Link href="/login">
                <LogInIcon className="mr-2 h-4 w-4" />
                Login
              </Link>
            </Button>
          )
        )}
    </header>
    </>
  );
}

    