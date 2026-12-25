import { DeveloperProLayoutClient } from "@/components/developer-pro/developer-pro-layout-client";
import { LoopThemeProvider } from "@/components/developer-pro/loop-theme-provider";
import "@/components/developer-pro/loop-dark.css";
import "@/components/developer-pro/sheet/company-mark.css";
import "@/components/developer-pro/loop-theme-transition.css";
import { LOOP_THEME_BOOT_SCRIPT } from "@/lib/developer-pro/theme-boot";
import { Geist, Geist_Mono } from "next/font/google";
import type { ReactNode } from "react";

const sans = Geist({
  subsets: ["latin"],
  variable: "--font-geist",
});

const mono = Geist_Mono({
  subsets: ["latin"],
  variable: "--font-geist-mono",
});

export default function DeveloperProLayout({ children }: { children: ReactNode }) {
  return (
    <div className={`${sans.variable} ${mono.variable} loop-ground min-h-screen font-loop text-type`}>
      <script dangerouslySetInnerHTML={{ __html: LOOP_THEME_BOOT_SCRIPT }} />
      <LoopThemeProvider>
        <DeveloperProLayoutClient>{children}</DeveloperProLayoutClient>
      </LoopThemeProvider>
    </div>
  );
}
