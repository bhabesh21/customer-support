import type { Metadata } from "next";
import { Suspense } from "react";
import { AppRouterCacheProvider } from "@mui/material-nextjs/v16-appRouter";
import AppShell from "@/components/AppShell";
import MuiProviders from "@/components/MuiProviders";
import StoreProvider from "@/redux/StoreProvider";
import "./globals.css";

export const metadata: Metadata = {
  title: "Helio — Customer Support",
  description: "A thoughtful workspace for managing customer support.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en">
      <body>
        <AppRouterCacheProvider options={{ enableCssLayer: true }}>
          <MuiProviders>
            <Suspense fallback={<div className="workspace-loading">Loading your workspace...</div>}>
              <StoreProvider>
                <AppShell>{children}</AppShell>
              </StoreProvider>
            </Suspense>
          </MuiProviders>
        </AppRouterCacheProvider>
      </body>
    </html>
  );
}
