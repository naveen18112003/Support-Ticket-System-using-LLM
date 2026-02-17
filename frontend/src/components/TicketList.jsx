import { Clock, Tag, AlertTriangle, CheckCircle2, ChevronRight } from 'lucide-react'

const getPriorityColor = (priority) => {
    switch (priority) {
        case 'critical': return 'text-red-400 bg-red-400/10 border-red-400/20';
        case 'high': return 'text-orange-400 bg-orange-400/10 border-orange-400/20';
        case 'medium': return 'text-yellow-400 bg-yellow-400/10 border-yellow-400/20';
        default: return 'text-blue-400 bg-blue-400/10 border-blue-400/20';
    }
}

const getStatusIcon = (status) => {
    switch (status) {
        case 'resolved':
        case 'closed': return <CheckCircle2 className="w-4 h-4 text-emerald-400" />;
        case 'in_progress': return <Clock className="w-4 h-4 text-amber-400" />;
        default: return <AlertTriangle className="w-4 h-4 text-blue-400" />;
    }
}

export default function TicketList({ tickets, onStatusChange }) {
    if (tickets.length === 0) {
        return (
            <div className="card p-12 text-center text-slate-500">
                No tickets found.
            </div>
        )
    }

    return (
        <div className="space-y-4">
            {tickets.map((ticket) => (
                <div key={ticket.id} className="card hover:border-slate-700 transition-colors group">
                    <div className="p-6">
                        <div className="flex justify-between items-start mb-4">
                            <div className="space-y-1">
                                <h3 className="text-xl font-semibold text-white group-hover:text-blue-400 transition-colors">
                                    {ticket.title}
                                </h3>
                                <div className="flex items-center gap-4 text-sm text-slate-500">
                                    <div className="flex items-center gap-1">
                                        <Clock className="w-3 h-3" />
                                        {new Date(ticket.created_at).toLocaleDateString()}
                                    </div>
                                    <div className="flex items-center gap-1 uppercase tracking-wider text-xs font-bold">
                                        <Tag className="w-3 h-3" />
                                        {ticket.category}
                                    </div>
                                </div>
                            </div>
                            <div className={`px-2 py-1 rounded border text-xs font-bold uppercase tracking-widest ${getPriorityColor(ticket.priority)}`}>
                                {ticket.priority}
                            </div>
                        </div>

                        <p className="text-slate-400 mb-6 line-clamp-2">
                            {ticket.description}
                        </p>

                        <div className="flex items-center justify-between pt-4 border-t border-slate-800/50">
                            <div className="flex items-center gap-2">
                                {getStatusIcon(ticket.status)}
                                <span className="text-sm font-medium capitalize text-slate-300">
                                    {ticket.status.replace('_', ' ')}
                                </span>
                            </div>

                            <div className="flex items-center gap-2">
                                <select
                                    className="bg-slate-800 text-xs border border-slate-700 rounded px-2 py-1 outline-none focus:ring-1 focus:ring-blue-500"
                                    value={ticket.status}
                                    onChange={(e) => onStatusChange(ticket.id, e.target.value)}
                                >
                                    <option value="open">Open</option>
                                    <option value="in_progress">In Progress</option>
                                    <option value="resolved">Resolved</option>
                                    <option value="closed">Closed</option>
                                </select>
                            </div>
                        </div>
                    </div>
                </div>
            ))}
        </div>
    )
}
