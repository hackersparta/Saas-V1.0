import type { Metadata } from "next";
import { Inter } from "next/font/google"; // Using generic font for now
import "./globals.css";

const inter = Inter({ subsets: ["latin"] });

export const metadata: Metadata = {
    title: "FlowSaaS - AI Business Automation Platform",
    description: "Orchestrate complex workflows with cosmic precision. No code. No limits. Just pure deterministic power. Automate your business with AI-driven workflows.",
    keywords: ["SaaS", "Automation", "AI", "Business Automation", "Workflow", "No-code", "n8n", "LangChain"],
    authors: [{ name: "FlowSaaS Team" }],
    openGraph: {
        title: "FlowSaaS - AI Business Automation Platform",
        description: "Transform your business with smart AI solutions. Automate operations, SEO, and CRM with ease.",
        type: "website",
    },
};

export default function RootLayout({
    children,
}: Readonly<{
    children: React.ReactNode;
}>) {
    return (
        <html lang="en">
            <body className={inter.className}>{children}</body>
        </html>
    );
}
