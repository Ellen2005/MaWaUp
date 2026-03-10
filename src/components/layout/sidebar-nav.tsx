"use client";

import Link from 'next/link';
import { usePathname } from 'next/navigation';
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
  BrainCircuit,
  CalendarDays,
  GraduationCap,
  LayoutDashboard,
  Library,
  LogOut,
  Mail,
  Settings,
  Sparkles,
  UsersRound,
  Zap,
} from 'lucide-react';
import { Separator } from '@/components/ui/separator';

const navItems = [
  { href: '/', label: 'Dashboard', icon: LayoutDashboard },
  { href: '/planner', label: 'Academic Planner', icon: CalendarDays },
  { href: '/vault', label: 'Knowledge Vault', icon: Archive },
  { href: '/assistant', label: 'MAWA Assistant', icon: Sparkles },
  { href: '/quizzes', label: 'Quiz Engine', icon: BrainCircuit },
  { href: '/study-rooms', label: 'Study Rooms', icon: UsersRound },
  { href: '/library', label: 'Resource Library', icon: Library },
  { href: '/analytics', label: 'Progress Analytics', icon: AreaChart },
  { href: '/inbox', label: 'Inbox', icon: Mail },
  { href: '/focus', label: 'Focus Zone', icon: Zap },
];

export function SidebarNav() {
  const pathname = usePathname();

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
                isActive={pathname === item.href}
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
                <SidebarMenuButton tooltip="Log Out">
                    <LogOut />
                    <span>Log Out</span>
                </SidebarMenuButton>
            </SidebarMenuItem>
        </SidebarMenu>
      </SidebarFooter>
    </>
  );
}
