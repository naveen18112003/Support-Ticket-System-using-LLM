import { BarChart3, PieChart, Activity, Users, Ticket as TicketIcon } from 'lucide-react'

export default function StatsDashboard({ stats }) {
    const StatCard = ({ title, value, icon: Icon, color }) => (
        <div className="card p-6 flex items-center justify-between">
            <div>
                <p className="text-sm text-slate-500 font-medium">{title}</p>
                <p className="text-3xl font-bold mt-1 text-white">{value}</p>
            </div>
            <div className={`p-3 rounded-xl bg-opacity-10 ${color}`}>
                <Icon className={`w-6 h-6 ${color.replace('bg-', 'text-')}`} />
            </div>
        </div>
    )

    const Breakdown = ({ title, data, type }) => (
        <div className="card p-6">
            <h3 className="text-lg font-semibold mb-6 flex items-center gap-2">
                {type === 'priority' ? <AlertTriangle className="w-5 h-5 text-amber-400" /> : <Tag className="w-5 h-5 text-blue-400" />}
                {title}
            </h3>
            <div className="space-y-4">
                {Object.entries(data).map(([key, value]) => {
                    const total = Object.values(data).reduce((a, b) => a + b, 0)
                    const percentage = total > 0 ? (value / total) * 100 : 0

                    return (
                        <div key={key} className="space-y-1">
                            <div className="flex justify-between text-sm">
                                <span className="capitalize text-slate-400">{key}</span>
                                <span className="font-medium text-slate-200">{value}</span>
                            </div>
                            <div className="h-2 bg-slate-800 rounded-full overflow-hidden">
                                <div
                                    className={`h-full transition-all duration-500 ${type === 'priority' ? 'bg-amber-500' : 'bg-blue-500'}`}
                                    style={{ width: `${percentage}%` }}
                                />
                            </div>
                        </div>
                    )
                })}
            </div>
        </div>
    )

    return (
        <div className="space-y-8">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                <StatCard
                    title="Total Tickets"
                    value={stats.total_tickets}
                    icon={TicketIcon}
                    color="bg-blue-600"
                />
                <StatCard
                    title="Open Tickets"
                    value={stats.open_tickets}
                    icon={Activity}
                    color="bg-orange-600"
                />
                <StatCard
                    title="Avg Per Day"
                    value={stats.avg_tickets_per_day}
                    icon={BarChart3}
                    color="bg-emerald-600"
                />
                <StatCard
                    title="Active Users"
                    value="--"
                    icon={Users}
                    color="bg-indigo-600"
                />
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                <Breakdown
                    title="Priority Breakdown"
                    data={stats.priority_breakdown}
                    type="priority"
                />
                <Breakdown
                    title="Category Breakdown"
                    data={stats.category_breakdown}
                    type="category"
                />
            </div>
        </div>
    )
}

function AlertTriangle({ className }) {
    return (
        <svg
            xmlns="http://www.w3.org/2000/svg"
            width="24"
            height="24"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            className={className}
        >
            <path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3Z" />
            <path d="M12 9v4" />
            <path d="M12 17h.01" />
        </svg>
    )
}

function Tag({ className }) {
    return (
        <svg
            xmlns="http://www.w3.org/2000/svg"
            width="24"
            height="24"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            className={className}
        >
            <path d="M12 2H2v10l9.29 9.29c.94.94 2.48.94 3.42 0l6.58-6.58c.94-.94.94-2.48 0-3.42L12 2Z" />
            <path d="M7 7h.01" />
        </svg>
    )
}
