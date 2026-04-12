import "./globals.css";
import { Montserrat_Alternates, Instrument_Sans } from "next/font/google";
import { ClientProviders } from "./ClientProviders";
import Navbar from "@/components/Navbar/Navbar";

const heading = Montserrat_Alternates({
    subsets: ["latin"],
    weight:  ["600", "700", "800"],
    variable:"--font-heading",
    display: "swap",
});

const body = Instrument_Sans({
    subsets: ["latin"],
    weight:  ["400", "500", "600"],
    variable:"--font-body",
    display: "swap",
});

export default function RootLayout({ children }: { children: React.ReactNode }) {
    return (
        <html lang="en" className={`${heading.variable} ${body.variable}`} suppressHydrationWarning>
        <body style={{ margin: 0, minHeight: "100vh", display: "flex", flexDirection: "column" }}>
        <ClientProviders>
            <Navbar />
            <main style={{ flex: 1 }}>
                {children}
            </main>
        </ClientProviders>
        </body>
        </html>
    );
}