'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import Link from 'next/link';

export default function TemplateList() {
    const router = useRouter();
    const [templates, setTemplates] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);

    const loadTemplates = async () => {
        const token = localStorage.getItem('token');
        try {
            const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000';
            const res = await fetch(`${API_URL}/admin/templates`, {
                headers: { 'Authorization': `Bearer ${token}` }
            });
            if (!res.ok) throw new Error('Failed to fetch');
            const data = await res.json();
            setTemplates(data);
        } catch (error) {
            console.error('Error loading templates:', error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        loadTemplates();
    }, []);

    const toggleStatus = async (templateId: string, isActive: boolean) => {
        const token = localStorage.getItem('token');
        const endpoint = isActive ? 'deactivate' : 'activate';
        const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000';
        try {
            const res = await fetch(`${API_URL}/admin/templates/${templateId}/${endpoint}`, {
                method: 'POST',
                headers: { 'Authorization': `Bearer ${token}` }
            });
            if (res.ok) loadTemplates();
        } catch (error) {
            console.error('Error toggling status:', error);
        }
    };

    const deleteTemplate = async (templateId: string) => {
        if (!confirm('Are you sure you want to delete this template?')) return;
        const token = localStorage.getItem('token');
        const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000';
        try {
            const res = await fetch(`${API_URL}/admin/templates/${templateId}`, {
                method: 'DELETE',
                headers: { 'Authorization': `Bearer ${token}` }
            });
            if (res.ok) loadTemplates();
        } catch (error) {
            console.error('Error deleting template:', error);
        }
    };

    if (loading) return (
        <div className="min-h-screen relative flex items-center justify-center">
            <div className="space-bg" />
            <div className="stars" />
            <div className="flex flex-col items-center gap-6">
                <div className="w-16 h-16 border-4 border-primary-500/20 border-t-primary-500 rounded-full animate-spin" />
                <p className="text-primary-400 font-black tracking-[0.3em] uppercase text-xs">Scanning Fleet</p>
            </div>
        </div>
    );

    return (
        <div className="min-h-screen relative text-white selection:bg-primary-500/30">
            <div className="space-bg" />
            <div className="stars" />

            <nav className="fixed top-0 left-0 right-0 h-20 bg-white/[0.02] backdrop-blur-3xl border-b border-white/5 flex items-center px-10 z-50">
                <div className="max-w-7xl mx-auto w-full flex justify-between items-center">
                    <div className="flex items-center gap-4">
                        <Link href="/admin" className="w-10 h-10 bg-purple-600 rounded-xl flex items-center justify-center font-black text-lg">A</Link>
                        <h1 className="text-xl font-black tracking-tighter uppercase">TEMPLATE MANAGEMENT</h1>
                    </div>
                    <button
                        onClick={() => router.push('/admin')}
                        className="text-xs font-black uppercase tracking-widest text-white/40 hover:text-white transition-colors"
                    >
                        &larr; Exit to Command Center
                    </button>
                </div>
            </nav>

            <main className="pt-32 p-10 lg:p-16">
                <div className="max-w-7xl mx-auto">
                    <div className="flex justify-between items-end mb-12">
                        <div>
                            <h2 className="text-4xl font-black tracking-tight uppercase mb-2">Automation Fleet</h2>
                            <p className="text-white/30 font-light italic">Configure, deploy, and monitor the global sequence grid.</p>
                        </div>
                        <button
                            className="btn-warp px-8 py-3 font-black uppercase tracking-widest text-xs rounded-xl"
                            onClick={() => router.push('/admin/templates/import')}
                        >
                            + New Deployment
                        </button>
                    </div>

                    <div className="glass-card overflow-hidden border-white/5">
                        <table className="w-full text-left border-collapse">
                            <thead>
                                <tr className="bg-white/5 border-b border-white/5 text-[10px] font-black uppercase tracking-[0.2em] text-white/30">
                                    <th className="px-8 py-6">Manifest Name</th>
                                    <th className="px-8 py-6">Sector</th>
                                    <th className="px-8 py-6">Resource Cost</th>
                                    <th className="px-8 py-6">Status</th>
                                    <th className="px-8 py-6 text-right">Procedures</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-white/5">
                                {templates.map((template) => (
                                    <tr key={template.id} className="hover:bg-white/[0.02] transition-colors group">
                                        <td className="px-8 py-6">
                                            <div className="font-black uppercase tracking-tight text-lg group-hover:text-primary-400 transition-colors">{template.name}</div>
                                            <div className="text-xs text-white/20 font-light italic mt-1 truncate max-w-sm">{template.description}</div>
                                        </td>
                                        <td className="px-8 py-6">
                                            <div className="px-3 py-1 bg-white/5 border border-white/10 rounded-full text-[10px] font-black text-white/40 uppercase tracking-widest inline-block">
                                                {template.category || 'Utility'}
                                            </div>
                                        </td>
                                        <td className="px-8 py-6">
                                            {template.is_free ? (
                                                <span className="text-primary-400 font-black uppercase tracking-widest text-[10px]">Zero Core</span>
                                            ) : (
                                                <span className="font-bold text-sm text-white/60">{template.credits_per_run} Cores</span>
                                            )}
                                        </td>
                                        <td className="px-8 py-6">
                                            {template.is_active ? (
                                                <div className="flex items-center gap-2">
                                                    <span className="w-1.5 h-1.5 bg-green-500 rounded-full animate-pulse"></span>
                                                    <span className="text-[10px] font-black text-green-500 uppercase tracking-widest">Active Signal</span>
                                                </div>
                                            ) : (
                                                <div className="flex items-center gap-2 opacity-30">
                                                    <span className="w-1.5 h-1.5 bg-white/60 rounded-full"></span>
                                                    <span className="text-[10px] font-black text-white/60 uppercase tracking-widest">Dormant</span>
                                                </div>
                                            )}
                                        </td>
                                        <td className="px-8 py-6 text-right">
                                            <div className="flex justify-end gap-3 opacity-0 group-hover:opacity-100 transition-opacity">
                                                <button
                                                    className="w-8 h-8 rounded-lg bg-white/5 flex items-center justify-center hover:bg-white/10 transition-colors"
                                                    onClick={() => router.push(`/admin/templates/${template.id}/test`)}
                                                    title="Test Signal"
                                                >
                                                    🧪
                                                </button>
                                                <button
                                                    className="w-8 h-8 rounded-lg bg-white/5 flex items-center justify-center hover:bg-white/10 transition-colors"
                                                    onClick={() => router.push(`/admin/templates/${template.id}/edit`)}
                                                    title="Configure"
                                                >
                                                    ⚙️
                                                </button>
                                                <button
                                                    className={`px-3 py-1 rounded-lg text-[10px] font-black uppercase tracking-widest transition-all ${template.is_active ? "bg-amber-500/10 text-amber-500 hover:bg-amber-500/20" : "bg-green-500/10 text-green-500 hover:bg-green-500/20"}`}
                                                    onClick={() => toggleStatus(template.id, template.is_active)}
                                                >
                                                    {template.is_active ? "Purge" : "Ignite"}
                                                </button>
                                                <button
                                                    className="w-8 h-8 rounded-lg bg-red-500/5 text-red-400 opacity-40 hover:opacity-100 hover:bg-red-500/20 flex items-center justify-center transition-all"
                                                    onClick={() => deleteTemplate(template.id)}
                                                >
                                                    🗑️
                                                </button>
                                            </div>
                                        </td>
                                    </tr>
                                ))}
                                {templates.length === 0 && (
                                    <tr>
                                        <td colSpan={5} className="px-8 py-20 text-center">
                                            <div className="text-4xl mb-4 opacity-20">🕳️</div>
                                            <p className="text-white/20 font-light italic">No signals detected in the repository.</p>
                                        </td>
                                    </tr>
                                )}
                            </tbody>
                        </table>
                    </div>
                </div>
            </main>
        </div>
    );
}
