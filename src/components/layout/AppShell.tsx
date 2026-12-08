"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  FileSearch,
  Library,
  BotMessageSquare,
  Sparkles,
  FileText,
  BarChart3,
  Settings,
  History,
  Search,
  Bell,
  Menu,
  X,
  LogOut,
  Globe,
  Palette,
  UploadCloud,
  PanelLeftClose,
  PanelLeftOpen,
} from "lucide-react";
import { CognitoLogo } from "@/components/brand/CognitoLogo";
import { useLanguage } from "@/components/layout/LanguageProvider";
import { CommandPalette, type CommandDocumentItem } from "@/components/layout/CommandPalette";
import { cn } from "@/lib/cn";
import { signOut } from "next-auth/react";

interface AppShellProps {
  children: React.ReactNode;
  user?: {
    name?: string | null;
    email?: string | null;
  } | null;
  recentNotifications?: Array<{ id: string; title: string; time: string }>;
  commandDocuments?: CommandDocumentItem[];
}

export function AppShell({
  children,
  user,
  recentNotifications = [],
  commandDocuments = [],
}: AppShellProps) {
  const pathname = usePathname();
  const { lang, dir, setLang, t } = useLanguage();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [collapsed, setCollapsed] = useState(false);
  const [cmdOpen, setCmdOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);

  // Restore sidebar rail preference & bind Cmd+K / Ctrl+K
  useEffect(() => {
    const saved = window.localStorage.getItem("cognito-sidebar-collapsed");
    if (saved === "1") setCollapsed(true);

    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setCmdOpen((v) => !v);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  const toggleCollapsed = () => {
    setCollapsed((prev) => {
      const next = !prev;
      window.localStorage.setItem("cognito-sidebar-collapsed", next ? "1" : "0");
      return next;
    });
  };

  const navItems = useMemo(
    () => [
      { href: "/dashboard", label: t.dashboard, icon: LayoutDashboard },
      { href: "/analysis", label: t.analysis, icon: FileSearch },
      { href: "/library", label: t.library, icon: Library },
      { href: "/tutor", label: t.tutor, icon: BotMessageSquare },
      { href: "/quiz", label: t.quiz, icon: Sparkles },
      { href: "/summaries", label: t.summaries, icon: FileText },
      { href: "/analytics", label: t.analytics, icon: BarChart3 },
      { href: "/settings", label: t.settings, icon: Settings },
      { href: "/history", label: t.history, icon: History },
    ],
    [t]
  );

  const initials =
    user?.name
      ?.split(" ")
      .map((s) => s[0])
      .join("")
      .slice(0, 2)
      .toUpperCase() || "ST";

  const renderSidebar = (isMobileDrawer = false) => {
    const isRail = !isMobileDrawer && collapsed;
    return (
      <div className="flex h-full flex-col justify-between bg-[#081A35] border-e border-[#193A65] px-2.5 py-3.5">
        <div>
          {/* Top Brand + Collapse Rail Toggle */}
          <div
            className={cn(
              "flex items-center pb-4 px-1",
              isRail ? "justify-center flex-col gap-2" : "justify-between"
            )}
          >
            <Link
              href="/dashboard"
              onClick={() => setMobileOpen(false)}
              title="COGNITO Dashboard"
              className="focus:outline-none"
            >
              <CognitoLogo size="sm" compact={isRail} showTagline={false} />
            </Link>

            {isMobileDrawer ? (
              <button
                type="button"
                aria-label="Close navigation menu"
                onClick={() => setMobileOpen(false)}
                className="rounded-lg p-1.5 text-[#A7B8D0] hover:text-white hover:bg-[#0B2042]"
              >
                <X className="h-4 w-4" />
              </button>
            ) : (
              <button
                type="button"
                aria-label={isRail ? "Expand sidebar (240px)" : "Collapse sidebar to 72px rail"}
                title={isRail ? "Expand sidebar" : "Collapse sidebar"}
                onClick={toggleCollapsed}
                className="rounded-lg p-1.5 text-[#A7B8D0] hover:text-[#00D9FF] hover:bg-[#0B2042] transition-colors cursor-pointer"
              >
                {isRail ? <PanelLeftOpen className="h-4 w-4" /> : <PanelLeftClose className="h-4 w-4" />}
              </button>
            )}
          </div>

          {/* 9 Core Navigation Items */}
          <nav aria-label="Primary Sidebar Navigation" className="flex flex-col gap-1">
            {navItems.map((item) => {
              const Icon = item.icon;
              const active =
                pathname === item.href ||
                (item.href !== "/dashboard" && pathname.startsWith(`${item.href}/`));
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  title={isRail ? item.label : undefined}
                  onClick={() => setMobileOpen(false)}
                  className={cn(
                    "group relative flex items-center rounded-xl transition-all",
                    isRail ? "justify-center px-0 py-2.5" : "gap-2.5 px-3 py-2",
                    active
                      ? "bg-[#147BFF]/20 text-white border border-[#147BFF]/65 shadow-[0_0_20px_-6px_rgba(0,217,255,0.45)]"
                      : "text-[#A7B8D0] hover:text-white hover:bg-[#0B2042] border border-transparent",
                    !isRail && lang === "ur" ? "font-urdu text-sm py-1.5" : "text-[13px] font-medium"
                  )}
                >
                  {active && (
                    <span
                      aria-hidden="true"
                      className="absolute start-0 top-1.5 bottom-1.5 w-[3px] rounded-full bg-[#00D9FF]"
                    />
                  )}
                  <Icon
                    className={cn(
                      "h-[18px] w-[18px] shrink-0 transition-colors",
                      active ? "text-[#00D9FF]" : "text-[#A7B8D0] group-hover:text-[#00D9FF]"
                    )}
                    aria-hidden="true"
                  />
                  {!isRail && <span className="truncate">{item.label}</span>}
                </Link>
              );
            })}
          </nav>
        </div>

        {/* Bottom Footer Utilities */}
        <div className="pt-3 mt-3 border-t border-[#193A65] flex flex-col gap-1.5">
          <Link
            href="/design-system"
            title={isRail ? t.designSystem : undefined}
            onClick={() => setMobileOpen(false)}
            className={cn(
              "flex items-center rounded-xl text-xs font-medium text-[#A7B8D0] hover:text-white hover:bg-[#0B2042] transition-colors",
              isRail ? "justify-center py-2" : "gap-2.5 px-3 py-2",
              pathname === "/design-system" && "bg-[#0B2042] text-[#00D9FF] border border-[#193A65]"
            )}
          >
            <Palette className="h-4 w-4 text-[#00D9FF] shrink-0" aria-hidden="true" />
            {!isRail && <span>{t.designSystem}</span>}
          </Link>

          <div
            className={cn(
              "rounded-xl bg-[#06142B] border border-[#193A65]",
              isRail ? "p-2 flex flex-col items-center gap-2" : "p-2.5"
            )}
          >
            <div className={cn("flex items-center", isRail ? "justify-center" : "gap-2.5")}>
              <div className="h-8 w-8 rounded-full bg-cognito-signature flex items-center justify-center text-xs font-bold text-white shrink-0">
                {initials}
              </div>
              {!isRail && (
                <div className="min-w-0 flex-1">
                  <p className="text-xs font-semibold text-white truncate">{user?.name || "Student"}</p>
                  <p className="text-[11px] text-[#A7B8D0] truncate">{user?.email || "cognito.ai"}</p>
                </div>
              )}
              {user && !isRail && (
                <button
                  type="button"
                  title={t.signOut}
                  aria-label={t.signOut}
                  onClick={() => signOut({ callbackUrl: "/login" })}
                  className="rounded-lg p-1 text-[#A7B8D0] hover:text-[#E05263] hover:bg-[#0B2042] transition-colors cursor-pointer"
                >
                  <LogOut className="h-4 w-4" />
                </button>
              )}
            </div>
          </div>
        </div>
      </div>
    );
  };

  return (
    <div dir={dir} className="min-h-screen flex cognito-backdrop relative">
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 cognito-grid-bg opacity-35 z-0"
      />

      {/* Collapsible Desktop Sidebar (240px <-> 72px) */}
      <aside
        className={cn(
          "hidden lg:block shrink-0 sticky top-0 h-screen z-20 no-print transition-all duration-200",
          collapsed ? "w-[72px]" : "w-[240px]"
        )}
      >
        {renderSidebar(false)}
      </aside>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex no-print">
          <div
            className="fixed inset-0 bg-[#020817]/75 backdrop-blur-sm"
            onClick={() => setMobileOpen(false)}
          />
          <aside className="relative w-[240px] max-w-[85vw] h-full z-10">{renderSidebar(true)}</aside>
        </div>
      )}

      {/* Main Column */}
      <div className="flex-1 flex flex-col min-w-0 relative z-10">
        {/* Compact Laptop Top Bar (56px / h-14) */}
        <header className="sticky top-0 z-30 border-b border-[#193A65] bg-[#020817]/85 backdrop-blur-xl px-4 lg:px-5 h-14 flex items-center justify-between gap-3 no-print">
          <div className="flex items-center gap-2.5 flex-1 min-w-0">
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              aria-label="Open navigation menu"
              className="lg:hidden rounded-xl p-1.5 bg-[#0B2042] border border-[#193A65] text-white hover:border-[#00D9FF]"
            >
              <Menu className="h-4 w-4" />
            </button>

            {/* Cmd+K / Ctrl+K Global Command Trigger */}
            <button
              type="button"
              onClick={() => setCmdOpen(true)}
              aria-label="Open command palette (Ctrl+K)"
              className="flex items-center justify-between gap-3 w-full max-w-md h-9 rounded-xl bg-[#06142B] border border-[#193A65] hover:border-[#147BFF] px-3 text-xs text-[#A7B8D0] transition-colors cursor-pointer"
            >
              <span className="flex items-center gap-2 truncate">
                <Search className="h-3.5 w-3.5 text-[#00D9FF] shrink-0" />
                <span className="truncate">{t.searchPlaceholder}</span>
              </span>
              <kbd className="hidden sm:inline-flex items-center gap-0.5 rounded-md bg-[#0B2042] border border-[#193A65] px-1.5 py-0.5 text-[10px] font-semibold text-white shrink-0">
                ⌘K / Ctrl+K
              </kbd>
            </button>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <Link
              href="/library?upload=1"
              className="hidden sm:inline-flex items-center gap-1.5 rounded-xl bg-cognito-signature px-3 py-1.5 text-xs font-semibold text-white shadow-[0_4px_16px_-4px_rgba(139,92,246,0.5)] hover:brightness-110 transition-all"
            >
              <UploadCloud className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{t.uploadAction}</span>
            </Link>

            {/* Top-Bar EN | اردو RTL Switcher */}
            <button
              type="button"
              onClick={() => setLang(lang === "en" ? "ur" : "en")}
              aria-label="Switch interface language between English and Urdu"
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#0B2042] border border-[#193A65] px-2.5 py-1.5 text-xs font-semibold text-white hover:border-[#00D9FF] transition-colors cursor-pointer"
            >
              <Globe className="h-3.5 w-3.5 text-[#00D9FF]" aria-hidden="true" />
              <span>EN | اردو</span>
            </button>

            {/* Notifications */}
            <div className="relative">
              <button
                type="button"
                aria-label="Notifications"
                onClick={() => setNotifOpen((v) => !v)}
                className="relative rounded-xl bg-[#0B2042] border border-[#193A65] p-1.5 text-[#A7B8D0] hover:text-white hover:border-[#00D9FF] transition-colors cursor-pointer"
              >
                <Bell className="h-4 w-4" />
                <span className="absolute top-1 end-1 h-1.5 w-1.5 rounded-full bg-[#00D9FF]" />
              </button>

              {notifOpen && (
                <div className="absolute end-0 mt-2 w-72 rounded-2xl bg-[#0B2042] border border-[#193A65] shadow-cognito-glow p-3 z-50">
                  <div className="flex items-center justify-between pb-2 mb-2 border-b border-[#193A65]">
                    <span className="text-xs font-bold text-white">Recent Updates</span>
                    <button
                      type="button"
                      onClick={() => setNotifOpen(false)}
                      className="text-[11px] text-[#00D9FF] hover:underline"
                    >
                      Close
                    </button>
                  </div>
                  {recentNotifications.length === 0 ? (
                    <p className="text-xs text-[#A7B8D0] py-3 text-center">
                      All study pipelines synced and ready.
                    </p>
                  ) : (
                    <ul className="space-y-2 max-h-60 overflow-y-auto">
                      {recentNotifications.map((n) => (
                        <li
                          key={n.id}
                          className="rounded-xl bg-[#06142B] border border-[#193A65] p-2 text-xs"
                        >
                          <p className="text-white font-medium">{n.title}</p>
                          <p className="text-[11px] text-[#A7B8D0] mt-0.5">{n.time}</p>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              )}
            </div>
          </div>
        </header>

        {/* Compact Laptop Page Container */}
        <main className="flex-1 p-4 lg:p-5 max-w-[1680px] w-full mx-auto">{children}</main>

        {/* Compact Branded Footer */}
        <footer className="border-t border-[#193A65]/70 px-5 py-2.5 flex flex-wrap items-center justify-between gap-3 text-[11px] text-[#A7B8D0] no-print">
          <div className="flex items-center gap-2.5">
            <CognitoLogo compact size="sm" />
            <span>
              <strong className="text-white">COGNITO</strong> · {t.tagline}
            </span>
          </div>
          <div className="flex items-center gap-4">
            <Link href="/design-system" className="hover:text-[#00D9FF] transition-colors">
              Design System
            </Link>
            <Link href="/analytics" className="hover:text-[#00D9FF] transition-colors">
              Analytics
            </Link>
            <span>Laptop-First Bilingual AI Workspace</span>
          </div>
        </footer>
      </div>

      <CommandPalette
        open={cmdOpen}
        onClose={() => setCmdOpen(false)}
        documents={commandDocuments}
        onToggleLanguage={() => setLang(lang === "en" ? "ur" : "en")}
        onToggleSidebar={toggleCollapsed}
      />
    </div>
  );
}
