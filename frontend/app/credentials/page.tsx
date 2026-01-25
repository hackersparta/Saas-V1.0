'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import Link from 'next/link';

export default function CredentialVault() {
    const router = useRouter();
    // Mock data for UI demo
    const [creds, setCreds] = useState([
        { id: '1', name: 'My OpenAI Key', type: 'OpenAI', created: '2024-01-15', icon: '🤖' },
        { id: '2', name: 'Company Slack', type: 'Slack', created: '2024-01-18', icon: '💬' }
    ]);

    return (
        <div className="min-h-screen relative text-white selection:bg-primary-500/30">
            <div className="space-bg" />
            <div className="stars" />

            {/* Top Nav */}
            <nav className="fixed top-0 left-0 right-0 h-20 bg-white/[0.02] backdrop-blur-3xl border-b border-white/5 flex items-center px-10 z-50">
                <div className="max-w-7xl mx-auto w-full flex justify-between items-center">
                    <div className="flex items-center gap-4">
                        <Link href="/" className="w-10 h-10 bg-primary-600 rounded-xl flex items-center justify-center font-black text-lg">F</Link>
                        <h1 className="text-xl font-black tracking-tighter uppercase">CREDENTIAL VAULT</h1>
                    </div>
                    <button
                        onClick={() => router.push('/dashboard')}
                        className="text-xs font-black uppercase tracking-widest text-white/40 hover:text-white transition-colors"
                    >
                        &larr; Exit to Dashboard
                    </button>
                </div>
            </nav>

            <main className="pt-32 p-10 lg:p-16">
                <div className="max-w-4xl mx-auto">
                    {/* Header Info */}
                    <div className="mb-16 text-center">
                        <div className="inline-flex items-center gap-2 px-4 py-2 bg-white/5 border border-white/10 rounded-full mb-6">
                            <span className="text-xs font-black uppercase tracking-widest text-primary-400">AES-256 Encrypted</span>
                        </div>
                        <h2 className="text-4xl font-black tracking-tight mb-4 uppercase">Secure Access Layer</h2>
                        <p className="text-white/30 font-light max-w-lg mx-auto">
                            Manage your encrypted connection keys. Once saved, keys are shielded and never displayed in plain text again.
                        </p>
                    </div>

                    {/* Add Connection Area */}
                    <div className="glass-card p-10 mb-16 relative overflow-hidden group">
                        <div className="absolute top-0 left-0 w-1 h-full bg-primary-600/30" />
                        <h3 className="text-lg font-black tracking-tight mb-8 flex items-center gap-4 uppercase">
                            Establish New Link
                            <div className="h-[1px] flex-1 bg-white/5" />
                        </h3>
                        <div className="flex flex-col md:flex-row gap-6">
                            <div className="flex-1 space-y-2">
                                <Label className="text-[10px] font-black uppercase tracking-widest text-white/30 ml-1">Alias Name</Label>
                                <Input
                                    className="bg-white/5 border-white/10 h-14 focus:border-primary-500 transition-all focus:bg-white/10"
                                    placeholder="e.g. PRIMARY_TELEGRAM_BOT"
                                />
                            </div>
                            <div className="flex items-end">
                                <button className="btn-warp h-14 px-10 font-black uppercase tracking-widest text-xs">
                                    Initiate Connection
                                </button>
                            </div>
                        </div>
                    </div>

                    {/* Credential List */}
                    <div className="space-y-6">
                        <h3 className="text-[10px] font-black uppercase tracking-[0.3em] text-white/20 mb-8 ml-1">Active Credentials</h3>
                        {creds.map(c => (
                            <div key={c.id} className="glass-card p-8 group flex items-center justify-between hover:bg-white/[0.04] transition-all">
                                <div className="flex items-center gap-8">
                                    <div className="w-16 h-16 bg-white/5 rounded-2xl flex items-center justify-center text-3xl border border-white/5 group-hover:rotate-6 transition-transform">
                                        {c.icon}
                                    </div>
                                    <div>
                                        <h4 className="text-xl font-black tracking-tight mb-2 uppercase group-hover:text-primary-400 transition-colors">{c.name}</h4>
                                        <div className="flex items-center gap-4 text-[10px] font-bold uppercase tracking-widest text-white/20">
                                            <span className="text-primary-400/60">{c.type}</span>
                                            <span className="w-1 h-1 bg-white/10 rounded-full" />
                                            <span>Synced {c.created}</span>
                                        </div>
                                    </div>
                                </div>
                                <div className="flex gap-4 opacity-0 group-hover:opacity-100 transition-opacity">
                                    <button className="px-6 py-2 bg-white/5 hover:bg-red-500/10 text-white/40 hover:text-red-400 rounded-lg text-[10px] font-black uppercase tracking-widest transition-all">
                                        Revoke Access
                                    </button>
                                </div>
                            </div>
                        ))}

                        {creds.length === 0 && (
                            <div className="text-center py-20 opacity-20 italic font-light">
                                Your vault is empty. No encrypted keys found in this sector.
                            </div>
                        )}
                    </div>
                </div>
            </main>

            {/* Sub-label */}
            <div className="fixed bottom-10 left-10 text-[8px] font-black tracking-[0.5em] text-white/10 uppercase select-none vertical-text">
                ENCRYPTION_ACTIVE &bull; SIG_STRENGTH_100
            </div>
        </div>
    );
}

function Label({ children, className }: any) {
    return <label className={className}>{children}</label>
}
