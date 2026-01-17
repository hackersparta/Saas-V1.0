'use client'

import Link from 'next/link'

export default function Home() {
    return (
        <div className="min-h-screen bg-gradient-to-br from-slate-900 via-blue-900 to-slate-900">
            {/* Navigation */}
            <nav className="fixed top-0 w-full bg-white/10 backdrop-blur-lg border-b border-white/10 z-50">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="flex justify-between items-center h-16">
                        <div className="flex items-center gap-2">
                            <div className="w-8 h-8 bg-gradient-to-br from-blue-500 to-blue-600 rounded-lg"></div>
                            <span className="text-white font-bold text-xl">FlowSaaS</span>
                        </div>
                        <div className="flex gap-4">
                            <Link
                                href="/login"
                                className="px-4 py-2 text-white/90 hover:text-white transition-colors"
                            >
                                Login
                            </Link>
                            <Link
                                href="/signup"
                                className="px-6 py-2 bg-gradient-to-r from-blue-500 to-blue-600 text-white rounded-lg font-medium hover:shadow-lg hover:shadow-blue-500/50 transition-all"
                            >
                                Get Started
                            </Link>
                        </div>
                    </div>
                </div>
            </nav>

            {/* Hero Section */}
            <main className="pt-32 pb-20 px-4">
                <div className="max-w-6xl mx-auto text-center">
                    {/* Badge */}
                    <div className="inline-flex items-center gap-2 px-4 py-2 bg-white/10 backdrop-blur-sm border border-white/20 rounded-full mb-8">
                        <div className="w-2 h-2 bg-green-400 rounded-full animate-pulse"></div>
                        <span className="text-sm text-white/90">Live & Ready to Automate</span>
                    </div>

                    {/* Main Heading */}
                    <h1 className="text-6xl md:text-7xl font-bold text-white mb-6 leading-tight">
                        Automate Your Workflows
                        <span className="block text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-purple-400">
                            Without Code
                        </span>
                    </h1>

                    <p className="text-xl text-white/70 mb-12 max-w-2xl mx-auto">
                        Deterministic automation templates powered by n8n. Select, connect credentials, and execute—no workflow editing required.
                    </p>

                    {/* CTA Buttons */}
                    <div className="flex gap-4 justify-center mb-20">
                        <Link
                            href="/marketplace"
                            className="group px-8 py-4 bg-gradient-to-r from-blue-500 to-blue-600 text-white rounded-xl font-semibold text-lg hover:shadow-2xl hover:shadow-blue-500/50 transition-all transform hover:scale-105"
                        >
                            Browse Templates
                            <span className="ml-2 inline-block transition-transform group-hover:translate-x-1">→</span>
                        </Link>
                        <Link
                            href="/dashboard"
                            className="px-8 py-4 bg-white/10 backdrop-blur-sm border border-white/20 text-white rounded-xl font-semibold text-lg hover:bg-white/20 transition-all"
                        >
                            View Dashboard
                        </Link>
                    </div>

                    {/* Feature Cards */}
                    <div className="grid md:grid-cols-3 gap-6 max-w-5xl mx-auto">
                        <div className="p-6 bg-white/5 backdrop-blur-sm border border-white/10 rounded-2xl hover:bg-white/10 transition-all">
                            <div className="w-12 h-12 bg-gradient-to-br from-blue-500 to-blue-600 rounded-xl mb-4 flex items-center justify-center text-2xl">
                                🔒
                            </div>
                            <h3 className="text-xl font-semibold text-white mb-2">Secure by Default</h3>
                            <p className="text-white/60">AES-256 encryption for all credentials. Your data stays protected.</p>
                        </div>

                        <div className="p-6 bg-white/5 backdrop-blur-sm border border-white/10 rounded-2xl hover:bg-white/10 transition-all">
                            <div className="w-12 h-12 bg-gradient-to-br from-purple-500 to-purple-600 rounded-xl mb-4 flex items-center justify-center text-2xl">
                                ⚡
                            </div>
                            <h3 className="text-xl font-semibold text-white mb-2">Credit-Based Execution</h3>
                            <p className="text-white/60">Fair usage model. Only pay for what you use.</p>
                        </div>

                        <div className="p-6 bg-white/5 backdrop-blur-sm border border-white/10 rounded-2xl hover:bg-white/10 transition-all">
                            <div className="w-12 h-12 bg-gradient-to-br from-green-500 to-green-600 rounded-xl mb-4 flex items-center justify-center text-2xl">
                                📊
                            </div>
                            <h3 className="text-xl font-semibold text-white mb-2">Outcome-Driven</h3>
                            <p className="text-white/60">Focus on results, not workflows. We handle the complexity.</p>
                        </div>
                    </div>
                </div>
            </main>
        </div>
    )
}
