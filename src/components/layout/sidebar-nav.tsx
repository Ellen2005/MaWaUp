"use client";

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import {
  SidebarHeader,
  SidebarMenu,
  SidebarMenuItem,
  SidebarMenuButton,
  SidebarFooter,
  SidebarContent,
} from '@/components/ui/sidebar';
import {
  AreaChart,
  Archive,
  BookOpen,
  BrainCircuit,
  CalendarDays,
  GraduationCap,
  LayoutDashboard,
  Library,
  LogOut,
  Mail,
  MessageSquare,
  Settings,
  Sparkles,
  UsersRound,
  Zap,
} from 'lucide-react';
import { Separator } from '@/components/ui/separator';
import { useAuth, useUser } from '@/firebase';
import { signOut } from 'firebase/auth';
import { useToast } from '@/hooks/use-toast';

const navItems = [
  { href: '/', label: 'Dashboard', icon: LayoutDashboard },
  { href: '/planner', label: 'Academic Planner', icon: CalendarDays },
  { href: '/vault', label: 'Knowledge Vault', icon: Archive },
  { href: '/assistant', label: 'MAWA Assistant', icon: Sparkles },
  { href: '/quizzes', label: 'Quiz Engine', icon: BrainCircuit },
  { href: '/study-rooms', label: 'Study Rooms', icon: UsersRound },
  { href: '/library', label: 'Resource Library', icon: Library },
  { href: '/analytics', label: 'Progress Analytics', icon: AreaChart },
  { href: '/digital-literacy', label: 'Digital Literacy', icon: BookOpen },
  { href: '/messages', label: 'Messages', icon: MessageSquare },
  { href: '/inbox', label: 'Inbox', icon: Mail },
  { href: '/focus', label: 'Focus Zone', icon: Zap },
];

export function SidebarNav() {
  const pathname = usePathname();
  const { user } = useUser();
  const auth = useAuth();
  const router = useRouter();
  const { toast } = useToast();

  const handleLogout = async () => {
    if (!auth) return;
    await signOut(auth);
    toast({
      title: "Logged Out",
    });
    router.push('/login');
  };


  return (
    <>
      <SidebarHeader className="p-4">
        <Link href="/" className="flex items-center gap-2">
            <GraduationCap className="size-8 shrink-0 text-primary" />
            <span className="text-xl font-bold group-data-[collapsible=icon]:hidden">
                MaWaUp
            </span>
        </Link>
      </SidebarHeader>
      <SidebarContent className="p-2">
        <SidebarMenu>
          {navItems.map((item) => (
            <SidebarMenuItem key={item.href}>
              <SidebarMenuButton
                asChild
                isActive={pathname.startsWith(item.href) && (item.href === '/' ? pathname === '/' : true)}
                tooltip={item.label}
              >
                <Link href={item.href}>
                  <item.icon />
                  <span>{item.label}</span>
                </Link>
              </SidebarMenuButton>
            </SidebarMenuItem>
          ))}
        </SidebarMenu>
      </SidebarContent>
      {user && (
        <SidebarFooter className="p-2">
          <Separator className="my-2" />
          <SidebarMenu>
              <SidebarMenuItem>
                <SidebarMenuButton asChild tooltip="Settings" isActive={pathname === '/settings'}>
                  <Link href="/settings">
                      <Settings />
                      <span>Settings</span>
                  </Link>
                </SidebarMenuButton>
              </SidebarMenuItem>
              <SidebarMenuItem>
                  <SidebarMenuButton tooltip="Log Out" onClick={handleLogout}>
                      <LogOut />
                      <span>Log Out</span>
                  </SidebarMenuButton>
              </SidebarMenuItem>
          </SidebarMenu>
        </SidebarFooter>
      )}
    </>
  );
}
