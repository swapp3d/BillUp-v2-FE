"use client";
import { AuthProvider } from "@/providers/AuthProvider";

export function ClientProviders({ children }: { children: React.ReactNode }) {
    return <AuthProvider>{children}</AuthProvider>;
}