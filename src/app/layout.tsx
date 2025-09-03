import React from "react";
import type { Metadata } from "next";
import "../styles/globals.css";

export const metadata: Metadata = {
  title: "Prop AI - Advanced Prop Trading Coach",
  description: "AI-powered prop trading analysis with systematic strategies",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className="antialiased">
        <main className="min-h-screen bg-bg">
          <header className="border-b border-ink/10 bg-card/30 backdrop-blur-sm relative overflow-hidden">
            {/* Animated background elements */}
            <div className="absolute inset-0 bg-gradient-to-r from-accent/5 via-transparent to-blue-500/5"></div>
            <div className="absolute top-0 left-1/4 w-32 h-32 bg-accent/10 rounded-full blur-3xl animate-pulse"></div>
            <div className="absolute bottom-0 right-1/4 w-24 h-24 bg-blue-500/10 rounded-full blur-2xl animate-pulse delay-1000"></div>
            
            <div className="max-w-7xl mx-auto px-8 py-6 relative z-10">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-accent/30 to-blue-500/30 flex items-center justify-center relative overflow-hidden">
                    <div className="absolute inset-0 bg-gradient-to-br from-accent/40 to-blue-500/40 animate-pulse"></div>
                    <svg className="w-7 h-7 text-accent relative z-10" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
                    </svg>
                  </div>
                  <div>
                    <div className="text-3xl font-black text-white tracking-tight">PROP AI</div>
                    <div className="text-sm text-sub font-medium">Advanced prop trading coach</div>
                  </div>
                </div>
                <nav className="flex gap-3">
                  <a className="px-6 py-3 bg-ink/10 hover:bg-ink/20 text-white rounded-2xl border border-ink/20 transition-all duration-300 hover:border-accent/50 hover:shadow-lg hover:shadow-accent/20 hover:scale-105" href="/">Home</a>
                  <a className="px-6 py-3 bg-ink/10 hover:bg-ink/20 text-white rounded-2xl border border-ink/20 transition-all duration-300 hover:border-accent/50 hover:shadow-lg hover:shadow-accent/20 hover:scale-105" href="/analyze">Analyze</a>
                </nav>
              </div>
            </div>
          </header>
          
          {children}
          
          <footer className="border-t border-ink/10 bg-card/30 backdrop-blur-sm py-8 relative overflow-hidden">
            <div className="absolute inset-0 bg-gradient-to-r from-transparent via-accent/5 to-transparent"></div>
            <div className="max-w-7xl mx-auto px-8 text-center relative z-10">
              <p className="text-sub text-sm">
                Prop AI - Advanced prop trading analysis. Educational purposes only.
              </p>
            </div>
          </footer>
        </main>
      </body>
    </html>
  );
}
