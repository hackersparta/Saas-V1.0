'use client'

import Link from 'next/link'
import { useEffect, useState } from 'react'
import { NodeGraph } from '@/components/visuals/NodeGraph'
import { BentoGrid } from '@/components/visuals/BentoGrid'
import { TemplateGrid } from '@/components/TemplateGrid'

export default function Home() {
    const [scrolled, setScrolled] = useState(false)

    useEffect(() => {
        const handleScroll = () => setScrolled(window.scrollY > 20)
        window.addEventListener('scroll', handleScroll)
        return () => window.removeEventListener('scroll', handleScroll)
    }, [])

    return (
        <div className="min-h-screen text-white selection:bg-blue-500/30 overflow-x-hidden font-sans">
            <div className="fixed inset-0 bg-[#020617] -z-50" />
            <NodeGraph />

            {/* Navigation */}
            <nav className={`fixed top-0 w-full z-50 transition-all duration-300 ${scrolled ? 'bg-[#020617]/80 backdrop-blur-md border-b border-white/5 py-3' : 'bg-transparent py-6'}`}>
                <div className="max-w-7xl mx-auto px-6 flex justify-between items-center">
                    <div className="flex items-center gap-2">
                        <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center font-bold text-sm">F</div>
                        <span className="text-xl font-bold tracking-tight">FlowSaaS</span>
                    </div>
                    <div className="hidden md:flex items-center gap-8 text-sm font-medium text-white/60">
                        <Link href="/marketplace" className="hover:text-white transition-colors">Marketplace</Link>
                        <Link href="/pricing" className="hover:text-white transition-colors">Pricing</Link>
                        <Link href="/login" className="hover:text-white transition-colors">Login</Link>
                        <Link href="/signup" className="px-4 py-2 bg-white text-black rounded-lg font-bold hover:bg-gray-200 transition-colors">
                            Get Started
                        </Link>
                    </div>
                </div>
            </nav>

            <main>
                {/* Cinematic Hero */}
                <section className="relative h-screen flex flex-col justify-center items-center text-center px-6 pt-20">
                    <div className="inline-flex items-center gap-2 px-3 py-1 bg-white/5 border border-white/10 rounded-full mb-8 backdrop-blur-sm animate-fade-in-up">
                        <span className="w-2 h-2 rounded-full bg-blue-500 animate-pulse" />
                        <span className="text-xs font-semibold tracking-wide text-blue-200">v2.0 Now Available</span>
                    </div>

                    <h1 className="text-6xl md:text-8xl font-bold tracking-tight mb-6 max-w-4xl mx-auto leading-none animate-fade-in-up [animation-delay:100ms]">
                        Automate Your <br />
                        <span className="text-transparent bg-clip-text bg-gradient-to-b from-white to-white/40">
                            Business Reality
                        </span>
                    </h1>

                    <p className="text-xl text-white/50 mb-10 max-w-xl mx-auto leading-relaxed animate-fade-in-up [animation-delay:200ms]">
                        The ultimate Micro-SaaS platform for business automation. Deploy AI agents, scrape data, and orchestrate deterministic workflows in seconds.
                    </p>

                    <div className="flex gap-4 animate-fade-in-up [animation-delay:300ms]">
                        <Link href="/signup" className="px-8 py-4 bg-blue-600 hover:bg-blue-500 text-white rounded-xl font-bold transition-all hover:scale-105 shadow-[0_0_40px_-10px_rgba(37,99,235,0.5)]">
                            Start Building Free
                        </Link>
                        <Link href="/marketplace" className="px-8 py-4 bg-white/5 hover:bg-white/10 text-white rounded-xl font-bold border border-white/10 backdrop-blur-sm transition-all">
                            Browse Templates
                        </Link>
                    </div>
                </section>

                {/* Workflows Listing (Moved UP) */}
                <section className="py-20 px-6 bg-[#020617]/50 backdrop-blur-sm border-t border-b border-white/5">
                    <div className="max-w-7xl mx-auto">
                        <div className="flex justify-between items-end mb-12">
                            <div>
                                <h2 className="text-3xl font-bold mb-2">Community Templates</h2>
                                <p className="text-white/50">Clone top-performing workflows in one click.</p>
                            </div>
                            <Link href="/marketplace" className="text-blue-400 font-medium hover:text-blue-300">View All →</Link>
                        </div>

                        <TemplateGrid />
                    </div>
                </section>

                {/* Bento Grid Features (Moved DOWN) */}
                <section className="py-32 px-6">
                    <div className="max-w-7xl mx-auto mb-16 text-center">
                        <h2 className="text-4xl font-bold mb-4">Engineered for Scale</h2>
                        <p className="text-white/50">Everything you need to build production-grade automations.</p>
                    </div>
                    <BentoGrid />
                </section>

            </main>

            <footer className="border-t border-white/5 bg-[#020617] py-12 px-6 text-center text-white/30 text-sm">
                <p>&copy; 2026 FlowSaaS. Built for the future.</p>
            </footer>
        </div>
    )
}
