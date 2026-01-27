'use client'

export function BentoGrid() {
    return (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 max-w-7xl mx-auto p-4">

            {/* Feature 1 - Vertical */}
            <div className="md:col-span-1 rounded-3xl bg-white/[0.03] border border-white/10 p-8 flex flex-col gap-6 group hover:border-white/20 transition-all hover:-translate-y-1 duration-500">
                <div className="h-12 w-12 rounded-2xl bg-gradient-to-br from-blue-500/20 to-cyan-500/20 flex items-center justify-center text-blue-400 font-bold border border-blue-500/10">
                    AI
                </div>
                <div>
                    <h3 className="text-2xl font-bold text-white mb-2">Multi-Model Agents</h3>
                    <p className="text-white/50 leading-relaxed">Switch between GPT-4, Claude 3, and Llama 3 instantly. Orchestrate complex chains without code.</p>
                </div>
                <div className="mt-auto h-32 bg-gradient-to-t from-blue-500/10 to-transparent rounded-xl border-t border-white/5" />
            </div>

            {/* Feature 2 - Large Wide */}
            <div className="md:col-span-2 rounded-3xl bg-white/[0.03] border border-white/10 p-8 flex flex-col justify-between group hover:border-white/20 transition-all hover:-translate-y-1 duration-500 relative overflow-hidden">
                <div className="z-10 relative">
                    <div className="h-12 w-12 rounded-2xl bg-gradient-to-br from-purple-500/20 to-pink-500/20 flex items-center justify-center text-purple-400 font-bold border border-purple-500/10 mb-6">
                        🔒
                    </div>
                    <h3 className="text-2xl font-bold text-white mb-2">Secure Sandbox Environment</h3>
                    <p className="text-white/50 max-w-md leading-relaxed">Every workflow execution runs in an isolated Firecracker VM. Your data never leaks, and resources are strictly metered.</p>
                </div>
                {/* Visual Flair */}
                <div className="absolute right-0 top-0 bottom-0 w-1/3 bg-gradient-to-l from-purple-500/10 to-transparent" />
                <div className="absolute -right-10 -bottom-10 w-64 h-64 bg-purple-500/20 blur-[100px] rounded-full pointer-events-none" />
            </div>

            {/* Feature 3 - Small */}
            <div className="md:col-span-1 rounded-3xl bg-white/[0.03] border border-white/10 p-8 group hover:border-white/20 transition-all hover:-translate-y-1 duration-500">
                <div className="h-12 w-12 rounded-2xl bg-gradient-to-br from-green-500/20 to-emerald-500/20 flex items-center justify-center text-green-400 font-bold mb-6 border border-green-500/10">
                    ⚡
                </div>
                <h3 className="text-xl font-bold text-white mb-2">Real-time Webhooks</h3>
                <p className="text-sm text-white/50 leading-relaxed">Sub-millisecond latency for event-driven architectures.</p>
            </div>

            {/* Feature 4 - Small */}
            <div className="md:col-span-1 rounded-3xl bg-white/[0.03] border border-white/10 p-8 group hover:border-white/20 transition-all hover:-translate-y-1 duration-500">
                <div className="h-12 w-12 rounded-2xl bg-gradient-to-br from-orange-500/20 to-yellow-500/20 flex items-center justify-center text-orange-400 font-bold mb-6 border border-orange-500/10">
                    📊
                </div>
                <h3 className="text-xl font-bold text-white mb-2">Detailed Analytics</h3>
                <p className="text-sm text-white/50 leading-relaxed">Track execution costs, success rates, and bottlenecks.</p>
            </div>

            {/* Feature 5 - Small */}
            <div className="md:col-span-1 rounded-3xl bg-white/[0.03] border border-white/10 p-8 group hover:border-white/20 transition-all hover:-translate-y-1 duration-500">
                <div className="h-12 w-12 rounded-2xl bg-gradient-to-br from-red-500/20 to-rose-500/20 flex items-center justify-center text-red-400 font-bold mb-6 border border-red-500/10">
                    🔄
                </div>
                <h3 className="text-xl font-bold text-white mb-2">Auto-Scaling</h3>
                <p className="text-sm text-white/50 leading-relaxed">Infrastructure that grows with your workload automatically.</p>
            </div>
        </div>
    )
}
