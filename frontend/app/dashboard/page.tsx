'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from "@/components/ui/button";

export default function Dashboard() {
    const router = useRouter();
    const [user, setUser] = useState<any>(null);

    const [executions, setExecutions] = useState<any[]>([]);

    useEffect(() => {
        const token = localStorage.getItem('token');
        if (!token) {
            router.push('/login');
            return;
        }

        // Fetch User Stats
        fetch('http://localhost:8000/auth/me', {
            headers: { 'Authorization': `Bearer ${token}` }
        })
            .then(res => {
                if (!res.ok) throw new Error('Unauthorized');
                return res.json();
            })
            .then(data => setUser(data))
            .catch(() => {
                localStorage.removeItem('token');
                router.push('/login');
            });

        // Fetch Recent Executions
        fetch('http://localhost:8000/executions/', {
            headers: { 'Authorization': `Bearer ${token}` }
        })
            .then(res => res.json())
            .then(data => {
                if (Array.isArray(data)) {
                    setExecutions(data);
                }
            })
            .catch(err => console.error("Failed to load executions:", err));

    }, [router]);

    if (!user) return <div className="text-white p-8">Loading dashboard...</div>;

    return (
        <div className="min-h-screen bg-slate-950 p-8 text-slate-100">
            <div className="max-w-6xl mx-auto">
                <header className="flex justify-between items-center mb-12 border-b border-slate-800 pb-6">
                    <div>
                        <h1 className="text-3xl font-bold">Dashboard</h1>
                        <p className="text-slate-400">Welcome back, {user.email}</p>
                    </div>
                    <div className="flex items-center gap-4">
                        {user.is_admin && (
                            <Button
                                variant="outline"
                                className="bg-blue-600/20 text-blue-400 border-blue-600/30 hover:bg-blue-600/30"
                                onClick={() => router.push('/admin')}
                            >
                                🛡️ Admin Panel
                            </Button>
                        )}
                        <div className="bg-slate-900 px-4 py-2 rounded-lg border border-slate-800">
                            <span className="text-sm text-slate-400">Credits:</span>
                            <span className="ml-2 font-bold text-blue-400">{user.credits}</span>
                        </div>
                        <Button variant="outline" onClick={() => {
                            localStorage.removeItem('token');
                            router.push('/login');
                        }}>Sign Out</Button>
                    </div>
                </header>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-12">
                    <div className="bg-slate-900/50 p-6 rounded-xl border border-slate-800">
                        <h3 className="text-slate-400 text-sm font-medium">Active Automations</h3>
                        <p className="text-3xl font-bold mt-2">{user.active_automations_count || 0}</p>
                    </div>
                    <div className="bg-slate-900/50 p-6 rounded-xl border border-slate-800">
                        <h3 className="text-slate-400 text-sm font-medium">Total Executions</h3>
                        <p className="text-3xl font-bold mt-2">{user.total_executions_count || 0}</p>
                    </div>
                    <div className="bg-slate-900/50 p-6 rounded-xl border border-slate-800">
                        <h3 className="text-slate-400 text-sm font-medium">Success Rate</h3>
                        <p className="text-3xl font-bold mt-2 text-green-400">{user.success_rate !== undefined ? user.success_rate + '%' : '-'}</p>
                    </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                    <div className="bg-slate-900/50 p-6 rounded-xl border border-slate-800 min-h-[300px]">
                        <h2 className="text-xl font-bold mb-4">Recent Activity</h2>

                        {executions.length === 0 ? (
                            <div className="text-center text-slate-500 py-12">
                                No executions yet. Activate a template to get started.
                            </div>
                        ) : (
                            <div className="space-y-4">
                                {executions.map((exec: any) => (
                                    <div key={exec.id} className="flex justify-between items-center p-3 bg-slate-900 rounded-lg border border-slate-800">
                                        <div>
                                            <div className="flex items-center gap-2">
                                                <div className={`w-2 h-2 rounded-full ${exec.status === 'SUCCESS' ? 'bg-green-500' :
                                                    exec.status === 'FAILED' ? 'bg-red-500' : 'bg-yellow-500'
                                                    }`} />
                                                <span className="font-medium text-slate-200">Execution</span>
                                            </div>
                                            <p className="text-xs text-slate-500 mt-1">
                                                {new Date(exec.started_at).toLocaleString()}
                                            </p>
                                        </div>
                                        <div className="text-right">
                                            <span className={`text-xs px-2 py-1 rounded-full ${exec.status === 'SUCCESS' ? 'bg-green-500/10 text-green-400' :
                                                exec.status === 'FAILED' ? 'bg-red-500/10 text-red-400' : 'bg-yellow-500/10 text-yellow-400'
                                                }`}>
                                                {exec.status}
                                            </span>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}

                        <div className="mt-8">
                            <Button className="w-full" onClick={() => router.push('/marketplace')}>
                                Browse Marketplace
                            </Button>
                        </div>
                    </div>

                    <div className="bg-gradient-to-br from-blue-900/20 to-purple-900/20 p-6 rounded-xl border border-blue-900/30">
                        <h2 className="text-xl font-bold mb-4">Quick Actions</h2>
                        <div className="space-y-4">
                            <Button className="w-full justify-start" variant="ghost" onClick={() => router.push('/credentials')}>
                                🔐 Manage Credentials
                            </Button>
                            <Button className="w-full justify-start" variant="ghost" onClick={() => router.push('/credits')}>
                                💳 Top Up Credits
                            </Button>
                            {user.is_admin && (
                                <Button className="w-full justify-start text-indigo-400 hover:text-indigo-300 hover:bg-indigo-400/10" variant="ghost" onClick={() => router.push('/admin/ai-generator')}>
                                    ✨ Generate Workflow (AI)
                                </Button>
                            )}
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
