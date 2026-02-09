"use client"

import { Navbar } from "@/components/navbar";

export default function RootLayout({
    children,
}: Readonly<{
    children: React.ReactNode
}>) {
    return (
        <div className="min-h-screen bg-background">
            <Navbar />
            <main className="pt-16 min-h-[calc(100vh-4rem)] bg-muted/10">
                {children}
            </main>
        </div>
    );
}