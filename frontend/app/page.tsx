'use client'

import Link from 'next/link'
import { useEffect, useState } from 'react'

export default function Home() {
    const [scrolled, setScrolled] = useState(false)

    useEffect(() => {
        const handleScroll = () => setScrolled(window.scrollY > 20)
        window.addEventListener('scroll', handleScroll)
        return () => window.removeEventListener('scroll', handleScroll)
    }, [])

    return (
        <div className="min-h-screen text-white selection:bg-primary-500/30">
            {/* Background Layers */}
            <div className="space-bg" />
            <div className="stars" />

            {/* Animated Cosmic Elements */}
            <div className="fixed top-1/4 left-1/4 w-96 h-96 bg-primary-600/20 rounded-full blur-[128px] animate-pulse-slow pointer-events-none" />
            <div className="fixed bottom-1/4 right-1/4 w-[500px] h-[500px] bg-purple-600/10 rounded-full blur-[128px] animate-pulse-slow pointer-events-none delay-1000" />

            {/* Navigation */}
            <nav className={`fixed top-0 w-full z-50 transition-all duration-500 ${scrolled ? 'bg-space-black/80 backdrop-blur-xl border-b border-white/10 py-3' : 'bg-transparent py-6'}`}>
                <div className="max-w-7xl mx-auto px-6 lg:px-8">
                    <div className="flex justify-between items-center">
                        <div className="flex items-center gap-3 group cursor-pointer">
                            <div className="relative w-10 h-10">
                                <div className="absolute inset-0 bg-primary-500 rounded-lg rotate-45 group-hover:rotate-90 transition-transform duration-500" />
                                <div className="absolute inset-0 bg-white/20 rounded-lg rotate-45 group-hover:rotate-0 transition-transform duration-500 backdrop-blur-sm" />
                                <span className="absolute inset-0 flex items-center justify-center font-bold text-lg">F</span>
                            </div>
                            <span className="text-2xl font-black tracking-tighter bg-clip-text text-transparent bg-gradient-to-r from-white via-white to-white/50">
                                FLOWSAAS
                            </span>
                        </div>
                        <div className="hidden md:flex items-center gap-8 text-sm font-medium text-white/70">
                            <Link href="/marketplace" className="hover:text-primary-400 transition-colors">Marketplace</Link>
                            <Link href="/dashboard" className="hover:text-primary-400 transition-colors">Dashboard</Link>
                            <div className="h-4 w-[1px] bg-white/10" />
                            <Link href="/login" className="hover:text-white transition-colors">Login</Link>
                            <Link href="/signup" className="btn-warp px-6 py-2 text-sm">
                                Launch App
                            </Link>
                        </div>
                    </div>
                </div>
            </nav>

            <main className="relative pt-44 pb-32 px-6 overflow-hidden">
                <div className="max-w-7xl mx-auto">
                    <div className="grid lg:grid-cols-2 gap-16 items-center">
                        {/* Hero Content */}
                        <div className="text-left z-10">
                            <div className="inline-flex items-center gap-3 px-4 py-2 bg-white/5 backdrop-blur-md border border-white/10 rounded-full mb-8 animate-float">
                                <span className="relative flex h-2 w-2">
                                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-primary-400 opacity-75"></span>
                                    <span className="relative inline-flex rounded-full h-2 w-2 bg-primary-500"></span>
                                </span>
                                <span className="text-xs font-bold tracking-widest uppercase text-primary-400">System Online</span>
                            </div>

                            <h1 className="text-6xl md:text-8xl font-black mb-8 leading-[0.9] tracking-tighter">
                                BEYOND <br />
                                <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary-400 via-purple-400 to-pink-400 animate-glow">
                                    AUTOMATION
                                </span>
                            </h1>

                            <p className="text-xl text-white/60 mb-12 max-w-lg leading-relaxed font-light">
                                Orchestrate complex workflows with cosmic precision. No code. No limits. Just pure deterministic power.
                            </p>

                            <div className="flex flex-wrap gap-6">
                                <Link href="/marketplace" className="btn-warp group flex items-center gap-3">
                                    Explore Templates
                                    <svg className="w-5 h-5 group-hover:translate-x-1 transition-transform" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7l5 5m0 0l-5 5m5-5H6" />
                                    </svg>
                                </Link>
                                <Link href="/dashboard" className="px-8 py-3 bg-white/5 hover:bg-white/10 backdrop-blur-md border border-white/10 rounded-xl transition-all font-bold flex items-center gap-3">
                                    Open Dashboard
                                </Link>
                            </div>
                        </div>

                        {/* Hero Visual */}
                        <div className="relative lg:block hidden">
                            <div className="relative w-full aspect-square max-w-lg mx-auto">
                                {/* Orbiting Elements */}
                                <div className="absolute inset-0 border border-white/5 rounded-full animate-orbit" />
                                <div className="absolute inset-10 border border-white/5 rounded-full animate-orbit [animation-duration:15s] [animation-direction:reverse]" />
                                <div className="absolute inset-20 border border-white/5 rounded-full animate-orbit [animation-duration:25s]" />

                                {/* Center "Planet" */}
                                <div className="absolute inset-[25%] bg-gradient-to-br from-primary-600 to-purple-800 rounded-full shadow-[0_0_100px_rgba(14,165,233,0.3)] flex items-center justify-center animate-float overflow-hidden">
                                    <div className="absolute inset-0 bg-space-stars opacity-30 mix-blend-overlay" />
                                    <div className="text-6xl">🌌</div>
                                </div>

                                {/* Floating Feature Badges */}
                                <div className="absolute top-0 right-0 p-4 glass-card animate-float [animation-delay:1s]">
                                    <span className="text-2xl">⚡</span>
                                </div>
                                <div className="absolute bottom-10 left-0 p-4 glass-card animate-float [animation-delay:2s]">
                                    <span className="text-2xl">🔒</span>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Features Section */}
                    <div className="mt-40 grid md:grid-cols-3 gap-8">
                        {[
                            { title: 'Secure Orbit', desc: 'Enterprise-grade encryption for every credential.', icon: '🔒' },
                            { title: 'Warp Speed', desc: 'Execute complex automations in milliseconds.', icon: '⚡' },
                            { title: 'Full Control', desc: 'Outcome-driven design with zero leak risk.', icon: '📊' }
                        ].map((feat, i) => (
                            <div key={i} className="glass-card p-10 group hover:bg-white/[0.07] transition-all duration-500 hover:-translate-y-2">
                                <div className="w-16 h-16 bg-primary-500/10 rounded-2xl flex items-center justify-center text-3xl mb-8 group-hover:scale-110 transition-transform">
                                    {feat.icon}
                                </div>
                                <h3 className="text-2xl font-bold mb-4 tracking-tight">{feat.title}</h3>
                                <p className="text-white/50 leading-relaxed font-light">{feat.desc}</p>
                            </div>
                        ))}
                    </div>
                </div>
            </main>

            {/* Footer */}
            <footer className="border-t border-white/5 py-12 px-6">
                <div className="max-w-7xl mx-auto flex flex-col md:flex-row justify-between items-center gap-8">
                    <div className="flex items-center gap-3 opacity-50">
                        <div className="w-6 h-6 bg-white rounded flex items-center justify-center text-[10px] text-black font-bold">F</div>
                        <span className="text-sm font-bold tracking-tighter uppercase">FLOWSAAS</span>
                    </div>
                    <p className="text-white/30 text-xs tracking-widest uppercase">
                        &copy; 2026 FlowSaaS &bull; The Future of Automation
                    </p>
                </div>
            </footer>
        </div>
    )
}
