'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";

type Props = {
    id: string
}

export default function WorkflowClient({ id }: Props) {
    const router = useRouter();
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
                const res = await fetch(`http://localhost:8000/templates/${id}`);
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
            const res = await fetch(`http://localhost:8000/templates/${id}/run`, {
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

    if (loading) return <div className="min-h-screen bg-slate-950 flex items-center justify-center text-white">Loading automation details...</div>;
    if (!template) return <div className="min-h-screen bg-slate-950 flex items-center justify-center text-white">Template not found.</div>;

    return (
        <div className="min-h-screen bg-slate-950 p-8 text-slate-100">
            <div className="max-w-4xl mx-auto">
                <header className="flex justify-between items-center mb-10">
                    <Button variant="ghost" onClick={() => router.push('/marketplace')} className="text-slate-400 hover:text-white">
                        ← Back to Marketplace
                    </Button>
                    <div className="flex items-center gap-3">
                        <Badge variant="outline" className="border-blue-500/50 text-blue-400 py-1">
                            {template.category || 'Utility'}
                        </Badge>
                        <Badge className="bg-emerald-500/20 text-emerald-400 border-emerald-500/30">
                            {template.is_free ? 'FREE' : `${template.credits_per_run} CREDITS / RUN`}
                        </Badge>
                    </div>
                </header>

                <div className="grid grid-cols-1 lg:grid-cols-3 gap-10">
                    {/* Info Card */}
                    <div className="lg:col-span-2 space-y-8">
                        <div>
                            <h1 className="text-4xl font-bold tracking-tight mb-4">{template.name}</h1>
                            <p className="text-lg text-slate-400 leading-relaxed">
                                {template.description}
                            </p>
                        </div>

                        <div className="bg-slate-900/40 border border-slate-800/60 p-8 rounded-2xl shadow-xl backdrop-blur-sm">
                            <h2 className="text-xl font-bold mb-6 flex items-center gap-2">
                                <span className="w-1.5 h-6 bg-blue-500 rounded-full"></span>
                                Setup & Run
                            </h2>

                            {inputSchema.length > 0 ? (
                                <div className="space-y-6">
                                    {inputSchema.map((field: any) => (
                                        <div key={field.id} className="space-y-2">
                                            <Label className="text-slate-300 font-medium">{field.label}</Label>
                                            <Input
                                                type={field.type === 'password' ? 'password' : 'text'}
                                                placeholder={`Enter your ${field.label.toLowerCase()}...`}
                                                value={userInputs[field.label] || ''}
                                                onChange={(e) => setUserInputs({ ...userInputs, [field.label]: e.target.value })}
                                                className="bg-slate-950 border-slate-800 focus:border-blue-500/50 h-12"
                                            />
                                            {field.type === 'credential' && (
                                                <p className="text-[10px] text-slate-500 italic">
                                                    Paste the ID of your credential from settings.
                                                </p>
                                            )}
                                        </div>
                                    ))}

                                    <div className="pt-4">
                                        <Button
                                            className="w-full bg-blue-600 hover:bg-blue-700 h-14 text-lg font-bold shadow-lg shadow-blue-500/20 transition-all active:scale-[0.98]"
                                            onClick={handleRun}
                                            disabled={executing}
                                        >
                                            {executing ? 'Initializing Workflow...' : `Activate Automation ${template.is_free ? '' : `(Uses ${template.credits_per_run} Credits)`}`}
                                        </Button>
                                    </div>
                                </div>
                            ) : (
                                <div className="space-y-6 text-center py-6">
                                    <p className="text-slate-500">This automation runs exactly as configured with no additional input needed.</p>
                                    <Button
                                        className="w-full bg-blue-600 hover:bg-blue-700 h-14 text-lg font-bold"
                                        onClick={handleRun}
                                        disabled={executing}
                                    >
                                        {executing ? 'Executing...' : 'Run Automation Now'}
                                    </Button>
                                </div>
                            )}

                            {error && (
                                <div className="mt-6 bg-red-500/10 border border-red-500/20 rounded-xl p-4 text-red-400 text-sm flex items-center gap-3">
                                    <span>⚠️</span> {error}
                                </div>
                            )}
                        </div>
                    </div>

                    {/* Side Results Panel */}
                    <div className="lg:col-span-1">
                        <div className="bg-slate-900/60 border border-slate-800/80 rounded-2xl h-full flex flex-col overflow-hidden shadow-2xl">
                            <div className="p-4 bg-slate-900 border-b border-slate-800 flex justify-between items-center">
                                <h3 className="text-sm font-bold uppercase tracking-widest text-slate-500">Live Result</h3>
                                {result && (
                                    <Badge variant="outline" className="text-[10px] border-emerald-500/30 text-emerald-400">
                                        ID: {result.execution_id?.slice(0, 8)}
                                    </Badge>
                                )}
                            </div>

                            <div className="flex-1 p-6 font-mono text-xs overflow-auto">
                                {executing ? (
                                    <div className="flex flex-col items-center justify-center h-full text-slate-600 animate-pulse space-y-4">
                                        <div className="w-8 h-8 border-2 border-blue-600 border-t-transparent rounded-full animate-spin"></div>
                                        <p>Processing in n8n...</p>
                                    </div>
                                ) : result ? (
                                    <div className="space-y-4">
                                        <div className="p-3 bg-emerald-500/10 border border-emerald-500/20 rounded-lg text-emerald-400 font-bold text-center">
                                            ✓ Execution Successful
                                        </div>
                                        <pre className="text-slate-400 leading-relaxed">
                                            {JSON.stringify(result.result, null, 2)}
                                        </pre>
                                    </div>
                                ) : (
                                    <div className="h-full flex items-center justify-center text-slate-700 text-center px-4 italic">
                                        Execution output will appear here after activation.
                                    </div>
                                )}
                            </div>

                            <div className="p-4 bg-slate-950/50 text-[10px] text-slate-600 text-center">
                                Deterministic Automation powered by FlowSaaS Core
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
