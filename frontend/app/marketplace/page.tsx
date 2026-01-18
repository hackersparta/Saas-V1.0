'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from "@/components/ui/button";

export default function Marketplace() {
    const router = useRouter();
    const [templates, setTemplates] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchTemplates = async () => {
            try {
                const res = await fetch('http://localhost:8000/templates');
                if (!res.ok) throw new Error('Failed to fetch templates');
                const data = await res.json();
                setTemplates(data);
            } catch (err) {
                console.error('Marketplace error:', err);
            } finally {
                setLoading(false);
            }
        };

        fetchTemplates();
    }, []);

    return (
        <div className="min-h-screen bg-slate-950 p-8 text-slate-100">
            <div className="max-w-6xl mx-auto">
                <header className="flex justify-between items-center mb-12">
                    <h1 className="text-3xl font-bold">Marketplace</h1>
                    <Button variant="outline" onClick={() => router.push('/dashboard')}>Back to Dashboard</Button>
                </header>

                {loading ? (
                    <div className="text-center py-20 text-slate-400">Loading templates...</div>
                ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                        {templates.map(t => (
                            <div key={t.id} className="group bg-slate-900/50 border border-slate-800 rounded-xl p-6 hover:border-slate-600 transition-colors">
                                <div className="flex justify-between items-start mb-4">
                                    <span className="text-xs font-bold bg-blue-900/30 text-blue-300 px-2 py-1 rounded uppercase tracking-wider">
                                        {t.category || 'Utility'}
                                    </span>
                                    <span className="text-sm font-medium text-slate-400 flex items-center">
                                        🪙 {t.is_free ? 'Free' : `${t.credits_per_run} Credits`}
                                    </span>
                                </div>
                                <h3 className="text-xl font-bold mb-2 group-hover:text-blue-400 transition-colors">{t.name}</h3>
                                <p className="text-slate-400 mb-6 text-sm leading-relaxed">{t.description}</p>
                                <Button className="w-full bg-blue-600 hover:bg-blue-700" onClick={() => router.push(`/marketplace/${t.id}`)}>
                                    View Details & Activate
                                </Button>
                            </div>
                        ))}
                        {templates.length === 0 && (
                            <div className="col-span-full text-center py-20 border-2 border-dashed border-slate-800 rounded-xl text-slate-500">
                                No active automation templates available yet.
                            </div>
                        )}
                    </div>
                )}
            </div>
        </div>
    );
}
