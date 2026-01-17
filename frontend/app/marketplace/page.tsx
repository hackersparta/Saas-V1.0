'use client';

import { useRouter } from 'next/navigation';
import { Button } from "@/components/ui/button";

const TEMPLATES = [
    {
        id: 'tmpl_1',
        title: 'Instagram Lead Auto-Responder',
        desc: 'Instantly reply to Instagram DMs using Gemini AI logic.',
        category: 'Marketing',
        cost: 2
    },
    {
        id: 'tmpl_2',
        title: 'YouTube to Blog Post',
        desc: 'Convert any uploaded YouTube video into a SEO-optimized blog post.',
        category: 'Content',
        cost: 5
    },
    {
        id: 'tmpl_3',
        title: 'Stripe Refund Alert',
        desc: 'Get a Slack notification whenever a refund over $50 is processed.',
        category: 'Finance',
        cost: 1
    }
];

export default function Marketplace() {
    const router = useRouter();

    return (
        <div className="min-h-screen bg-slate-950 p-8 text-slate-100">
            <div className="max-w-6xl mx-auto">
                <header className="flex justify-between items-center mb-12">
                    <h1 className="text-3xl font-bold">Marketplace</h1>
                    <Button variant="outline" onClick={() => router.push('/dashboard')}>Back to Dashboard</Button>
                </header>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {TEMPLATES.map(t => (
                        <div key={t.id} className="group bg-slate-900/50 border border-slate-800 rounded-xl p-6 hover:border-slate-600 transition-colors">
                            <div className="flex justify-between items-start mb-4">
                                <span className="text-xs font-bold bg-blue-900/30 text-blue-300 px-2 py-1 rounded uppercase tracking-wider">
                                    {t.category}
                                </span>
                                <span className="text-sm font-medium text-slate-400 flex items-center">
                                    🪙 {t.cost} Credits
                                </span>
                            </div>
                            <h3 className="text-xl font-bold mb-2 group-hover:text-blue-400 transition-colors">{t.title}</h3>
                            <p className="text-slate-400 mb-6 text-sm leading-relaxed">{t.desc}</p>
                            <Button className="w-full">Activate</Button>
                        </div>
                    ))}
                </div>
            </div>
        </div>
    );
}
