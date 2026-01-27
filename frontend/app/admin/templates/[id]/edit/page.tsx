'use client';

import { useEffect, useState } from 'react';
import { useRouter, useParams } from 'next/navigation';
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import Link from 'next/link';

export default function EditTemplate() {
    const router = useRouter();
    const { id } = useParams();
    const [inputSchema, setInputSchema] = useState<any[]>([]);
    const [template, setTemplate] = useState<any>(null);
    const [formData, setFormData] = useState({
        name: '',
        description: '',
        category: '',
        is_free: false,
        credits_per_run: 0,
        input_schema: '[]'
    });
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState('');

    useEffect(() => {
        const loadTemplate = async () => {
            const token = localStorage.getItem('token');
            try {
                const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000';
                const res = await fetch(`${API_URL}/admin/templates/${id}`, {
                    headers: { 'Authorization': `Bearer ${token}` }
                });
                if (!res.ok) throw new Error('Template not found');
                const data = await res.json();
                setTemplate(data);

                setFormData({
                    name: data.name || '',
                    description: data.description || '',
                    category: data.category || '',
                    is_free: data.is_free || false,
                    credits_per_run: data.credits_per_run || 0,
                    input_schema: data.input_schema || '[]'
                });

                if (data.input_schema) {
                    try {
                        setInputSchema(JSON.parse(data.input_schema));
                    } catch {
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

    const handleSave = async () => {
        setSaving(true);
        setError('');
        const token = localStorage.getItem('token');
        try {
            const payload = {
                ...formData,
                input_schema: JSON.stringify(inputSchema)
            };

            const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000';
            const res = await fetch(`${API_URL}/admin/templates/${id}`, {
                method: 'PATCH',
                headers: {
                    'Authorization': `Bearer ${token}`,
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify(payload)
            });
            if (!res.ok) throw new Error('Failed to save template');
            router.push('/admin/templates');
        } catch (err: any) {
            setError(err.message);
        } finally {
            setSaving(false);
        }
    };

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

    if (loading) return (
        <div className="min-h-screen relative flex items-center justify-center">
            <div className="space-bg" />
            <div className="stars" />
            <div className="flex flex-col items-center gap-6">
                <div className="w-16 h-16 border-4 border-primary-500/20 border-t-primary-500 rounded-full animate-spin" />
                <p className="text-primary-400 font-black tracking-[0.3em] uppercase text-xs">Opening Matrix</p>
            </div>
        </div>
    );

    return (
        <div className="min-h-screen relative text-white selection:bg-purple-500/30">
            <div className="space-bg" />
            <div className="stars" />

            <nav className="fixed top-0 left-0 right-0 h-20 bg-white/[0.02] backdrop-blur-3xl border-b border-white/5 flex items-center px-10 z-50">
                <div className="max-w-7xl mx-auto w-full flex justify-between items-center">
                    <div className="flex items-center gap-4">
                        <Link href="/admin" className="w-10 h-10 bg-purple-600 rounded-xl flex items-center justify-center font-black text-lg">A</Link>
                        <h1 className="text-xl font-black tracking-tighter uppercase">CONFIGURE MANIFEST</h1>
                    </div>
                    <button
                        onClick={() => router.push('/admin/templates')}
                        className="text-xs font-black uppercase tracking-widest text-white/40 hover:text-white transition-colors"
                    >
                        &larr; Exit Protocol
                    </button>
                </div>
            </nav>

            <main className="pt-32 pb-32 p-10 lg:p-16">
                <div className="max-w-4xl mx-auto">
                    <div className="space-y-12">

                        <div className="glass-card p-8 border-primary-500/10 bg-gradient-to-r from-primary-900/10 to-transparent flex items-center justify-between">
                            <div className="flex items-center gap-6">
                                <div className="w-12 h-12 bg-white/5 rounded-2xl flex items-center justify-center text-xl border border-white/5 animate-pulse">🛠️</div>
                                <div>
                                    <h2 className="text-xl font-black uppercase tracking-tight">Active Configuration Mode</h2>
                                    <p className="text-[10px] text-primary-400 font-black tracking-widest uppercase opacity-60">Sequence ID: {id}</p>
                                </div>
                            </div>
                        </div>

                        <section className="glass-card p-10 relative overflow-hidden">
                            <h3 className="text-[10px] font-black uppercase tracking-[0.3em] text-white/20 mb-8 border-b border-white/5 pb-4">I. CORE PARAMETERS</h3>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-8">
                                <div className="space-y-3">
                                    <Label className="text-[10px] font-black uppercase tracking-widest text-white/30 ml-1">Manifest Name</Label>
                                    <Input
                                        value={formData.name}
                                        onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                                        className="bg-white/5 border-white/10 h-14 px-6 focus:bg-white/10 focus:border-purple-500 transition-all outline-none"
                                    />
                                </div>
                                <div className="space-y-3">
                                    <Label className="text-[10px] font-black uppercase tracking-widest text-white/30 ml-1">Operational Sector</Label>
                                    <Input
                                        value={formData.category}
                                        placeholder="e.g. Marketing, Intelligence"
                                        onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                                        className="bg-white/5 border-white/10 h-14 px-6 focus:bg-white/10 focus:border-purple-500 transition-all outline-none"
                                    />
                                </div>
                            </div>
                            <div className="space-y-3">
                                <Label className="text-[10px] font-black uppercase tracking-widest text-white/30 ml-1">Fleet Description</Label>
                                <textarea
                                    value={formData.description}
                                    onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                                    className="w-full h-32 bg-white/5 border border-white/10 rounded-2xl p-6 text-sm focus:border-purple-500 transition-all outline-none bg-black/20"
                                />
                            </div>
                        </section>

                        <section className="glass-card p-10 relative overflow-hidden">
                            <h3 className="text-[10px] font-black uppercase tracking-[0.3em] text-white/20 mb-8 border-b border-white/5 pb-4">II. ENERGY CONSUMPTION</h3>

                            <div className="flex items-center justify-between p-8 bg-white/[0.02] rounded-3xl border border-white/5 mb-8">
                                <div>
                                    <h3 className="text-lg font-black uppercase tracking-tighter mb-1">Zero-Point Access</h3>
                                    <p className="text-xs text-white/30 font-light italic">Signal broadcast at zero energy cost</p>
                                </div>
                                <Switch
                                    checked={formData.is_free}
                                    onCheckedChange={(checked) => setFormData({ ...formData, is_free: checked })}
                                />
                            </div>

                            {!formData.is_free && (
                                <div className="space-y-4 animate-in zoom-in-95 duration-300">
                                    <Label className="text-[10px] font-black uppercase tracking-widest text-white/30 ml-1">Energy Required per Cycle</Label>
                                    <div className="flex items-center gap-6">
                                        <Input
                                            type="number"
                                            value={formData.credits_per_run}
                                            onChange={(e) => setFormData({ ...formData, credits_per_run: parseInt(e.target.value) || 0 })}
                                            className="bg-white/5 border-white/10 h-16 w-40 text-2xl font-black text-center focus:border-purple-500 transition-all outline-none"
                                        />
                                        <div className="text-sm font-black uppercase tracking-[0.2em] text-purple-400">CORES / RUN</div>
                                    </div>
                                </div>
                            )}
                        </section>

                        <section className="glass-card p-10 relative overflow-hidden text-white selection:bg-emerald-500/30">
                            <div className="flex justify-between items-center mb-8 border-b border-white/5 pb-4">
                                <h3 className="text-[10px] font-black uppercase tracking-[0.3em] text-white/20">III. I/O HOOKS</h3>
                                <button
                                    type="button"
                                    className="px-6 py-2 bg-emerald-500/10 border border-emerald-500/20 rounded-xl text-[10px] font-black text-emerald-400 uppercase tracking-widest hover:bg-emerald-500/20 transition-all"
                                    onClick={addInputField}
                                >
                                    + Inject Field
                                </button>
                            </div>

                            <div className="space-y-6">
                                {inputSchema.map((field, index) => (
                                    <div key={index} className="grid grid-cols-1 md:grid-cols-12 gap-8 p-8 bg-black/20 rounded-3xl border border-white/5 group hover:border-white/10 transition-colors relative">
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
                                            <Label className="text-[9px] font-black uppercase tracking-widest text-white/20 ml-1">JSON Placeholder</Label>
                                            <Input
                                                placeholder="zzI60n..."
                                                value={field.placeholder}
                                                onChange={(e) => updateInputField(index, { placeholder: e.target.value })}
                                                className="bg-white/5 border-white/10 h-12 font-mono text-xs focus:border-purple-500 transition-all"
                                            />
                                        </div>
                                        <div className="md:col-span-3 space-y-2">
                                            <Label className="text-[9px] font-black uppercase tracking-widest text-white/20 ml-1">Data Stream</Label>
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
                                        <div className="md:col-span-1 flex items-end justify-center">
                                            <button
                                                className="w-12 h-12 rounded-xl bg-red-500/5 text-red-500 border border-red-500/10 hover:bg-red-500/20 transition-all opacity-20 group-hover:opacity-100 flex items-center justify-center focus:opacity-100"
                                                onClick={() => removeInputField(index)}
                                            >
                                                &times;
                                            </button>
                                        </div>
                                    </div>
                                ))}

                                {inputSchema.length === 0 && (
                                    <div className="text-center py-16 border-2 border-dashed border-white/5 rounded-3xl text-white/20 text-xs italic font-light">
                                        No dynamic variables defined for this manifest.
                                    </div>
                                )}

                                <div className="mt-8 p-6 bg-purple-900/10 border border-purple-500/10 rounded-2xl flex gap-4">
                                    <div className="text-xl">🔬</div>
                                    <p className="text-[10px] text-white/40 leading-relaxed font-light italic">
                                        <span className="font-black text-white/60">HEURISTIC ENGINE:</span> Replacement occurs via exact string matching during the orchestration phase.
                                        Ensure the JSON Hook matches the unique identifier within your workflow manifest to avoid fragmentation.
                                    </p>
                                </div>
                            </div>
                        </section>

                        <section className="glass-card p-10 relative overflow-hidden">
                            <h3 className="text-[10px] font-black uppercase tracking-[0.3em] text-white/20 mb-8 border-b border-white/5 pb-4">IV. MANIFEST SOURCE DATA</h3>
                            <div className="bg-black/60 p-8 rounded-3xl border border-white/5 font-mono text-[10px] overflow-auto max-h-60 text-purple-400/40 leading-relaxed custom-scrollbar">
                                <pre>{template?.workflow_json}</pre>
                            </div>
                        </section>

                        {error && (
                            <div className="bg-red-500/10 border border-red-500/20 rounded-3xl p-8 text-red-400 text-xs font-black uppercase tracking-widest flex items-center gap-6 animate-pulse">
                                <span className="text-3xl">⚠️</span>
                                <div>SIGNAL_BLOCKER: {error}</div>
                            </div>
                        )}

                        <div className="flex flex-col md:flex-row gap-8">
                            <button
                                className="btn-warp flex-1 py-6 text-xl font-black uppercase tracking-tighter rounded-2xl shadow-purple-500/20"
                                onClick={handleSave}
                                disabled={saving}
                            >
                                {saving ? 'UPDATING_CORE...' : 'COMMIT SYSTEM CHANGES'}
                            </button>
                            <button
                                className="flex-1 py-6 bg-white/[0.03] border border-white/10 rounded-2xl text-lg font-black uppercase tracking-widest hover:bg-white/[0.06] transition-all flex items-center justify-center gap-4 group"
                                onClick={() => router.push(`/admin/templates/${id}/test`)}
                            >
                                START TEST SEQUENCE <span className="group-hover:translate-x-2 transition-transform">&rarr;</span>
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

