'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import AnimatedBackground from '@/components/AnimatedBackground';
import { Button } from '@/components/ui/button';

interface Tool {
    id: string;
    name: string;
    slug: string;
    description: string;
    category: string;
    icon: string;
}

interface Template {
    id: string;
    name: string;
    description: string;
    category: string;
    is_free: boolean;
    credits_per_run: number;
}

export default function HomeClient() {
    const router = useRouter();
    const [tools, setTools] = useState<Tool[]>([]);
    const [templates, setTemplates] = useState<Template[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        // Fetch random tools
        fetch('http://localhost:8000/tools/random?limit=8')
            .then(res => res.json())
            .then(data => setTools(data))
            .catch(err => console.error('Failed to load tools:', err));

        // Fetch workflow templates
        fetch('http://localhost:8000/templates/')
            .then(res => res.json())
            .then(data => {
                setTemplates(data.slice(0, 6)); // Show 6 workflows
                setLoading(false);
            })
            .catch(err => console.error('Failed to load templates:', err));
    }, []);

    return (
        <div className="min-h-screen relative">
            <AnimatedBackground />

            {/* Hero Section */}
            <div className="relative z-10 container mx-auto px-4 pt-20 pb-12">
                <div className="text-center mb-16">
                    <h1 className="text-6xl font-bold text-white mb-6">
                        Automate Your Workflows
                        <span className="block text-blue-400">Without Code</span>
                    </h1>
                    <p className="text-xl text-slate-300 mb-8 max-w-3xl mx-auto">
                        Pre-built automation templates powered by n8n. Select, connect credentials,
                        and execute—no workflow editing required. Plus 100+ free online tools.
                    </p>
                    <div className="flex gap-4 justify-center">
                        <Button
                            size="lg"
                            onClick={() => router.push('/marketplace')}
                            className="bg-blue-600 hover:bg-blue-700 text-white px-8 py-6 text-lg"
                        >
                            Browse Workflows →
                        </Button>
                        <Button
                            size="lg"
                            variant="outline"
                            onClick={() => router.push('/tools')}
                            className="border-blue-500 text-blue-400 hover:bg-blue-950 px-8 py-6 text-lg"
                        >
                            Free Tools
                        </Button>
                    </div>
                </div>

                {/* Workflow Templates Section (Priority) */}
                <div className="mb-16">
                    <div className="flex items-center justify-between mb-8">
                        <div>
                            <h2 className="text-4xl font-bold text-white mb-2">
                                🚀 Automation Workflows
                            </h2>
                            <p className="text-slate-400">
                                Ready-to-use automation templates. Pay per execution.
                            </p>
                        </div>
                        <Button
                            onClick={() => router.push('/marketplace')}
                            variant="outline"
                            className="border-blue-500 text-blue-400 hover:bg-blue-950"
                        >
                            View All Workflows
                        </Button>
                    </div>

                    {loading ? (
                        <div className="text-center text-slate-400">Loading workflows...</div>
                    ) : (
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                            {templates.map((template) => (
                                <div
                                    key={template.id}
                                    onClick={() => router.push('/marketplace')}
                                    className="bg-gradient-to-br from-blue-900/30 to-purple-900/30 backdrop-blur-sm p-6 rounded-xl border border-blue-800/50 hover:border-blue-500 transition-all cursor-pointer group hover:scale-105"
                                >
                                    <div className="flex items-start justify-between mb-3">
                                        <h3 className="text-lg font-semibold text-white group-hover:text-blue-400 transition-colors">
                                            {template.name}
                                        </h3>
                                        {template.is_free ? (
                                            <span className="px-3 py-1 bg-green-900/30 text-green-400 rounded-full text-xs">
                                                Free
                                            </span>
                                        ) : (
                                            <span className="px-3 py-1 bg-blue-900/30 text-blue-400 rounded-full text-xs">
                                                {template.credits_per_run} credits
                                            </span>
                                        )}
                                    </div>
                                    <p className="text-sm text-slate-400 line-clamp-2 mb-3">
                                        {template.description}
                                    </p>
                                    <div className="text-xs text-blue-400">
                                        {template.category}
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </div>

                {/* Free Tools Section */}
                <div className="mb-16">
                    <div className="flex items-center justify-between mb-8">
                        <div>
                            <h2 className="text-4xl font-bold text-white mb-2">
                                🛠️ Free Online Tools
                            </h2>
                            <p className="text-slate-400">
                                100+ powerful tools for developers and creators. No signup required.
                            </p>
                        </div>
                        <Button
                            onClick={() => router.push('/tools')}
                            variant="outline"
                            className="border-slate-600 text-slate-300 hover:bg-slate-800"
                        >
                            View All Tools
                        </Button>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                        {tools.map((tool) => (
                            <div
                                key={tool.id}
                                onClick={() => router.push(`/tools/${tool.slug}`)}
                                className="bg-slate-900/50 backdrop-blur-sm p-6 rounded-xl border border-slate-800 hover:border-slate-600 transition-all cursor-pointer group hover:scale-105"
                            >
                                <div className="text-4xl mb-3">{tool.icon}</div>
                                <h3 className="text-base font-semibold text-white mb-2 group-hover:text-slate-300 transition-colors line-clamp-1">
                                    {tool.name}
                                </h3>
                                <p className="text-xs text-slate-500 line-clamp-2">
                                    {tool.description}
                                </p>
                            </div>
                        ))}
                    </div>
                </div>

                {/* Features Section */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-16">
                    <div className="text-center p-6">
                        <div className="text-5xl mb-4">⚡</div>
                        <h3 className="text-xl font-bold text-white mb-2">Instant Setup</h3>
                        <p className="text-slate-400">
                            No coding required. Connect your credentials and start automating in minutes.
                        </p>
                    </div>
                    <div className="text-center p-6">
                        <div className="text-5xl mb-4">💰</div>
                        <h3 className="text-xl font-bold text-white mb-2">Pay Per Use</h3>
                        <p className="text-slate-400">
                            Only pay for what you use. Credit-based system with transparent pricing.
                        </p>
                    </div>
                    <div className="text-center p-6">
                        <div className="text-5xl mb-4">🎯</div>
                        <h3 className="text-xl font-bold text-white mb-2">100% Free Tools</h3>
                        <p className="text-slate-400">
                            Access powerful online tools completely free. No limits, no signup.
                        </p>
                    </div>
                </div>
            </div>

            {/* Footer */}
            <footer className="relative z-10 border-t border-slate-800 bg-slate-950/80 backdrop-blur-sm py-8">
                <div className="container mx-auto px-4 text-center text-slate-400">
                    <p>© 2026 FlowSaaS. Automate smarter, not harder.</p>
                </div>
            </footer>
        </div>
    );
}
