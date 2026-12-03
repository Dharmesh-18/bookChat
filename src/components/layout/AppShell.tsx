import React from "react";
import { Library, MessageSquare, Upload } from "lucide-react";
import { NeuButton } from "@/components/ui-kit";
import { AppHeader } from "./AppHeader";
import { MobileNav, type NavTab } from "./MobileNav";

interface AppShellProps {
  activeTab: NavTab;
  onTabChange: (tab: NavTab) => void;
  children: React.ReactNode;
}

export function AppShell({ activeTab, onTabChange, children }: AppShellProps) {
  return (
    <div className="min-h-screen flex flex-col pb-24 md:pb-12">
      <AppHeader />

      <main className="flex-1 w-full max-w-5xl mx-auto px-4 sm:px-6 pt-4 space-y-6">
        {/* Desktop Navigation Pills */}
        <div className="hidden md:flex items-center gap-3">
          <NeuButton
            variant={activeTab === "library" ? "primary" : "default"}
            onClick={() => onTabChange("library")}
          >
            <Library className="w-4 h-4" /> Library
          </NeuButton>
          <NeuButton
            variant={activeTab === "chats" ? "primary" : "default"}
            onClick={() => onTabChange("chats")}
          >
            <MessageSquare className="w-4 h-4" /> My Chats
          </NeuButton>
          <NeuButton
            variant={activeTab === "upload" ? "primary" : "default"}
            onClick={() => onTabChange("upload")}
          >
            <Upload className="w-4 h-4" /> Upload PDF
          </NeuButton>
        </div>

        {children}
      </main>

      <MobileNav activeTab={activeTab} onChange={onTabChange} />
    </div>
  );
}

export {type NavTab };
