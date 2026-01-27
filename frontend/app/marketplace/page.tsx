'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from "@/components/ui/button";
import Link from 'next/link';

export default function Marketplace() {
    const router = useRouter();
    const [templates, setTemplates] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchTemplates = async () => {
            try {
                const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000'}/templates`);
                if (!res.ok) throw new Error('Failed to fetch templates');
                const data = await res.json();
                setTemplates(data);
            } catch (err) {
                console.error('Marketplace error:', err);
            } finally {
                setLoading(false);
            }
        };

        fetchTemplates();
    }, []);

    return (
        <div className="min-h-screen relative text-white selection:bg-primary-500/30">
            <div className="space-bg" />
            <div className="stars" />

            {/* Top Bar */}
            <nav className="fixed top-0 left-0 right-0 h-20 bg-white/[0.02] backdrop-blur-3xl border-b border-white/5 flex items-center px-10 z-50">
                <div className="max-w-7xl mx-auto w-full flex justify-between items-center">
                    <div className="flex items-center gap-4">
                        <Link href="/" className="w-10 h-10 bg-primary-600 rounded-xl flex items-center justify-center font-black text-lg">F</Link>
                        <h1 className="text-xl font-black tracking-tighter uppercase">MARKETPLACE</h1>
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
                <div className="max-w-7xl mx-auto">
                    {/* Hero section for marketplace */}
                    <div className="mb-20 text-center relative">
                        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[300px] bg-primary-500/10 blur-[100px] rounded-full pointer-events-none" />
                        <h2 className="text-6xl font-black tracking-tighter mb-6 relative z-10">THE GALAXY OF <br /><span className="text-primary-400">AUTOMATION</span></h2>
                        <p className="text-white/40 max-w-xl mx-auto font-light leading-relaxed relative z-10">
                            Discover pre-configured automation sequences designed for maximum efficiency across the digital spectrum.
                        </p>
                    </div>

                    {loading ? (
                        <div className="flex flex-col items-center justify-center py-40 gap-6">
                            <div className="w-12 h-12 border-2 border-primary-500/20 border-t-primary-500 rounded-full animate-spin" />
                            <p className="text-[10px] font-black uppercase tracking-[0.4em] text-primary-400 animate-pulse">Scanning Quadrants</p>
                        </div>
                    ) : (
                        <>
                            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                                {templates.map((t, i) => (
                                    <div
                                        key={t.id}
                                        className="glass-card p-8 group relative overflow-hidden hover:-translate-y-2 transition-all duration-500"
                                        style={{ animationDelay: `${i * 100}ms` }}
                                    >
                                        <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-transparent via-primary-500/50 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />

                                        <div className="flex justify-between items-start mb-8">
                                            <div className="px-3 py-1 bg-primary-500/10 border border-primary-500/20 rounded-full text-[10px] font-black text-primary-400 uppercase tracking-widest">
                                                {t.category || 'Utility'}
                                            </div>
                                            <div className="text-white/40 text-xs font-bold uppercase tracking-tighter flex items-center gap-2">
                                                <span className="w-2 h-2 rounded-full bg-primary-500/40" />
                                                {t.is_free ? 'Free' : `${t.credits_per_run} Cores`}
                                            </div>
                                        </div>

                                        <h3 className="text-2xl font-black mb-4 group-hover:text-primary-400 transition-colors uppercase tracking-tight leading-none">
                                            {t.name}
                                        </h3>
                                        <p className="text-white/40 mb-10 text-sm font-light leading-relaxed h-16 line-clamp-3">
                                            {t.description}
                                        </p>

                                        <button
                                            className="btn-warp w-full py-4 font-black uppercase tracking-widest text-xs"
                                            onClick={() => router.push(`/marketplace/${t.id}`)}
                                        >
                                            View Manifest
                                        </button>
                                    </div>
                                ))}
                            </div>

                            {templates.length === 0 && (
                                <div className="text-center py-40 glass-card border-dashed bg-transparent">
                                    <div className="text-6xl mb-6 opacity-20">🛸</div>
                                    <p className="text-white/20 font-light italic">No automation signals detected in this sector.</p>
                                </div>
                            )}
                        </>
                    )}
                </div>
            </main>
        </div>
    );
}
