import { useState, useEffect } from 'react'
import axios from 'axios'
import TicketForm from './components/TicketForm'
import TicketList from './components/TicketList'
import StatsDashboard from './components/StatsDashboard'
import { LayoutDashboard, Ticket as TicketIcon, PlusCircle } from 'lucide-react'

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:8001/api'

function App() {
    const [tickets, setTickets] = useState([])
    const [stats, setStats] = useState(null)
    const [loading, setLoading] = useState(true)
    const [activeTab, setActiveTab] = useState('list') // list, create, stats
    const [filters, setFilters] = useState({
        category: '',
        priority: '',
        status: '',
        search: ''
    })

    const fetchTickets = async () => {
        try {
            const params = new URLSearchParams()
            if (filters.category) params.append('category', filters.category)
            if (filters.priority) params.append('priority', filters.priority)
            if (filters.status) params.append('status', filters.status)
            if (filters.search) params.append('search', filters.search)

            const response = await axios.get(`${API_BASE_URL}/tickets/?${params.toString()}`)
            setTickets(response.data)
        } catch (error) {
            console.error('Error fetching tickets:', error)
        } finally {
            setLoading(false)
        }
    }

    const fetchStats = async () => {
        try {
            const response = await axios.get(`${API_BASE_URL}/tickets/stats/`)
            setStats(response.data)
        } catch (error) {
            console.error('Error fetching stats:', error)
        }
    }

    useEffect(() => {
        fetchTickets()
        fetchStats()
    }, [filters])

    const handleTicketCreated = () => {
        fetchTickets()
        fetchStats()
        setActiveTab('list')
    }

    const handleStatusChange = async (id, newStatus) => {
        try {
            await axios.patch(`${API_BASE_URL}/tickets/${id}/`, { status: newStatus })
            fetchTickets()
            fetchStats()
        } catch (error) {
            console.error('Error updating status:', error)
        }
    }

    return (
        <div className="min-height-screen bg-slate-950 text-slate-200">
            <nav className="border-b border-slate-800 bg-slate-900/50 backdrop-blur-md sticky top-0 z-50">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="flex items-center justify-between h-16">
                        <div className="flex items-center gap-2">
                            <div className="p-2 bg-blue-600 rounded-lg">
                                <TicketIcon className="w-6 h-6 text-white" />
                            </div>
                            <span className="text-xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-blue-400 to-indigo-400">
                                SupportFlow
                            </span>
                        </div>
                        <div className="flex gap-4">
                            <button
                                onClick={() => setActiveTab('list')}
                                className={`px-3 py-2 rounded-md transition-all flex items-center gap-2 ${activeTab === 'list' ? 'bg-blue-600/10 text-blue-400 border border-blue-600/20' : 'hover:bg-slate-800'}`}
                            >
                                <TicketIcon className="w-4 h-4" /> Tickets
                            </button>
                            <button
                                onClick={() => setActiveTab('stats')}
                                className={`px-3 py-2 rounded-md transition-all flex items-center gap-2 ${activeTab === 'stats' ? 'bg-blue-600/10 text-blue-400 border border-blue-600/20' : 'hover:bg-slate-800'}`}
                            >
                                <LayoutDashboard className="w-4 h-4" /> Dashboard
                            </button>
                            <button
                                onClick={() => setActiveTab('create')}
                                className={`px-4 py-2 rounded-lg bg-blue-600 hover:bg-blue-700 text-white transition-all flex items-center gap-2 font-medium shadow-lg shadow-blue-600/20`}
                            >
                                <PlusCircle className="w-4 h-4" /> New Ticket
                            </button>
                        </div>
                    </div>
                </div>
            </nav>

            <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
                {activeTab === 'create' && (
                    <div className="max-w-2xl mx-auto">
                        <h1 className="text-3xl font-bold mb-8">Submit a Support Ticket</h1>
                        <TicketForm onTicketCreated={handleTicketCreated} />
                    </div>
                )}

                {activeTab === 'list' && (
                    <div>
                        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 mb-8">
                            <h1 className="text-3xl font-bold">Support Tickets</h1>
                            <div className="flex flex-wrap gap-3">
                                <input
                                    type="text"
                                    placeholder="Search title/desc..."
                                    className="input-field max-w-[200px]"
                                    value={filters.search}
                                    onChange={(e) => setFilters({ ...filters, search: e.target.value })}
                                />
                                <select
                                    className="input-field max-w-[150px]"
                                    value={filters.category}
                                    onChange={(e) => setFilters({ ...filters, category: e.target.value })}
                                >
                                    <option value="">All Categories</option>
                                    <option value="billing">Billing</option>
                                    <option value="technical">Technical</option>
                                    <option value="account">Account</option>
                                    <option value="general">General</option>
                                </select>
                                <select
                                    className="input-field max-w-[150px]"
                                    value={filters.priority}
                                    onChange={(e) => setFilters({ ...filters, priority: e.target.value })}
                                >
                                    <option value="">All Priorities</option>
                                    <option value="low">Low</option>
                                    <option value="medium">Medium</option>
                                    <option value="high">High</option>
                                    <option value="critical">Critical</option>
                                </select>
                                <select
                                    className="input-field max-w-[150px]"
                                    value={filters.status}
                                    onChange={(e) => setFilters({ ...filters, status: e.target.value })}
                                >
                                    <option value="">All Statuses</option>
                                    <option value="open">Open</option>
                                    <option value="in_progress">In Progress</option>
                                    <option value="resolved">Resolved</option>
                                    <option value="closed">Closed</option>
                                </select>
                            </div>
                        </div>

                        {loading ? (
                            <div className="flex items-center justify-center h-64">
                                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
                            </div>
                        ) : (
                            <TicketList
                                tickets={tickets}
                                onStatusChange={handleStatusChange}
                            />
                        )}
                    </div>
                )}

                {activeTab === 'stats' && (
                    <div>
                        <h1 className="text-3xl font-bold mb-8">System Statistics</h1>
                        {stats ? <StatsDashboard stats={stats} /> : (
                            <div className="animate-pulse flex flex-col gap-4">
                                <div className="h-32 bg-slate-900 rounded-xl"></div>
                                <div className="grid grid-cols-2 gap-4">
                                    <div className="h-64 bg-slate-900 rounded-xl"></div>
                                    <div className="h-64 bg-slate-900 rounded-xl"></div>
                                </div>
                            </div>
                        )}
                    </div>
                )}
            </main>
        </div>
    )
}

export default App
