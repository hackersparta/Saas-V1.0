'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';

export default function AIArchitectPage() {
    const router = useRouter();
    const [prompt, setPrompt] = useState('');
    const [loading, setLoading] = useState(false);
    const [result, setResult] = useState<any>(null);
    const [error, setError] = useState('');

    const handleGenerate = async () => {
        if (!prompt.trim()) return;

        setLoading(true);
        setError('');
        setResult(null);

        try {
            const token = localStorage.getItem('token');
            const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000';
            const res = await fetch(`${API_URL}/admin/templates/generate`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                },
                body: JSON.stringify({ prompt })
            });

            if (!res.ok) {
                const data = await res.json();
                throw new Error(data.detail || 'Generation failed');
            }

            const data = await res.json();
            setResult(data);
        } catch (err: any) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    };

    const handleProceedToImport = () => {
        // Store result in local storage or pass via query params to the import page
        // For simplicity, we'll copy to clipboard or just show the JSON
        if (result) {
            localStorage.setItem('ai_generated_template', JSON.stringify(result));
            router.push('/admin/templates/import?source=ai');
        }
    };

    return (
        <div className="min-h-screen relative text-white selection:bg-purple-500/30">
            <div className="space-bg" />
            <div className="stars" />

            {/* Nav */}
            <nav className="fixed top-0 left-0 right-0 h-24 bg-white/[0.02] backdrop-blur-3xl border-b border-white/5 flex items-center px-10 z-50">
                <div className="max-w-7xl mx-auto w-full flex justify-between items-center">
                    <div className="flex items-center gap-6">
                        <Link href="/admin" className="w-12 h-12 bg-purple-600 rounded-2xl flex items-center justify-center font-black text-2xl shadow-lg shadow-purple-500/20">A</Link>
                        <div>
                            <h1 className="text-xl font-black tracking-tighter uppercase mb-0.5">AI ARCHITECT</h1>
                            <p className="text-[10px] text-purple-400 font-bold tracking-widest uppercase opacity-60">Neural Interface Active</p>
                        </div>
                    </div>
                    <button
                        onClick={() => router.push('/admin')}
                        className="text-xs font-black uppercase tracking-widest text-white/40 hover:text-white transition-colors"
                    >
                        ESC &larr;
                    </button>
                </div>
            </nav>

            <main className="pt-40 pb-20 p-10 lg:p-16">
                <div className="max-w-4xl mx-auto">

                    {/* Input Section */}
                    <div className="glass-card p-10 mb-10 border-purple-500/20 bg-purple-900/5">
                        <h2 className="text-2xl font-black tracking-tighter uppercase mb-6 flex items-center gap-4">
                            <span className="w-8 h-8 rounded-full bg-purple-500 flex items-center justify-center text-sm">1</span>
                            Describe Objective
                        </h2>

                        <textarea
                            value={prompt}
                            onChange={(e) => setPrompt(e.target.value)}
                            placeholder="e.g., Create a workflow that listens for a webhook, summarizes the payload using an AI Agent, and sends the summary to Slack."
                            className="w-full h-40 bg-black/40 border border-white/10 rounded-xl p-6 text-lg placeholder:text-white/20 focus:outline-none focus:border-purple-500 focus:ring-1 focus:ring-purple-500 transition-all resize-none"
                        />

                        <div className="flex justify-end mt-6">
                            <button
                                onClick={handleGenerate}
                                disabled={loading || !prompt.trim()}
                                className={`
                                    btn-warp px-8 py-4 rounded-xl font-bold uppercase tracking-widest flex items-center gap-3
                                    ${loading ? 'opacity-50 cursor-not-allowed' : ''}
                                `}
                            >
                                {loading ? (
                                    <>
                                        <span className="w-4 h-4 border-2 border-white/20 border-t-white rounded-full animate-spin" />
                                        Constructing...
                                    </>
                                ) : (
                                    <>
                                        Generate Logic
                                        <span>⚡</span>
                                    </>
                                )}
                            </button>
                        </div>

                        {error && (
                            <div className="mt-6 p-4 bg-red-500/10 border border-red-500/20 rounded-xl text-red-400 text-sm font-mono">
                                ERROR: {error}
                            </div>
                        )}
                    </div>

                    {/* Result Section */}
                    {result && (
                        <div className="glass-card p-10 border-green-500/20 bg-green-900/5 animate-in fade-in slide-in-from-bottom-10 duration-700">
                            <h2 className="text-2xl font-black tracking-tighter uppercase mb-6 flex items-center gap-4">
                                <span className="w-8 h-8 rounded-full bg-green-500 flex items-center justify-center text-sm">2</span>
                                Blueprint Generated
                            </h2>

                            <div className="grid grid-cols-2 gap-8 mb-8">
                                <div>
                                    <h3 className="text-xs font-black uppercase tracking-widest text-white/40 mb-3">Workflow Nodes</h3>
                                    <div className="p-4 bg-black/40 rounded-xl border border-white/10 h-64 overflow-y-auto font-mono text-xs text-green-400">
                                        <pre>{JSON.stringify(result.workflow, null, 2)}</pre>
                                    </div>
                                </div>
                                <div>
                                    <h3 className="text-xs font-black uppercase tracking-widest text-white/40 mb-3">Input Schema</h3>
                                    <div className="p-4 bg-black/40 rounded-xl border border-white/10 h-64 overflow-y-auto font-mono text-xs text-blue-400">
                                        <pre>{JSON.stringify(result.input_schema, null, 2)}</pre>
                                    </div>
                                </div>
                            </div>

                            <div className="flex justify-end gap-6">
                                <button
                                    onClick={() => setResult(null)}
                                    className="px-6 py-3 rounded-xl font-bold uppercase tracking-widest text-white/40 hover:text-white hover:bg-white/5 transition-all text-xs"
                                >
                                    Discard
                                </button>
                                <button
                                    onClick={handleProceedToImport}
                                    className="px-8 py-3 bg-green-600 hover:bg-green-500 text-white rounded-xl font-bold uppercase tracking-widest shadow-lg shadow-green-500/20 transition-all text-xs"
                                >
                                    Proceed to Deployment &rarr;
                                </button>
                            </div>
                        </div>
                    )}

                </div>
            </main>
        </div>
    );
}
