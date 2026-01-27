'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import Link from 'next/link';

export default function LoginPage() {
    const router = useRouter();
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);

    const handleLogin = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);
        setError('');

        try {
            const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000';
            console.log('🚀 Login attempt with API_URL:', API_URL);
            const res = await fetch(`${API_URL}/auth/login`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
                body: new URLSearchParams({ username: email, password: password }),
            });

            if (!res.ok) {
                throw new Error('Invalid credentials');
            }

            const data = await res.json();
            localStorage.setItem('token', data.access_token);
            router.push('/dashboard');
        } catch (err: any) {
            setError(err.message || 'Login failed');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen relative flex items-center justify-center p-6 overflow-hidden">
            {/* Background */}
            <div className="space-bg" />
            <div className="stars" />
            <div className="absolute top-[-10%] left-[-10%] w-[40%] aspect-square bg-primary-600/10 rounded-full blur-[120px] animate-pulse-slow" />
            <div className="absolute bottom-[-10%] right-[-10%] w-[40%] aspect-square bg-purple-600/10 rounded-full blur-[120px] animate-pulse-slow delay-700" />

            <div className="w-full max-w-md relative z-10">
                <div className="glass-card p-10 relative overflow-hidden group">
                    {/* Decorative element */}
                    <div className="absolute top-0 right-0 w-32 h-32 bg-primary-500/10 rounded-full translate-x-16 -translate-y-16 group-hover:scale-110 transition-transform duration-700" />

                    <div className="text-center relative">
                        <div className="inline-flex items-center justify-center w-16 h-16 bg-white/5 rounded-2xl mb-6 border border-white/10 group-hover:rotate-12 transition-transform duration-500">
                            <span className="text-3xl">🌌</span>
                        </div>
                        <h2 className="text-4xl font-black tracking-tight text-white mb-2">
                            Welcome Back
                        </h2>
                        <p className="text-white/40 font-light mb-10 tracking-wide uppercase text-[10px]">
                            Enter the FlowSaaS dimension
                        </p>
                    </div>

                    <form className="space-y-6" onSubmit={handleLogin}>
                        <div className="space-y-4">
                            <div className="relative group/input">
                                <Input
                                    type="email"
                                    placeholder="Mission Control Email"
                                    required
                                    className="bg-white/5 border-white/10 h-14 px-6 focus:bg-white/10 focus:border-primary-500 outline-none transition-all placeholder:text-white/20"
                                    value={email}
                                    onChange={(e) => setEmail(e.target.value)}
                                />
                            </div>
                            <div className="relative group/input">
                                <Input
                                    type="password"
                                    placeholder="Secure Access Key"
                                    required
                                    className="bg-white/5 border-white/10 h-14 px-6 focus:bg-white/10 focus:border-primary-500 outline-none transition-all placeholder:text-white/20"
                                    value={password}
                                    onChange={(e) => setPassword(e.target.value)}
                                />
                            </div>
                        </div>

                        {error && (
                            <div className="text-red-400 text-xs text-center bg-red-500/10 p-4 rounded-xl border border-red-500/20 backdrop-blur-md animate-pulse">
                                {error}
                            </div>
                        )}

                        <button
                            type="submit"
                            className="btn-warp w-full py-4 rounded-xl font-black uppercase tracking-widest text-sm"
                            disabled={loading}
                        >
                            {loading ? 'Initiating Link...' : 'Enter System'}
                        </button>
                    </form>

                    <div className="mt-10 text-center">
                        <Link href="/signup" className="text-xs text-white/30 hover:text-primary-400 transition-colors tracking-widest uppercase">
                            New Explorer? <span className="text-white font-bold underline underline-offset-4">Create Identity</span>
                        </Link>
                    </div>
                </div>

                <div className="mt-8 text-center">
                    <Link href="/" className="text-[10px] text-white/20 hover:text-white transition-colors tracking-[0.3em] font-black uppercase">
                        &larr; Return to Base
                    </Link>
                </div>
            </div>
        </div>
    );
}
