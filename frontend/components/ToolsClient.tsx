'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';

interface Tool {
    id: string;
    name: string;
    slug: string;
    description: string;
    category: string;
    icon: string;
    usage_count: number;
}

interface Category {
    name: string;
    count: number;
}

export default function ToolsClient() {
    const router = useRouter();
    const [tools, setTools] = useState<Tool[]>([]);
    const [categories, setCategories] = useState<Category[]>([]);
    const [selectedCategory, setSelectedCategory] = useState<string>('All');
    const [searchQuery, setSearchQuery] = useState('');
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        // Fetch all tools
        fetch('http://localhost:8000/tools/')
            .then(res => res.json())
            .then(data => {
                setTools(data);
                setLoading(false);
            });

        // Fetch categories
        fetch('http://localhost:8000/tools/categories')
            .then(res => res.json())
            .then(data => setCategories(data));
    }, []);

    const filteredTools = tools.filter(tool => {
        const matchesCategory = selectedCategory === 'All' || tool.category === selectedCategory;
        const matchesSearch = tool.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
            tool.description.toLowerCase().includes(searchQuery.toLowerCase());
        return matchesCategory && matchesSearch;
    });

    return (
        <div className="min-h-screen bg-slate-950 text-white">
            <div className="container mx-auto px-4 py-12">
                {/* Header */}
                <div className="mb-12">
                    <script
                        type="application/ld+json"
                        dangerouslySetInnerHTML={{
                            __html: JSON.stringify({
                                "@context": "https://schema.org",
                                "@type": "CollectionPage",
                                "name": "Free Online Developer Tools",
                                "description": "Collection of 100+ free online developer utilities",
                                "url": "https://flowsaas.com/tools",
                                "numberOfItems": tools.length
                            })
                        }}
                    />
                    <Button
                        variant="ghost"
                        onClick={() => router.push('/')}
                        className="mb-4 text-slate-400 hover:text-white"
                    >
                        ← Back to Home
                    </Button>
                    <h1 className="text-5xl font-bold mb-4">All Free Tools</h1>
                    <p className="text-xl text-slate-400">
                        Browse our complete collection of {tools.length} free online tools
                    </p>
                </div>

                {/* Search Bar */}
                <div className="mb-8">
                    <input
                        type="text"
                        placeholder="Search tools..."
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        className="w-full max-w-2xl px-6 py-4 bg-slate-900 border border-slate-800 rounded-lg text-white placeholder-slate-500 focus:outline-none focus:border-blue-500"
                    />
                </div>

                {/* Category Filter */}
                <div className="mb-8 flex flex-wrap gap-3">
                    <button
                        onClick={() => setSelectedCategory('All')}
                        className={`px-6 py-2 rounded-full transition-colors ${selectedCategory === 'All'
                            ? 'bg-blue-600 text-white'
                            : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
                            }`}
                    >
                        All Tools
                    </button>
                    {categories.map((cat) => (
                        <button
                            key={cat.name}
                            onClick={() => setSelectedCategory(cat.name)}
                            className={`px-6 py-2 rounded-full transition-colors ${selectedCategory === cat.name
                                ? 'bg-blue-600 text-white'
                                : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
                                }`}
                        >
                            {cat.name} ({cat.count})
                        </button>
                    ))}
                </div>

                {/* Tools Grid */}
                {loading ? (
                    <div className="text-center text-slate-400">Loading tools...</div>
                ) : (
                    <>
                        <div className="mb-4 text-slate-400">
                            Showing {filteredTools.length} tools
                        </div>
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                            {filteredTools.map((tool) => (
                                <div
                                    key={tool.id}
                                    onClick={() => router.push(`/tools/${tool.slug}`)}
                                    className="bg-slate-900/50 p-6 rounded-xl border border-slate-800 hover:border-blue-500 transition-all cursor-pointer group hover:scale-105"
                                >
                                    <div className="text-4xl mb-3">{tool.icon}</div>
                                    <h3 className="text-lg font-semibold text-white mb-2 group-hover:text-blue-400 transition-colors">
                                        {tool.name}
                                    </h3>
                                    <p className="text-sm text-slate-400 line-clamp-2 mb-3">
                                        {tool.description}
                                    </p>
                                    <div className="flex items-center justify-between text-xs">
                                        <span className="text-blue-400">{tool.category}</span>
                                        <span className="text-slate-500">{tool.usage_count} uses</span>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </>
                )}
            </div>
        </div>
    );
}
