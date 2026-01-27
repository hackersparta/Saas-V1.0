'use client'

import { useEffect, useRef, useState } from 'react'

interface Node {
    id: string
    x: number
    y: number
    type: 'trigger' | 'action' | 'condition' | 'ai'
    label: string
    active?: number
}

interface Connection {
    from: string
    to: string
}

interface Particle {
    x: number
    y: number
    progress: number
    path: Connection
    speed: number
    color: string
}

export function NodeGraph() {
    const canvasRef = useRef<HTMLCanvasElement>(null)
    const [mousePos, setMousePos] = useState({ x: 0, y: 0 })

    useEffect(() => {
        const canvas = canvasRef.current
        if (!canvas) return
        const ctx = canvas.getContext('2d')
        if (!ctx) return

        let animationFrameId: number
        let nodes: Node[] = []
        let connections: Connection[] = []
        let particles: Particle[] = []

        const initGraph = () => {
            const w = window.innerWidth
            const h = window.innerHeight
            const cx = w / 2
            const cy = h / 2

            nodes = []
            connections = []

            // Helper to add a cluster
            const createCluster = (poxX: number, posY: number, prefix: string, scale: number = 1) => {
                const n = [
                    { id: `${prefix}_t`, x: poxX, y: posY - 100 * scale, type: 'trigger', label: 'Trigger' },
                    { id: `${prefix}_ai`, x: poxX + 100 * scale, y: posY, type: 'ai', label: 'AI Process' },
                    { id: `${prefix}_db`, x: poxX - 100 * scale, y: posY + 50 * scale, type: 'action', label: 'Store' },
                    { id: `${prefix}_end`, x: poxX, y: posY + 150 * scale, type: 'trigger', label: 'Done' },
                ] as Node[]

                nodes.push(...n)

                connections.push(
                    { from: `${prefix}_t`, to: `${prefix}_ai` },
                    { from: `${prefix}_t`, to: `${prefix}_db` },
                    { from: `${prefix}_ai`, to: `${prefix}_end` },
                    { from: `${prefix}_db`, to: `${prefix}_end` }
                )
            }

            // 1. Central "Master" Workflow (Behind Title - Faded)
            // We keep this but maybe push it slightly down or make it wider
            nodes.push(
                { id: 'c_1', x: cx - 200, y: cy - 150, type: 'trigger', label: 'Input' },
                { id: 'c_2', x: cx + 200, y: cy - 150, type: 'action', label: 'Process' },
                { id: 'c_3', x: cx, y: cy + 200, type: 'ai', label: 'Core AI' },
            )
            connections.push(
                { from: 'c_1', to: 'c_3' },
                { from: 'c_2', to: 'c_3' }
            )

            // 2. Left Side Cluster (Vertical Integration)
            createCluster(w * 0.15, h * 0.4, 'left', 0.8)

            // 3. Right Side Cluster (Data Pipeline)
            createCluster(w * 0.85, h * 0.6, 'right', 0.8)

            // 4. Top/Bottom Scattered Nodes (Background Noise)
            nodes.push(
                { id: 'top_1', x: w * 0.3, y: h * 0.15, type: 'condition', label: 'Filter' },
                { id: 'top_2', x: w * 0.7, y: h * 0.1, type: 'action', label: 'Webhook' },
                { id: 'bot_1', x: w * 0.4, y: h * 0.85, type: 'trigger', label: 'Schedule' },
                { id: 'bot_2', x: w * 0.6, y: h * 0.9, type: 'action', label: 'Log' },
            )

            // Connect scattered nodes loosely to clusters to form a "mesh"
            connections.push(
                { from: 'left_ai', to: 'c_1' },
                { from: 'right_db', to: 'c_2' },
                { from: 'top_1', to: 'c_1' },
                { from: 'c_3', to: 'bot_1' }
            )
        }

        const resize = () => {
            canvas.width = window.innerWidth
            canvas.height = window.innerHeight
            initGraph()
        }
        window.addEventListener('resize', resize)
        resize()

        const render = () => {
            ctx.clearRect(0, 0, canvas.width, canvas.height)

            connections.forEach(conn => {
                const start = nodes.find(n => n.id === conn.from)!
                const end = nodes.find(n => n.id === conn.to)!

                ctx.beginPath()
                ctx.moveTo(start.x, start.y)
                // Smoother, wider curves for full screen feel
                const cp1x = start.x + (end.x - start.x) * 0.5
                const cp1y = start.y
                const cp2x = start.x + (end.x - start.x) * 0.5
                const cp2y = end.y

                ctx.bezierCurveTo(cp1x, cp1y, cp2x, cp2y, end.x, end.y)

                const grad = ctx.createLinearGradient(start.x, start.y, end.x, end.y)
                grad.addColorStop(0, 'rgba(59, 130, 246, 0.05)')
                grad.addColorStop(1, 'rgba(147, 51, 234, 0.05)')

                ctx.strokeStyle = grad
                ctx.lineWidth = 1
                ctx.stroke()
            })

            nodes.forEach(node => {
                if (node.active && node.active > 0) node.active -= 0.02

                const dx = mousePos.x - node.x
                const dy = mousePos.y - node.y
                const dist = Math.sqrt(dx * dx + dy * dy)

                // Parallax/Repulsion effect
                if (dist < 300) {
                    node.x -= dx * 0.005
                    node.y -= dy * 0.005
                }

                const isActive = node.active && node.active > 0

                ctx.fillStyle = node.type === 'ai' ? '#1e1b4b' : '#0f172a'
                ctx.strokeStyle = isActive ? '#a855f7' : '#334155'
                ctx.lineWidth = isActive ? 2 : 1

                // Smaller nodes for cleaner look
                const w = 90
                const h = 28
                ctx.beginPath()
                ctx.roundRect(node.x - w / 2, node.y - h / 2, w, h, 8)
                ctx.fill()
                ctx.stroke()

                // Minimal dots
                ctx.beginPath()
                ctx.arc(node.x - w / 2 + 10, node.y, 3, 0, Math.PI * 2)
                ctx.fillStyle = node.type === 'ai' ? '#d8b4fe' : (node.type === 'trigger' ? '#86efac' : '#93c5fd')
                ctx.fill()

                // Text (Faded)
                ctx.fillStyle = isActive ? '#fff' : '#475569'
                ctx.font = '10px Inter, sans-serif'
                ctx.textAlign = 'left'
                ctx.fillText(node.label, node.x - w / 2 + 20, node.y + 3)
            })

            // Gentle Particles
            if (Math.random() < 0.1) {
                const triggers = nodes.filter(n => Math.random() < 0.3) // Random start points
                if (triggers.length > 0) {
                    const startNode = triggers[0]
                    const possibleConns = connections.filter(c => c.from === startNode.id)
                    if (possibleConns.length > 0) {
                        const conn = possibleConns[Math.floor(Math.random() * possibleConns.length)]
                        particles.push({
                            x: 0, y: 0, progress: 0, path: conn,
                            speed: 0.005 + Math.random() * 0.01, // Slower, elegant speed
                            color: Math.random() > 0.5 ? '#60a5fa' : '#c084fc'
                        })
                        startNode.active = 1.0
                    }
                }
            }

            for (let i = particles.length - 1; i >= 0; i--) {
                const p = particles[i]
                p.progress += p.speed

                if (p.progress >= 1) {
                    const end = nodes.find(n => n.id === p.path.to)!
                    end.active = 1.0

                    // 50% chance to continue
                    if (Math.random() < 0.5) {
                        const nextConns = connections.filter(c => c.from === end.id)
                        if (nextConns.length > 0) {
                            const nextConn = nextConns[Math.floor(Math.random() * nextConns.length)]
                            particles.push({
                                x: 0, y: 0, progress: 0, path: nextConn,
                                speed: p.speed, color: p.color
                            })
                        }
                    }

                    particles.splice(i, 1)
                    continue
                }

                const start = nodes.find(n => n.id === p.path.from)!
                const end = nodes.find(n => n.id === p.path.to)!

                const t = p.progress
                const cp1x = start.x + (end.x - start.x) * 0.5
                const cp2x = start.x + (end.x - start.x) * 0.5

                const x = Math.pow(1 - t, 3) * start.x + 3 * Math.pow(1 - t, 2) * t * cp1x + 3 * (1 - t) * Math.pow(t, 2) * cp2x + Math.pow(t, 3) * end.x
                const y = Math.pow(1 - t, 3) * start.y + 3 * Math.pow(1 - t, 2) * t * start.y + 3 * (1 - t) * Math.pow(t, 2) * end.y + Math.pow(t, 3) * end.y

                ctx.beginPath()
                ctx.arc(x, y, 2, 0, Math.PI * 2) // Small elegant particles
                ctx.fillStyle = p.color
                ctx.shadowColor = p.color
                ctx.shadowBlur = 5
                ctx.fill()
            }

            animationFrameId = requestAnimationFrame(render)
        }
        render()

        return () => {
            window.removeEventListener('resize', resize)
            cancelAnimationFrame(animationFrameId)
        }
    }, [mousePos])

    return (
        <canvas
            ref={canvasRef}
            className="fixed inset-0 pointer-events-none z-0 opacity-40" // Kept low opacity for background feel
            onMouseMove={(e) => {
                const rect = e.currentTarget.getBoundingClientRect()
                setMousePos({ x: e.clientX - rect.left, y: e.clientY - rect.top })
            }}
        />
    )
}
