'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import Link from 'next/link';

export default function ImportTemplate() {
    const router = useRouter();
    const [jsonContent, setJsonContent] = useState('');
    const [name, setName] = useState('');
    const [description, setDescription] = useState('');
    const [category, setCategory] = useState('');
    const [isFree, setIsFree] = useState(false);
    const [creditsPerRun, setCreditsPerRun] = useState(0);
    const [inputSchema, setInputSchema] = useState<any[]>([]);

    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');

    const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file) return;

        const reader = new FileReader();
        reader.onload = (event) => {
            const content = event.target?.result as string;
            setJsonContent(content);

            try {
                const workflow = JSON.parse(content);
                if (workflow.name && !name) {
                    setName(workflow.name);
                }
            } catch (err) {
                console.error('Failed to parse JSON:', err);
            }
        };
        reader.readAsText(file);
    };

    // AI Check
    useEffect(() => {
        const aiData = localStorage.getItem('ai_generated_template');
        if (aiData) {
            try {
                const parsed = JSON.parse(aiData);
                if (parsed.workflow) {
                    setJsonContent(JSON.stringify(parsed.workflow, null, 2));
                    setName(parsed.workflow.name || 'AI_GENERATED_WORKFLOW');
                }
                if (parsed.input_schema) {
                    setInputSchema(parsed.input_schema);
                }
                // Clear it so it doesn't persist forever
                localStorage.removeItem('ai_generated_template');
            } catch (e) {
                console.error("Failed to load AI template", e);
            }
        }
    }, []);

    const addInputField = () => {
        setInputSchema([...inputSchema, { id: crypto.randomUUID().slice(0, 8), label: '', type: 'text', placeholder: '' }]);
    };

    const updateInputField = (index: number, updates: any) => {
        const updated = [...inputSchema];
        updated[index] = { ...updated[index], ...updates };
        setInputSchema(updated);
    };

    const removeInputField = (index: number) => {
        setInputSchema(inputSchema.filter((_, i) => i !== index));
    };

    const handleUpload = async () => {
        if (!jsonContent || !name) {
            setError('Please provide workflow JSON and template name');
            return;
        }

        try {
            JSON.parse(jsonContent);
        } catch (err) {
            setError('Invalid JSON format');
            return;
        }

        setLoading(true);
        setError('');

        const token = localStorage.getItem('token');

        try {
            const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000';
            const res = await fetch(`${API_URL}/admin/templates/import`, {
                method: 'POST',
                headers: {
                    'Authorization': `Bearer ${token}`,
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({
                    workflow_json: jsonContent,
                    name,
                    description,
                    category,
                    is_free: isFree,
                    credits_per_run: creditsPerRun,
                    input_schema: JSON.stringify(inputSchema)
                })
            });

            if (!res.ok) {
                const errorData = await res.json();
                throw new Error(errorData.detail || 'Upload failed');
            }

            const template = await res.json();
            router.push(`/admin/templates/${template.id}/test`);
        } catch (err: any) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen relative text-white selection:bg-purple-500/30">
            <div className="space-bg" />
            <div className="stars" />

            <nav className="fixed top-0 left-0 right-0 h-20 bg-white/[0.02] backdrop-blur-3xl border-b border-white/5 flex items-center px-10 z-50">
                <div className="max-w-7xl mx-auto w-full flex justify-between items-center">
                    <div className="flex items-center gap-4">
                        <Link href="/admin" className="w-10 h-10 bg-purple-600 rounded-xl flex items-center justify-center font-black text-lg">A</Link>
                        <h1 className="text-xl font-black tracking-tighter uppercase">INITIALIZE MANIFEST</h1>
                    </div>
                    <button
                        onClick={() => router.push('/admin/templates')}
                        className="text-xs font-black uppercase tracking-widest text-white/40 hover:text-white transition-colors"
                    >
                        &larr; Abort Procedure
                    </button>
                </div>
            </nav>

            <main className="pt-32 pb-32 p-10 lg:p-16">
                <div className="max-w-4xl mx-auto">

                    <div className="space-y-12">
                        {/* Step 1: File Selection */}
                        <section className="glass-card p-10 relative overflow-hidden group">
                            <div className="absolute top-0 left-0 p-8 text-4xl opacity-5">01</div>
                            <h2 className="text-2xl font-black tracking-tight mb-8 flex items-center gap-4">
                                <span className="text-purple-500">I.</span> INGEST CORE JSON
                                <div className="h-[2px] flex-1 bg-white/5" />
                            </h2>

                            <div className="space-y-8">
                                <div className="relative">
                                    <input
                                        type="file"
                                        accept=".json"
                                        onChange={handleFileUpload}
                                        className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10"
                                    />
                                    <div className="border-2 border-dashed border-white/10 rounded-2xl p-10 text-center hover:border-purple-500/50 hover:bg-white/[0.02] transition-all bg-black/20">
                                        <div className="text-4xl mb-4">🔮</div>
                                        <p className="text-sm font-black uppercase tracking-widest text-white/40 mb-1">Select n8n Source Manifest</p>
                                        <p className="text-[10px] text-white/20 italic">Only .json deployments supported</p>
                                    </div>
                                </div>

                                {jsonContent && (
                                    <div className="space-y-3 animate-in fade-in slide-in-from-top-4 duration-500">
                                        <label className="text-[10px] font-black uppercase tracking-widest text-white/30 ml-1">Ingested Stream Preview</label>
                                        <div className="bg-black/40 p-6 rounded-2xl border border-white/5 font-mono text-[10px] overflow-auto max-h-40 text-purple-400/60 leading-relaxed shadow-inner">
                                            <pre>{jsonContent}</pre>
                                        </div>
                                    </div>
                                )}
                            </div>
                        </section>

                        {jsonContent && (
                            <>
                                {/* Step 2: Information */}
                                <section className="glass-card p-10 relative overflow-hidden animate-in fade-in slide-in-from-bottom-8 duration-700">
                                    <div className="absolute top-0 left-0 p-8 text-4xl opacity-5">02</div>
                                    <h2 className="text-2xl font-black tracking-tight mb-10 flex items-center gap-4">
                                        <span className="text-purple-500">II.</span> ASSIGN SIGNATURE
                                        <div className="h-[2px] flex-1 bg-white/5" />
                                    </h2>

                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-8">
                                        <div className="space-y-3">
                                            <Label className="text-[10px] font-black uppercase tracking-widest text-white/30 ml-1">Template Identifier</Label>
                                            <Input
                                                value={name}
                                                onChange={(e) => setName(e.target.value)}
                                                placeholder="e.g. STARLINK_SYNC_v1"
                                                className="bg-white/5 border-white/10 h-14 px-6 focus:bg-white/10 focus:border-purple-500 transition-all outline-none"
                                            />
                                        </div>
                                        <div className="space-y-3">
                                            <Label className="text-[10px] font-black uppercase tracking-widest text-white/30 ml-1">Deployment Sector</Label>
                                            <Input
                                                value={category}
                                                onChange={(e) => setCategory(e.target.value)}
                                                placeholder="e.g. Communications"
                                                className="bg-white/5 border-white/10 h-14 px-6 focus:bg-white/10 focus:border-purple-500 transition-all outline-none"
                                            />
                                        </div>
                                    </div>

                                    <div className="space-y-3">
                                        <Label className="text-[10px] font-black uppercase tracking-widest text-white/30 ml-1">Fleet Description</Label>
                                        <textarea
                                            value={description}
                                            onChange={(e) => setDescription(e.target.value)}
                                            className="w-full h-32 bg-white/5 border border-white/10 rounded-2xl p-6 text-sm focus:border-purple-500 transition-all outline-none bg-black/20"
                                            placeholder="Detail the operational capabilities of this sequence..."
                                        />
                                    </div>
                                </section>

                                {/* Step 3: Pricing */}
                                <section className="glass-card p-10 relative overflow-hidden animate-in fade-in slide-in-from-bottom-8 duration-700 [animation-delay:100ms]">
                                    <div className="absolute top-0 left-0 p-8 text-4xl opacity-5">03</div>
                                    <h2 className="text-2xl font-black tracking-tight mb-10 flex items-center gap-4">
                                        <span className="text-purple-500">III.</span> RESOURCE ALLOCATION
                                        <div className="h-[2px] flex-1 bg-white/5" />
                                    </h2>

                                    <div className="flex items-center justify-between p-8 bg-white/[0.02] rounded-3xl border border-white/5 mb-8">
                                        <div>
                                            <h3 className="text-lg font-black uppercase tracking-tighter mb-1">Open Protocol</h3>
                                            <p className="text-xs text-white/30 font-light italic">Allow zero-cost execution for all operators</p>
                                        </div>
                                        <Switch
                                            checked={isFree}
                                            onCheckedChange={setIsFree}
                                        />
                                    </div>

                                    {!isFree && (
                                        <div className="space-y-4 animate-in zoom-in-95 duration-300">
                                            <Label className="text-[10px] font-black uppercase tracking-widest text-white/30 ml-1">Energy Required per Cycle</Label>
                                            <div className="flex items-center gap-6">
                                                <Input
                                                    type="number"
                                                    value={creditsPerRun}
                                                    onChange={(e) => setCreditsPerRun(parseInt(e.target.value) || 0)}
                                                    className="bg-white/5 border-white/10 h-16 w-40 text-2xl font-black text-center focus:border-purple-500 transition-all outline-none"
                                                />
                                                <div className="text-sm font-black uppercase tracking-[0.2em] text-purple-400">CORES / RUN</div>
                                            </div>
                                        </div>
                                    )}
                                </section>

                                {/* Step 4: Parameter Mapping */}
                                <section className="glass-card p-10 relative overflow-hidden animate-in fade-in slide-in-from-bottom-8 duration-700 [animation-delay:200ms]">
                                    <div className="absolute top-0 left-0 p-8 text-4xl opacity-5">04</div>
                                    <div className="flex justify-between items-center mb-10">
                                        <h2 className="text-2xl font-black tracking-tight flex items-center gap-4">
                                            <span className="text-purple-500">IV.</span> I/O MAPPING
                                            <div className="h-[2px] w-20 bg-white/5" />
                                        </h2>
                                        <button
                                            type="button"
                                            className="px-6 py-2 bg-purple-500/10 border border-purple-500/20 rounded-xl text-[10px] font-black text-purple-400 uppercase tracking-widest hover:bg-purple-500/20 transition-all"
                                            onClick={addInputField}
                                        >
                                            + Inject Link
                                        </button>
                                    </div>

                                    <div className="space-y-6">
                                        {inputSchema.map((field: any, index: number) => (
                                            <div key={index} className="grid grid-cols-1 md:grid-cols-12 gap-8 p-8 bg-black/20 rounded-3xl border border-white/5 group hover:border-white/10 transition-colors">
                                                <div className="md:col-span-4 space-y-2">
                                                    <Label className="text-[9px] font-black uppercase tracking-widest text-white/20 ml-1">Operator Label</Label>
                                                    <Input
                                                        placeholder="e.g. TARGET_ID"
                                                        value={field.label}
                                                        onChange={(e) => updateInputField(index, { label: e.target.value })}
                                                        className="bg-white/5 border-white/10 h-12 text-sm focus:border-purple-500 transition-all"
                                                    />
                                                </div>
                                                <div className="md:col-span-4 space-y-2">
                                                    <Label className="text-[9px] font-black uppercase tracking-widest text-white/20 ml-1">JSON Hook</Label>
                                                    <Input
                                                        placeholder="REPLACE_ME"
                                                        value={field.placeholder}
                                                        onChange={(e) => updateInputField(index, { placeholder: e.target.value })}
                                                        className="bg-white/5 border-white/10 h-12 font-mono text-xs focus:border-purple-500 transition-all"
                                                    />
                                                </div>
                                                <div className="md:col-span-3 space-y-2">
                                                    <Label className="text-[9px] font-black uppercase tracking-widest text-white/20 ml-1">Data Type</Label>
                                                    <select
                                                        className="w-full h-12 bg-white/5 border border-white/10 rounded-xl px-4 text-xs font-bold focus:border-purple-500 outline-none appearance-none"
                                                        value={field.type}
                                                        onChange={(e) => updateInputField(index, { type: e.target.value })}
                                                    >
                                                        <option value="text" className="bg-slate-950">TEXT_STREAM</option>
                                                        <option value="credential" className="bg-slate-950">VAULT_LINK</option>
                                                        <option value="number" className="bg-slate-950">INTEGER</option>
                                                        <option value="password" className="bg-slate-950">ENCRYPTED_SECRET</option>
                                                    </select>
                                                </div>
                                                <div className="md:col-span-1 flex items-end">
                                                    <button
                                                        className="w-12 h-12 rounded-xl bg-red-500/5 text-red-500 border border-red-500/10 hover:bg-red-500/20 transition-all opacity-20 group-hover:opacity-100 flex items-center justify-center"
                                                        onClick={() => removeInputField(index)}
                                                    >
                                                        &times;
                                                    </button>
                                                </div>
                                            </div>
                                        ))}

                                        {inputSchema.length === 0 && (
                                            <div className="text-center py-16 border-2 border-dashed border-white/5 rounded-3xl text-white/20 text-xs italic font-light">
                                                No manual intervention required. Proceed with zero mappings?
                                            </div>
                                        )}
                                    </div>
                                </section>
                            </>
                        )}

                        {error && (
                            <div className="bg-red-500/10 border border-red-500/20 rounded-3xl p-8 text-red-400 text-xs font-black uppercase tracking-widest flex items-center gap-6 animate-pulse">
                                <span className="text-3xl">⚠️</span>
                                <div>{error}</div>
                            </div>
                        )}

                        <div className="flex gap-8 pt-8">
                            <button
                                onClick={handleUpload}
                                disabled={loading || !jsonContent || !name}
                                className="btn-warp flex-1 py-6 text-xl font-black uppercase tracking-tighter rounded-2xl shadow-purple-500/20"
                            >
                                {loading ? 'SIGNAL_PROCESSING...' : 'INITIALIZE SEQUENCE'}
                            </button>
                            <button
                                onClick={() => router.push('/admin')}
                                disabled={loading}
                                className="px-12 py-6 border border-white/10 rounded-2xl text-xs font-black uppercase tracking-widest hover:bg-white/5 transition-all text-white/40"
                            >
                                CANCEL
                            </button>
                        </div>
                    </div>
                </div>
            </main>
        </div>
    );
}

function Label({ children, className }: any) {
    return <label className={className}>{children}</label>
}
