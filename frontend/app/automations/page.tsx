// frontend/app/automations/page.tsx
'use client';

import { useEffect, useState } from 'react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { authFetch, apiConfig } from '@/lib/apiConfig';

interface AutomationRun {
    id: string;
    automation_type: string;
    input_method: string;
    input_url: string;
    output_method: string;
    output_email: string;
    schedule_type: string;
    status: string;
    error_message: string | null;
    credits_used: number;
    created_at: string;
    last_run_at: string | null;
}

export default function AutomationsPage() {
    const [automations, setAutomations] = useState<AutomationRun[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        loadAutomations();
    }, []);

    const loadAutomations = async () => {
        try {

            const res = await authFetch(apiConfig.endpoints.automations.list);

            if (res.ok) {
                const data = await res.json();
                setAutomations(data);
            } else {
                const errorText = await res.text();
                console.error('Failed to load automations:', res.status, errorText);
            }
        } catch (error) {
            console.error('Failed to load automations:', error);
        } finally {
            setLoading(false);
        }
    };

    const getStatusBadge = (status: string) => {
        const styles = {
            pending: 'bg-yellow-900/30 text-yellow-400 border-yellow-800',
            processing: 'bg-blue-900/30 text-blue-400 border-blue-800',
            complete: 'bg-green-900/30 text-green-400 border-green-800',
            failed: 'bg-red-900/30 text-red-400 border-red-800'
        };

        const icons = {
            pending: '⏳',
            processing: '🔄',
            complete: '✅',
            failed: '❌'
        };

        return (
            <Badge className={`${styles[status as keyof typeof styles] || styles.pending} border`}>
                {icons[status as keyof typeof icons] || '•'} {status.toUpperCase()}
            </Badge>
        );
    };

    const downloadResult = async (id: string) => {
        try {
            const res = await authFetch(apiConfig.endpoints.automations.result(id));

            if (res.ok) {
                const blob = await res.blob();
                const url = window.URL.createObjectURL(blob);
                const a = document.createElement('a');
                a.href = url;
                a.download = `automation_result_${id}.zip`;
                document.body.appendChild(a);
                a.click();
                a.remove();
            } else {
                alert('Failed to download result: ' + res.statusText);
            }
        } catch (error) {
            console.error('Download error:', error);
            alert('Failed to download result');
        }
    };

    if (loading) {
        return (
            <div className="min-h-screen bg-slate-950 p-8 flex items-center justify-center">
                <div className="text-white">Loading automations...</div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-slate-950 p-8">
            <div className="max-w-7xl mx-auto">
                {/* Header */}
                <div className="mb-8">
                    <h1 className="text-3xl font-bold text-white mb-2">My Automations</h1>
                    <p className="text-slate-400">Track and manage your automation runs</p>
                </div>

                {/* Automations List */}
                <div className="bg-slate-900/50 border border-slate-800 rounded-xl overflow-hidden">
                    <table className="w-full text-left">
                        <thead className="bg-slate-800/50 border-b border-slate-800">
                            <tr>
                                <th className="px-6 py-4 font-semibold text-slate-300">Type</th>
                                <th className="px-6 py-4 font-semibold text-slate-300">Input</th>
                                <th className="px-6 py-4 font-semibold text-slate-300">Output</th>
                                <th className="px-6 py-4 font-semibold text-slate-300">Schedule</th>
                                <th className="px-6 py-4 font-semibold text-slate-300">Status</th>
                                <th className="px-6 py-4 font-semibold text-slate-300">Credits</th>
                                <th className="px-6 py-4 font-semibold text-slate-300">Created</th>
                                <th className="px-6 py-4 font-semibold text-slate-300 text-right">Actions</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-800">
                            {automations.map((auto) => (
                                <tr key={auto.id} className="hover:bg-slate-800/30 transition-colors">
                                    <td className="px-6 py-4">
                                        <div className="font-medium text-white">{auto.automation_type}</div>
                                    </td>
                                    <td className="px-6 py-4">
                                        <div className="text-slate-400 text-sm truncate max-w-xs">
                                            {auto.input_url ? (
                                                <a href={auto.input_url} target="_blank" rel="noopener" className="hover:text-blue-400">
                                                    🔗 {auto.input_url.substring(0, 40)}...
                                                </a>
                                            ) : (
                                                '—'
                                            )}
                                        </div>
                                    </td>
                                    <td className="px-6 py-4">
                                        <div className="text-slate-400 text-sm">
                                            {auto.output_method === 'email' ? (
                                                <span>📧 {auto.output_email}</span>
                                            ) : (
                                                <span>📊 Dashboard</span>
                                            )}
                                        </div>
                                    </td>
                                    <td className="px-6 py-4">
                                        <Badge variant="outline" className="text-slate-400 border-slate-700">
                                            {auto.schedule_type}
                                        </Badge>
                                    </td>
                                    <td className="px-6 py-4">
                                        {getStatusBadge(auto.status)}
                                        {auto.error_message && (
                                            <div className="text-xs text-red-400 mt-1 truncate">
                                                {auto.error_message}
                                            </div>
                                        )}
                                    </td>
                                    <td className="px-6 py-4 text-slate-400">
                                        {auto.credits_used}
                                    </td>
                                    <td className="px-6 py-4 text-slate-400 text-sm">
                                        {new Date(auto.created_at).toLocaleDateString()}
                                    </td>
                                    <td className="px-6 py-4 text-right">
                                        {auto.status === 'complete' && auto.output_method === 'dashboard' && (
                                            <Button
                                                size="sm"
                                                onClick={() => downloadResult(auto.id)}
                                                className="bg-blue-600 hover:bg-blue-700"
                                            >
                                                📥 Download
                                            </Button>
                                        )}
                                    </td>
                                </tr>
                            ))}
                            {automations.length === 0 && (
                                <tr>
                                    <td colSpan={8} className="px-6 py-12 text-center">
                                        <div className="text-slate-500">
                                            No automations yet. Create one from the marketplace!
                                            <br />
                                            <a href="/marketplace" className="text-blue-400 hover:underline mt-2 inline-block">
                                                Browse Workflows →
                                            </a>
                                        </div>
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
}
