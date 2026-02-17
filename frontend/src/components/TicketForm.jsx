import { useState } from 'react'
import axios from 'axios'
import { Sparkles, Loader2, Send } from 'lucide-react'

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:8001/api'

export default function TicketForm({ onTicketCreated }) {
    const [formData, setFormData] = useState({
        title: '',
        description: '',
        category: 'general',
        priority: 'low',
    })
    const [isClassifying, setIsClassifying] = useState(false)
    const [isSubmitting, setIsSubmitting] = useState(false)

    const handleDescriptionBlur = async () => {
        if (formData.description.length < 10) return

        setIsClassifying(true)
        try {
            const response = await axios.post(`${API_BASE_URL}/tickets/classify/`, {
                description: formData.description
            })

            setFormData(prev => ({
                ...prev,
                category: response.data.suggested_category || prev.category,
                priority: response.data.suggested_priority || prev.priority
            }))
        } catch (error) {
            console.error('Classification error:', error)
        } finally {
            setIsClassifying(false)
        }
    }

    const handleSubmit = async (e) => {
        e.preventDefault()
        setIsSubmitting(true)
        try {
            await axios.post(`${API_BASE_URL}/tickets/`, formData)
            setFormData({
                title: '',
                description: '',
                category: 'general',
                priority: 'low',
            })
            onTicketCreated()
        } catch (error) {
            console.error('Error creating ticket:', error)
        } finally {
            setIsSubmitting(false)
        }
    }

    return (
        <form onSubmit={handleSubmit} className="card p-8 space-y-6">
            <div className="space-y-2">
                <label className="block text-sm font-medium text-slate-400">Title</label>
                <input
                    required
                    maxLength={200}
                    className="input-field"
                    placeholder="What's the issue?"
                    value={formData.title}
                    onChange={e => setFormData({ ...formData, title: e.target.value })}
                />
            </div>

            <div className="space-y-2">
                <div className="flex justify-between items-center">
                    <label className="block text-sm font-medium text-slate-400">Description</label>
                    {isClassifying && (
                        <div className="flex items-center gap-2 text-xs text-blue-400 animate-pulse">
                            <Sparkles className="w-3 h-3" />
                            AI is analyzing...
                        </div>
                    )}
                </div>
                <textarea
                    required
                    rows={5}
                    className="input-field resize-none"
                    placeholder="Provide more details about your problem..."
                    value={formData.description}
                    onChange={e => setFormData({ ...formData, description: e.target.value })}
                    onBlur={handleDescriptionBlur}
                />
            </div>

            <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                    <label className="block text-sm font-medium text-slate-400">Category</label>
                    <select
                        className="input-field"
                        value={formData.category}
                        onChange={e => setFormData({ ...formData, category: e.target.value })}
                    >
                        <option value="billing">Billing</option>
                        <option value="technical">Technical</option>
                        <option value="account">Account</option>
                        <option value="general">General</option>
                    </select>
                </div>
                <div className="space-y-2">
                    <label className="block text-sm font-medium text-slate-400">Priority</label>
                    <select
                        className="input-field"
                        value={formData.priority}
                        onChange={e => setFormData({ ...formData, priority: e.target.value })}
                    >
                        <option value="low">Low</option>
                        <option value="medium">Medium</option>
                        <option value="high">High</option>
                        <option value="critical">Critical</option>
                    </select>
                </div>
            </div>

            <button
                disabled={isSubmitting || isClassifying}
                type="submit"
                className="btn-primary w-full flex items-center justify-center gap-2"
            >
                {isSubmitting ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                    <Send className="w-4 h-4" />
                )}
                Submit Ticket
            </button>

            <p className="text-xs text-center text-slate-500">
                AI will automatically suggest category and priority based on your description.
            </p>
        </form>
    )
}
