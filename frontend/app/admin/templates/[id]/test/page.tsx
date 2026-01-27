'use client';

import { useEffect, useState } from 'react';
import { useRouter, useParams } from 'next/navigation';
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import Link from 'next/link';

export default function TestTemplate() {
    const router = useRouter();
    const { id } = useParams();
    const [template, setTemplate] = useState<any>(null);
    const [inputSchema, setInputSchema] = useState<any[]>([]);
    const [testData, setTestData] = useState<any>({});
    const [loading, setLoading] = useState(true);
    const [testing, setTesting] = useState(false);
    const [result, setResult] = useState<any>(null);
    const [error, setError] = useState('');

    useEffect(() => {
        const loadTemplate = async () => {
            const token = localStorage.getItem('token');
            const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000';
            try {
                const res = await fetch(`${API_URL}/admin/templates/${id}`, {
                    headers: { 'Authorization': `Bearer ${token}` }
                });
                if (!res.ok) throw new Error('Template not found');
                const data = await res.json();
                setTemplate(data);

                try {
                    const schema = JSON.parse(data.input_schema || '[]');
                    setInputSchema(Array.isArray(schema) ? schema : []);
                    const initialData: any = {};
                    (Array.isArray(schema) ? schema : []).forEach((field: any) => {
                        initialData[field.label] = '';
                    });
                    setTestData(initialData);
                } catch (e) {
                    console.error('Invalid schema JSON');
                }
            } catch (err: any) {
                setError(err.message);
            } finally {
                setLoading(false);
            }
        };

        loadTemplate();
    }, [id]);

    const handleRunTest = async () => {
        setTesting(true);
        setError('');
        setResult(null);
        const token = localStorage.getItem('token');
        const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000';
        try {
            const res = await fetch(`${API_URL}/admin/templates/${id}/test`, {
                method: 'POST',
                headers: {
                    'Authorization': `Bearer ${token}`,
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({
                    template_id: id,
                    test_data: testData
                })
            });
            const data = await res.json();
            if (!data.success) {
                setError(data.error || 'Execution failed');
            }
            setResult(data);
        } catch (err: any) {
            setError(err.message);
        } finally {
            setTesting(false);
        }
    };

    const handleActivate = async () => {
        const token = localStorage.getItem('token');
        const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000';
        try {
            const res = await fetch(`${API_URL}/admin/templates/${id}/activate`, {
                method: 'POST',
                headers: { 'Authorization': `Bearer ${token}` }
            });
            if (res.ok) {
                router.push('/admin/templates');
            } else {
                const data = await res.json();
                setError(data.detail || 'Activation failed');
            }
        } catch (err: any) {
            setError(err.message);
        }
    };

    if (loading) return (
        <div className="min-h-screen relative flex items-center justify-center">
            <div className="space-bg" />
            <div className="stars" />
            <div className="flex flex-col items-center gap-6">
                <div className="w-16 h-16 border-4 border-primary-500/20 border-t-primary-500 rounded-full animate-spin" />
                <p className="text-primary-400 font-black tracking-[0.3em] uppercase text-xs">Calibrating Transponder</p>
            </div>
        </div>
    );

    return (
        <div className="min-h-screen relative text-white selection:bg-purple-500/30 font-mono">
            <div className="space-bg" />
            <div className="stars" />

            <nav className="fixed top-0 left-0 right-0 h-20 bg-white/[0.02] backdrop-blur-3xl border-b border-white/5 flex items-center px-10 z-50">
                <div className="max-w-7xl mx-auto w-full flex justify-between items-center">
                    <div className="flex items-center gap-4">
                        <Link href="/admin" className="w-10 h-10 bg-purple-600 rounded-xl flex items-center justify-center font-black text-lg font-sans">A</Link>
                        <h1 className="text-xl font-black tracking-tighter uppercase font-sans">SYSTEM EVALUATION</h1>
                    </div>
                    <button
                        onClick={() => router.push(`/admin/templates/${id}/edit`)}
                        className="text-[10px] font-black uppercase tracking-widest text-white/40 hover:text-white transition-colors"
                    >
                        &larr; Return to Core
                    </button>
                </div>
            </nav>

            <main className="pt-32 p-10 lg:p-16">
                <div className="max-w-7xl mx-auto">
                    <div className="mb-12 flex items-center justify-between">
                        <div>
                            <div className="flex items-center gap-4 mb-2">
                                <h2 className="text-4xl font-black tracking-tight uppercase font-sans">{template.name}</h2>
                                <div className="px-3 py-1 bg-primary-500/10 border border-primary-500/20 rounded-full text-[10px] font-black text-primary-400 uppercase tracking-widest">
                                    LAB_STAGE
                                </div>
                            </div>
                            <p className="text-white/30 text-xs italic">Simulate execution environment and verify signal integrity.</p>
                        </div>
                    </div>

                    <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
                        {/* Simulation controls */}
                        <div className="lg:col-span-5 space-y-10">
                            <section className="glass-card p-10 relative overflow-hidden">
                                <h3 className="text-[10px] font-black uppercase tracking-[0.3em] text-white/20 mb-8 border-b border-white/5 pb-4 font-sans">INJECTION PARAMETERS</h3>

                                {inputSchema.length > 0 ? (
                                    <div className="space-y-8">
                                        {inputSchema.map((field: any) => (
                                            <div key={field.id} className="space-y-4">
                                                <label className="text-[10px] font-black uppercase tracking-widest text-white/30 ml-1">{field.label}</label>
                                                <Input
                                                    type={field.type === 'password' ? 'password' : 'text'}
                                                    value={testData[field.label] || ''}
                                                    onChange={(e) => setTestData({ ...testData, [field.label]: e.target.value })}
                                                    className="bg-white/5 border-white/10 h-14 px-6 focus:bg-white/10 focus:border-purple-500 transition-all outline-none font-mono text-sm"
                                                    placeholder={`0x_${field.label.toUpperCase()}`}
                                                />
                                            </div>
                                        ))}
                                        <button
                                            className="btn-warp w-full py-6 text-lg font-black uppercase tracking-widest rounded-2xl shadow-purple-500/20 mt-4 h-20"
                                            onClick={handleRunTest}
                                            disabled={testing}
                                        >
                                            {testing ? 'TRANSMITTING...' : 'INITIATE_TEST_RUN'}
                                        </button>
                                    </div>
                                ) : (
                                    <div className="text-center py-20 bg-black/20 rounded-3xl border border-white/5">
                                        <p className="text-white/20 text-xs italic mb-8 font-sans">No external hooks detected in this manifest.</p>
                                        <button
                                            className="px-8 py-3 bg-white/5 border border-white/10 rounded-xl text-[10px] font-black uppercase tracking-widest hover:bg-white/10 transition-all font-sans"
                                            onClick={() => router.push(`/admin/templates/${id}/edit`)}
                                        >
                                            CONFIGURE_HOOKS
                                        </button>
                                    </div>
                                )}
                            </section>

                            {error && (
                                <div className="bg-red-500/10 border border-red-500/20 rounded-3xl p-8 text-red-400 text-xs font-black uppercase tracking-widest flex items-center gap-6 animate-pulse font-sans">
                                    <span className="text-3xl">⚠️</span>
                                    <div>CRITICAL_FAILURE: {error}</div>
                                </div>
                            )}

                            {result?.success && !template.is_active && (
                                <section className="glass-card p-10 bg-green-500/5 border-green-500/20 animate-in zoom-in-95 duration-500">
                                    <h3 className="text-[10px] font-black uppercase tracking-[0.3em] text-green-500/40 mb-6 font-sans">VALIDATION_SUCCESS</h3>
                                    <p className="text-xs text-white/40 mb-8 font-sans leading-relaxed">System integrity verified. The manifest is prepared for global deployment across the grid.</p>
                                    <button
                                        className="w-full py-4 bg-green-600 text-white font-black uppercase tracking-widest rounded-xl hover:bg-green-500 transition-all shadow-lg shadow-green-950/40"
                                        onClick={handleActivate}
                                    >
                                        DEPLOY_TO_FLEET 🚀
                                    </button>
                                </section>
                            )}
                        </div>

                        {/* Terminal view */}
                        <div className="lg:col-span-7">
                            <section className="glass-card h-full flex flex-col overflow-hidden border-white/10 min-h-[600px]">
                                <div className="bg-white/5 px-6 py-4 border-b border-white/5 flex items-center justify-between">
                                    <div className="flex gap-2">
                                        <div className="w-2.5 h-2.5 rounded-full bg-red-500/40"></div>
                                        <div className="w-2.5 h-2.5 rounded-full bg-amber-500/40"></div>
                                        <div className="w-2.5 h-2.5 rounded-full bg-green-500/40"></div>
                                    </div>
                                    <div className="text-[9px] font-black uppercase tracking-[0.3em] text-white/20 font-sans">EVALUATION_LOG_v4.2</div>
                                </div>

                                <div className="flex-1 p-8 font-mono text-xs leading-relaxed overflow-auto bg-black/40 custom-scrollbar">
                                    {testing ? (
                                        <div className="space-y-2">
                                            <div className="text-purple-400">[{new Date().toLocaleTimeString()}] INITIATING_STREAM...</div>
                                            <div className="text-white/40 italic">Scanning remote engine node...</div>
                                            <div className="text-white/40 italic">Injecting manifest variables...</div>
                                            <div className="text-white/40 italic">awaiting_response_from_n8n_core...</div>
                                            <div className="w-full h-1 bg-white/5 rounded-full overflow-hidden mt-8">
                                                <div className="h-full bg-purple-500 w-1/3 animate-[loading_2s_ease-in-out_infinite]"></div>
                                            </div>
                                        </div>
                                    ) : result ? (
                                        <div className="space-y-6">
                                            <div className="flex items-center justify-between border-b border-white/5 pb-4">
                                                <div className={result.success ? "text-green-400 font-bold" : "text-red-400 font-bold"}>
                                                    STATUS: {result.success ? 'SYSTEM_OPERATIONAL' : 'SYSTEM_MALFUNCTION'}
                                                </div>
                                                {result.execution_id && (
                                                    <div className="text-[10px] text-white/40 bg-white/5 px-3 py-1 rounded">
                                                        SEQ_ID: {result.execution_id}
                                                    </div>
                                                )}
                                            </div>

                                            <div className="space-y-2">
                                                <div className="text-white/40 uppercase text-[10px] font-bold tracking-widest mb-4">Payload Reflection:</div>
                                                <div className="bg-black/20 p-6 rounded-2xl border border-white/5 text-teal-400/80">
                                                    <pre className="whitespace-pre-wrap">{JSON.stringify(result.result || result, null, 2)}</pre>
                                                </div>
                                            </div>
                                        </div>
                                    ) : (
                                        <div className="h-full flex flex-col items-center justify-center opacity-20 py-20">
                                            <div className="text-6xl mb-6">📡</div>
                                            <p className="italic text-center">Standby for signal broadcast...</p>
                                        </div>
                                    )}
                                </div>
                            </section>
                        </div>
                    </div>
                </div>
            </main>

            <style jsx>{`
                @keyframes loading {
                    0% { transform: translateX(-100%); }
                    100% { transform: translateX(300%); }
                }
            `}</style>
        </div>
    );
}
