'use client';

import { useEffect, useState } from 'react';
import { useRouter, useParams } from 'next/navigation';
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import Link from 'next/link';

export default function TemplateDetail() {
    const router = useRouter();
    const { id } = useParams();
    const [template, setTemplate] = useState<any>(null);
    const [inputSchema, setInputSchema] = useState<any[]>([]);
    const [userInputs, setUserInputs] = useState<any>({});
    const [loading, setLoading] = useState(true);
    const [executing, setExecuting] = useState(false);
    const [result, setResult] = useState<any>(null);
    const [error, setError] = useState('');

    useEffect(() => {
        const loadTemplate = async () => {
            try {
                const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000';
                const res = await fetch(`${API_URL}/templates/${id}`);
                if (!res.ok) throw new Error('Template not found');
                const data = await res.json();
                setTemplate(data);

                if (data.input_schema) {
                    try {
                        const schema = JSON.parse(data.input_schema);
                        setInputSchema(Array.isArray(schema) ? schema : []);

                        const initial: any = {};
                        (Array.isArray(schema) ? schema : []).forEach((f: any) => {
                            initial[f.label] = '';
                        });
                        setUserInputs(initial);
                    } catch (e) {
                        setInputSchema([]);
                    }
                }
            } catch (err: any) {
                setError(err.message);
            } finally {
                setLoading(false);
            }
        };

        loadTemplate();
    }, [id]);

    const handleRun = async () => {
        setExecuting(true);
        setError('');
        setResult(null);
        const token = localStorage.getItem('token');

        if (!token) {
            router.push('/login');
            return;
        }

        try {
            const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000';
            const res = await fetch(`${API_URL}/executions/run/${id}`, {
                method: 'POST',
                headers: {
                    'Authorization': `Bearer ${token}`,
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({ inputs: userInputs })
            });

            const data = await res.json();

            if (res.status === 402) {
                setError("Insufficient credits to run this automation.");
                return;
            }

            if (!res.ok) throw new Error(data.detail || 'Execution failed');

            setResult(data);
        } catch (err: any) {
            setError(err.message);
        } finally {
            setExecuting(false);
        }
    };

    if (loading) return (
        <div className="min-h-screen relative flex items-center justify-center">
            <div className="space-bg" />
            <div className="stars" />
            <div className="flex flex-col items-center gap-6">
                <div className="w-16 h-16 border-4 border-primary-500/20 border-t-primary-500 rounded-full animate-spin" />
                <p className="text-primary-400 font-black tracking-[0.3em] uppercase text-xs">Analyzing Template</p>
            </div>
        </div>
    );

    if (!template) return (
        <div className="min-h-screen relative flex items-center justify-center text-white">
            <div className="space-bg" />
            <div className="stars" />
            <p className="text-xs font-black uppercase tracking-[0.5em] opacity-30">404: Template Disappeared in Warp</p>
        </div>
    );

    return (
        <div className="min-h-screen relative text-white selection:bg-primary-500/30">
            <div className="space-bg" />
            <div className="stars" />

            {/* Back Nav */}
            <nav className="fixed top-0 left-0 right-0 h-20 bg-white/[0.02] backdrop-blur-3xl border-b border-white/5 flex items-center px-10 z-50">
                <div className="max-w-7xl mx-auto w-full flex justify-between items-center">
                    <button
                        onClick={() => router.push('/marketplace')}
                        className="text-xs font-black uppercase tracking-widest text-white/40 hover:text-white transition-colors flex items-center gap-3"
                    >
                        &larr; Back to Hangar
                    </button>
                    <div className="flex items-center gap-3">
                        <div className="px-3 py-1 bg-primary-500/10 border border-primary-500/20 rounded-full text-[10px] font-black text-primary-400 uppercase tracking-widest">
                            {template.category || 'Utility'}
                        </div>
                    </div>
                </div>
            </nav>

            <main className="pt-32 pb-32 p-10 lg:p-16">
                <div className="max-w-6xl mx-auto">
                    <div className="grid grid-cols-1 lg:grid-cols-12 gap-12">

                        {/* Left Column: Info & Config */}
                        <div className="lg:col-span-7 space-y-12">
                            <div>
                                <h1 className="text-6xl font-black tracking-tighter mb-6 uppercase leading-none">{template.name}</h1>
                                <p className="text-xl text-white/40 font-light leading-relaxed italic">
                                    "{template.description}"
                                </p>
                            </div>

                            <div className="glass-card p-10 relative overflow-hidden">
                                <div className="absolute top-0 right-0 p-8 text-4xl opacity-10">⚙️</div>
                                <h2 className="text-2xl font-black tracking-tight mb-10 flex items-center gap-4">
                                    FLIGHT CONFIGURATION
                                    <div className="h-[2px] flex-1 bg-white/5" />
                                </h2>

                                {inputSchema.length > 0 ? (
                                    <div className="space-y-8">
                                        {inputSchema.map((field: any) => (
                                            <div key={field.id} className="space-y-3">
                                                <Label className="text-[10px] font-black uppercase tracking-widest text-white/30 ml-1">{field.label}</Label>
                                                <Input
                                                    type={field.type === 'password' ? 'password' : 'text'}
                                                    placeholder={`Input ${field.label.toLowerCase()} parameter...`}
                                                    value={userInputs[field.label] || ''}
                                                    onChange={(e) => setUserInputs({ ...userInputs, [field.label]: e.target.value })}
                                                    className="bg-white/5 border-white/10 h-14 px-6 focus:bg-white/10 focus:border-primary-500 transition-all outline-none"
                                                />
                                                {field.type === 'credential' && (
                                                    <p className="text-[10px] text-primary-400/50 italic px-1">
                                                        * Required encrypted credential link (check Vault for ID)
                                                    </p>
                                                )}
                                            </div>
                                        ))}

                                        <div className="pt-6">
                                            <button
                                                className="btn-warp w-full py-5 text-lg font-black uppercase tracking-tighter flex items-center justify-center gap-4"
                                                onClick={handleRun}
                                                disabled={executing}
                                            >
                                                {executing ? (
                                                    <>
                                                        <div className="w-5 h-5 border-2 border-white/20 border-t-white rounded-full animate-spin" />
                                                        IGNITING CORES...
                                                    </>
                                                ) : (
                                                    <>LAUNCH AUTOMATION <span className="opacity-40 text-sm">[{template.is_free ? 'FREE' : `${template.credits_per_run} CORES`}]</span></>
                                                )}
                                            </button>
                                        </div>
                                    </div>
                                ) : (
                                    <div className="text-center py-10 space-y-8">
                                        <p className="text-white/30 font-light italic">No manual input required. This automation is fully autonomous.</p>
                                        <button
                                            className="btn-warp w-full py-5 text-lg font-black uppercase tracking-tighter"
                                            onClick={handleRun}
                                            disabled={executing}
                                        >
                                            {executing ? 'IGNITING...' : 'LAUNCH NOW'}
                                        </button>
                                    </div>
                                )}

                                {error && (
                                    <div className="mt-8 bg-red-500/10 border border-red-500/20 rounded-2xl p-6 text-red-400 text-xs font-bold flex items-center gap-4 animate-pulse">
                                        <span className="text-2xl">⚠️</span>
                                        <div className="flex-1 uppercase tracking-wider">{error}</div>
                                    </div>
                                )}
                            </div>
                        </div>

                        {/* Right Column: Live Telemetry */}
                        <div className="lg:col-span-5">
                            <div className="glass-card h-full flex flex-col overflow-hidden border-white/5">
                                <div className="p-6 bg-white/[0.03] border-b border-white/5 flex justify-between items-center">
                                    <div className="flex items-center gap-3">
                                        <div className="w-2 h-2 bg-primary-500 rounded-full animate-pulse" />
                                        <h3 className="text-xs font-black uppercase tracking-widest text-white/50">Live Telemetry</h3>
                                    </div>
                                    {result && (
                                        <div className="text-[10px] font-mono text-white/20">SEQ_ID: {result.execution_id?.slice(0, 12)}</div>
                                    )}
                                </div>

                                <div className="flex-1 p-8 font-mono text-[11px] overflow-auto leading-relaxed bg-black/20">
                                    {executing ? (
                                        <div className="flex flex-col items-center justify-center h-full gap-6 opacity-40">
                                            <div className="grid grid-cols-3 gap-2">
                                                <div className="w-2 h-8 bg-primary-500 animate-bounce [animation-delay:-0.3s]" />
                                                <div className="w-2 h-8 bg-primary-500 animate-bounce [animation-delay:-0.15s]" />
                                                <div className="w-2 h-8 bg-primary-500 animate-bounce" />
                                            </div>
                                            <p className="tracking-[0.2em] uppercase font-black text-xs">Transmitting via n8n</p>
                                        </div>
                                    ) : result ? (
                                        <div className="space-y-6">
                                            <div className="p-4 bg-green-500/5 border border-green-500/20 rounded-xl text-green-400 font-black text-center text-xs uppercase tracking-widest">
                                                ✓ Data Received Successfully
                                            </div>
                                            <div className="relative">
                                                <div className="absolute top-0 right-0 p-2 text-white/5 select-none">DATA_PULL</div>
                                                <pre className="text-primary-400/80 whitespace-pre-wrap">
                                                    {JSON.stringify(result.result, null, 2)}
                                                </pre>
                                            </div>
                                        </div>
                                    ) : (
                                        <div className="h-full flex flex-col items-center justify-center text-center px-10 gap-6 opacity-20">
                                            <div className="text-5xl">🔭</div>
                                            <p className="italic font-light">Awaiting signal from the automation core...</p>
                                        </div>
                                    )}
                                </div>

                                <div className="p-4 bg-black/40 text-[9px] text-white/20 text-center uppercase tracking-[0.3em] font-black border-t border-white/5">
                                    FLOWSAAS CORE v0.1.0 &bull; {new Date().toLocaleTimeString()}
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </main>
        </div>
    );
}
