'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from "@/components/ui/button";
import Link from 'next/link';

export default function AdminDashboard() {
    const router = useRouter();
    const [user, setUser] = useState<any>(null);
    const [stats, setStats] = useState({
        totalTemplates: 0,
        activeTemplates: 0,
        inactiveTemplates: 0
    });
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const token = localStorage.getItem('token');
        if (!token) {
            router.push('/login');
            return;
        }

        const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000';
        // Check if user is admin
        fetch(`${API_URL}/auth/me`, {
            headers: { 'Authorization': `Bearer ${token}` }
        })
            .then(res => {
                if (!res.ok) throw new Error('Unauthorized');
                return res.json();
            })
            .then(data => {
                if (!data.is_admin) {
                    router.push('/dashboard');
                    return;
                }
                setUser(data);
                loadStats(token);
            })
            .catch(() => {
                localStorage.removeItem('token');
                router.push('/login');
            });
    }, [router]);

    const loadStats = async (token: string) => {
        try {
            const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000';
            const res = await fetch(`${API_URL}/admin/stats`, {
                headers: { 'Authorization': `Bearer ${token}` }
            });
            const templates = await res.json();

            setStats({
                totalTemplates: templates.length,
                activeTemplates: templates.filter((t: any) => t.is_active).length,
                inactiveTemplates: templates.filter((t: any) => !t.is_active).length
            });
        } catch (error) {
            console.error('Failed to load stats:', error);
        } finally {
            setLoading(false);
        }
    };

    if (loading || !user) {
        return (
            <div className="min-h-screen relative flex items-center justify-center">
                <div className="space-bg" />
                <div className="stars" />
                <div className="flex flex-col items-center gap-6">
                    <div className="w-16 h-16 border-4 border-primary-500/20 border-t-primary-500 rounded-full animate-spin" />
                    <p className="text-primary-400 font-black tracking-[0.3em] uppercase text-xs">Accessing Command Core</p>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen relative text-white selection:bg-purple-500/30">
            <div className="space-bg" />
            <div className="stars" />

            {/* Admin Sidebar/Topline Bar UI */}
            <nav className="fixed top-0 left-0 right-0 h-24 bg-white/[0.02] backdrop-blur-3xl border-b border-white/5 flex items-center px-10 z-50">
                <div className="max-w-7xl mx-auto w-full flex justify-between items-center">
                    <div className="flex items-center gap-6">
                        <Link href="/" className="w-12 h-12 bg-purple-600 rounded-2xl flex items-center justify-center font-black text-2xl shadow-lg shadow-purple-500/20">A</Link>
                        <div>
                            <h1 className="text-xl font-black tracking-tighter uppercase mb-0.5">ADMIN COMMAND PANEL</h1>
                            <p className="text-[10px] text-purple-400 font-bold tracking-widest uppercase opacity-60">System Version 0.1.0-ALPHA</p>
                        </div>
                    </div>
                    <div className="flex items-center gap-6">
                        <button
                            onClick={() => router.push('/dashboard')}
                            className="text-xs font-black uppercase tracking-widest text-white/40 hover:text-white transition-colors"
                        >
                            &larr; Switch to Base
                        </button>
                        <div className="h-8 w-[1px] bg-white/10" />
                        <button
                            onClick={() => { localStorage.removeItem('token'); router.push('/login'); }}
                            className="w-10 h-10 rounded-full bg-white/5 flex items-center justify-center hover:bg-red-500/20 hover:text-red-400 transition-colors"
                        >
                            🚪
                        </button>
                    </div>
                </div>
            </nav>

            <main className="pt-40 pb-20 p-10 lg:p-16">
                <div className="max-w-7xl mx-auto">

                    {/* Level Banner */}
                    <div className="glass-card mb-16 p-8 border-purple-500/10 bg-gradient-to-r from-purple-900/10 to-transparent flex items-center justify-between">
                        <div className="flex items-center gap-6">
                            <div className="w-14 h-14 bg-purple-500/20 rounded-full flex items-center justify-center text-2xl border border-purple-500/30">🛡️</div>
                            <div>
                                <h2 className="text-2xl font-black tracking-tight uppercase">System Operator Identified</h2>
                                <p className="text-white/40 font-light italic">Authenticated as {user.email}</p>
                            </div>
                        </div>
                        <div className="text-right">
                            <p className="text-[10px] font-black uppercase tracking-[0.2em] text-purple-400 mb-1">Status</p>
                            <div className="inline-flex items-center gap-2 px-3 py-1 bg-green-500/10 border border-green-500/20 rounded-full text-[10px] text-green-400 font-bold uppercase tracking-widest">
                                <span className="w-1.5 h-1.5 bg-green-500 rounded-full animate-pulse" />
                                Fully Operational
                            </div>
                        </div>
                    </div>

                    {/* Statistics Cards */}
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-16">
                        {[
                            { label: 'Total Deployments', val: stats.totalTemplates, color: 'blue', icon: '📦' },
                            { label: 'Active Signals', val: stats.activeTemplates, color: 'green', icon: '📡' },
                            { label: 'Standby Mode', val: stats.inactiveTemplates, color: 'slate', icon: '💤' }
                        ].map((s, i) => (
                            <div key={i} className="glass-card p-10 transform hover:-translate-y-2 transition-transform duration-500 group">
                                <div className="flex justify-between items-start mb-8">
                                    <div className="w-12 h-12 bg-white/5 rounded-2xl flex items-center justify-center text-xl border border-white/5 group-hover:scale-110 transition-transform">{s.icon}</div>
                                    <div className="text-[10px] font-black uppercase tracking-widest opacity-20 group-hover:opacity-40 transition-opacity leading-none pt-2">Telemetry</div>
                                </div>
                                <h3 className="text-xs font-black uppercase tracking-[0.2em] text-white/30 mb-2">{s.label}</h3>
                                <p className="text-5xl font-black tracking-tighter">{s.val}</p>
                            </div>
                        ))}
                    </div>

                    {/* Quick Actions Grid */}
                    <h3 className="text-[10px] font-black uppercase tracking-[0.3em] text-white/20 mb-8 ml-1">Command Procedures</h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                        <div
                            className="glass-card p-10 group hover:bg-purple-900/10 transition-all cursor-pointer border-purple-500/5 hover:border-purple-500/20"
                            onClick={() => router.push('/admin/templates/import')}
                        >
                            <div className="flex justify-between items-start mb-16">
                                <div className="w-16 h-16 bg-purple-600/20 text-purple-400 rounded-2xl flex items-center justify-center text-3xl border border-purple-500/20 group-hover:rotate-6 transition-transform">📤</div>
                                <span className="text-purple-400/50 group-hover:translate-x-2 transition-transform text-2xl">&rarr;</span>
                            </div>
                            <h2 className="text-3xl font-black tracking-tighter uppercase mb-4">Initialize Manifest</h2>
                            <p className="text-white/40 font-light leading-relaxed max-w-sm italic">
                                Process and upload new automation template configurations to the central repository.
                            </p>
                        </div>

                        <div
                            className="glass-card p-10 group hover:bg-purple-900/10 transition-all cursor-pointer border-purple-500/5 hover:border-purple-500/20"
                            onClick={() => router.push('/admin/templates/generate')}
                        >
                            <div className="flex justify-between items-start mb-16">
                                <div className="w-16 h-16 bg-pink-600/20 text-pink-400 rounded-2xl flex items-center justify-center text-3xl border border-pink-500/20 group-hover:rotate-6 transition-transform">🧠</div>
                                <span className="text-pink-400/50 group-hover:translate-x-2 transition-transform text-2xl">&rarr;</span>
                            </div>
                            <h2 className="text-3xl font-black tracking-tighter uppercase mb-4">AI Architect</h2>
                            <p className="text-white/40 font-light leading-relaxed max-w-sm italic">
                                Generate complex workflow structures using neural interface protocols.
                            </p>
                        </div>

                        <div
                            className="glass-card p-10 group hover:bg-blue-900/10 transition-all cursor-pointer border-blue-500/5 hover:border-blue-500/20"
                            onClick={() => router.push('/admin/templates')}
                        >
                            <div className="flex justify-between items-start mb-16">
                                <div className="w-16 h-16 bg-blue-600/20 text-blue-400 rounded-2xl flex items-center justify-center text-3xl border border-blue-500/20 group-hover:-rotate-6 transition-transform">📋</div>
                                <span className="text-blue-400/50 group-hover:translate-x-2 transition-transform text-2xl">&rarr;</span>
                            </div>
                            <h2 className="text-3xl font-black tracking-tighter uppercase mb-4">Orchestrate Fleet</h2>
                            <p className="text-white/40 font-light leading-relaxed max-w-sm italic">
                                Manage existing signals, toggle activation states, and purge outdated sequences from the grid.
                            </p>
                        </div>
                    </div>

                </div>
            </main>

            {/* Bottom Admin Signature */}
            <div className="fixed bottom-10 right-10 flex flex-col items-end gap-2 pointer-events-none opacity-20">
                <div className="h-[1px] w-20 bg-white/40" />
                <p className="text-[10px] font-black uppercase tracking-[0.5em] text-white">SECURE_ADMIN_PORTAL</p>
            </div>
        </div>
    );
}
