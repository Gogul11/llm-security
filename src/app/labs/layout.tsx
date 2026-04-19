import { AccessGate } from '@/components/AccessGate'
import { OctoberProvider } from '@/contexts/OctoberContext'
import type { Metadata } from "next";

export const metadata: Metadata = {
    title: {
        template: "%s - LLM Security Labs",
        default: "LLM Security Labs"
    }
};

export default function LabsLayout({
    children,
}: {
    children: React.ReactNode
}) {
    return (
        <OctoberProvider>
            <AccessGate>{children}</AccessGate>
        </OctoberProvider>
    );
} 
