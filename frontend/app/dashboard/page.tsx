'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from "@/components/ui/button";
import Link from 'next/link';

export default function Dashboard() {
    const router = useRouter();
    const [user, setUser] = useState<any>(null);

    useEffect(() => {
        const token = localStorage.getItem('token');
        if (!token) {
            router.push('/login');
            return;
        }

        const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000';
        fetch(`${API_URL}/executions/me`, {
            headers: { 'Authorization': `Bearer ${token}` }
        })
            .then(res => {
                if (!res.ok) throw new Error('Unauthorized');
                return res.json();
            })
            .then(data => setUser(data))
            .catch(() => {
                localStorage.removeItem('token');
                router.push('/login');
            });
    }, [router]);

    if (!user) return (
        <div className="min-h-screen relative flex items-center justify-center">
            <div className="space-bg" />
            <div className="stars" />
            <div className="flex flex-col items-center gap-6">
                <div className="w-16 h-16 border-4 border-primary-500/20 border-t-primary-500 rounded-full animate-spin" />
                <p className="text-primary-400 font-black tracking-[0.3em] uppercase text-xs animate-pulse">Synchronizing Data</p>
            </div>
        </div>
    );

    return (
        <div className="min-h-screen relative text-white selection:bg-primary-500/30">
            <div className="space-bg" />
            <div className="stars" />

            {/* Sidebar/Nav */}
            <nav className="fixed left-0 top-0 bottom-0 w-24 bg-white/[0.02] backdrop-blur-3xl border-r border-white/5 flex flex-col items-center py-10 z-50">
                <Link href="/" className="w-12 h-12 bg-primary-600 rounded-2xl flex items-center justify-center font-black text-xl mb-12 shadow-lg shadow-primary-500/20 hover:scale-110 transition-transform">F</Link>
                <div className="flex flex-col gap-8 flex-1">
                    <button className="p-4 rounded-2xl bg-primary-500/10 text-primary-400 border border-primary-500/20">🏠</button>
                    <button onClick={() => router.push('/marketplace')} className="p-4 rounded-2xl hover:bg-white/5 text-white/40 hover:text-white transition-all">🛒</button>
                    <button onClick={() => router.push('/credentials')} className="p-4 rounded-2xl hover:bg-white/5 text-white/40 hover:text-white transition-all">🔑</button>
                </div>
                <button
                    onClick={() => { localStorage.removeItem('token'); router.push('/login'); }}
                    className="p-4 rounded-2xl hover:bg-red-500/10 text-white/40 hover:text-red-400 transition-all mb-4"
                >🚪</button>
            </nav>

            <main className="pl-24 p-10 lg:p-16">
                <div className="max-w-7xl mx-auto">
                    {/* Header */}
                    <header className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6 mb-16">
                        <div>
                            <h1 className="text-5xl font-black tracking-tighter mb-2">DASHBOARD</h1>
                            <div className="flex items-center gap-3">
                                <div className="w-2 h-2 bg-green-500 rounded-full animate-ping" />
                                <p className="text-white/40 font-light tracking-wide italic">Linked as {user.email}</p>
                            </div>
                        </div>

                        <div className="flex items-center gap-4">
                            <div className="glass-card px-8 py-4 flex items-center gap-6">
                                <div className="text-right">
                                    <p className="text-[10px] text-white/30 uppercase tracking-widest font-black mb-1">Cores Available</p>
                                    <p className="text-2xl font-black text-primary-400">{user.credits}</p>
                                </div>
                                <div className="h-10 w-[1px] bg-white/10" />
                                <button className="w-10 h-10 rounded-full bg-primary-600 flex items-center justify-center hover:rotate-90 transition-transform">
                                    <span className="text-xl">+</span>
                                </button>
                            </div>
                            {user.is_admin && (
                                <button
                                    onClick={() => router.push('/admin')}
                                    className="glass-card px-6 py-4 text-purple-400 font-bold border-purple-500/20 hover:bg-purple-500/10 transition-all flex items-center gap-3 uppercase text-xs tracking-widest"
                                >
                                    🛡️ Admin
                                </button>
                            )}
                        </div>
                    </header>

                    {/* Stats Grid */}
                    <div className="grid md:grid-cols-3 gap-8 mb-16">
                        {[
                            { label: 'Active Orbits', val: '0', icon: '📡', color: 'primary' },
                            { label: 'Successful Jumps', val: '0', icon: '✨', color: 'green' },
                            { label: 'Signal Strength', val: '99%', icon: '📶', color: 'purple' }
                        ].map((stat, i) => (
                            <div key={i} className="glass-card p-8 group hover:scale-[1.02] transition-transform duration-500">
                                <div className="flex justify-between items-start mb-6">
                                    <div className="w-12 h-12 bg-white/5 rounded-2xl flex items-center justify-center text-xl border border-white/5">
                                        {stat.icon}
                                    </div>
                                    <div className="text-[10px] text-white/20 font-black uppercase tracking-[0.2em] pt-2">Operational</div>
                                </div>
                                <h3 className="text-white/40 text-xs font-black uppercase tracking-widest mb-1">{stat.label}</h3>
                                <p className="text-4xl font-black">{stat.val}</p>
                            </div>
                        ))}
                    </div>

                    {/* Content Grid */}
                    <div className="grid lg:grid-cols-12 gap-8">
                        {/* Recent Activity */}
                        <div className="lg:col-span-8 glass-card p-10 min-h-[400px] flex flex-col group">
                            <div className="flex justify-between items-center mb-10">
                                <h2 className="text-2xl font-black tracking-tight flex items-center gap-4">
                                    RECENT JUMPS
                                    <span className="px-3 py-1 bg-white/5 rounded-full text-[10px] text-white/30 font-bold uppercase tracking-widest">History</span>
                                </h2>
                                <button className="text-xs text-white/30 hover:text-white transition-colors uppercase tracking-widest font-black">Archive &rarr;</button>
                            </div>

                            <div className="flex-1 flex flex-col items-center justify-center text-center opacity-30 group-hover:opacity-50 transition-opacity">
                                <div className="text-6xl mb-6">☄️</div>
                                <p className="text-sm font-light italic mb-8">The cosmos is quiet. No active executions detected.</p>
                                <button
                                    onClick={() => router.push('/marketplace')}
                                    className="btn-warp px-10 py-4 font-black uppercase tracking-tighter"
                                >
                                    Initiate Sequence
                                </button>
                            </div>
                        </div>

                        {/* Quick Actions */}
                        <div className="lg:col-span-4 space-y-8">
                            <div className="glass-card p-8 bg-gradient-to-br from-primary-600/10 to-transparent border-primary-500/10">
                                <h2 className="text-lg font-black tracking-tight mb-8 flex items-center gap-3">
                                    QUICK LINKS
                                    <div className="h-[2px] flex-1 bg-white/5" />
                                </h2>
                                <div className="space-y-4">
                                    <button
                                        onClick={() => router.push('/credentials')}
                                        className="w-full h-16 glass-card px-6 flex items-center justify-between group hover:bg-white/5 transition-all"
                                    >
                                        <div className="flex items-center gap-4">
                                            <span className="text-xl">🔐</span>
                                            <span className="text-xs font-black uppercase tracking-widest">Credentials</span>
                                        </div>
                                        <span className="text-white/20 group-hover:translate-x-1 transition-transform">&rarr;</span>
                                    </button>
                                    <button className="w-full h-16 glass-card px-6 flex items-center justify-between group hover:bg-white/5 transition-all text-white/30">
                                        <div className="flex items-center gap-4">
                                            <span className="text-xl">💳</span>
                                            <span className="text-xs font-black uppercase tracking-widest">Subsystem Top-up</span>
                                        </div>
                                        <span className="text-white/10">&rarr;</span>
                                    </button>
                                </div>
                            </div>

                            <div className="glass-card p-8 overflow-hidden relative">
                                <div className="absolute inset-0 bg-primary-600/5 animate-pulse" />
                                <div className="relative">
                                    <h3 className="text-xs font-black uppercase tracking-widest text-primary-400 mb-2">Space Advisory</h3>
                                    <p className="text-sm text-white/60 font-light leading-relaxed">
                                        All systems nominal. Encryption layers are shielding your data from 12 parallel dimensions. 🌌
                                    </p>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </main>
        </div>
    );
}
