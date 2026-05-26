import { useState, useEffect } from 'react';
import ServiceStatus from '../components/ui/ServiceStatus';
import ServiceDetailModal from '../components/ui/ServiceDetailModal';
import { supervisionService } from '../services/supervisionService';
import { Loader2, Search, Filter, ShieldCheck, ShieldAlert, Layers } from 'lucide-react';

const Microservices = () => {
    const [rawServices, setRawServices] = useState([]);
    const [filteredServices, setFilteredServices] = useState([]);
    const [loading, setLoading] = useState(true);
    const [searchQuery, setSearchQuery] = useState("");
    const [filterStatus, setFilterStatus] = useState("all");
    const [selectedService, setSelectedService] = useState(null);
    const [isModalOpen, setIsModalOpen] = useState(false);

    useEffect(() => {
        const fetchStatuses = async () => {
            try {
                const data = await supervisionService.getStatus();

                // Group instances by service name
                const grouped = data.reduce((acc, current) => {
                    const existing = acc.find(s => s.name === current.serviceName);
                    if (existing) {
                        existing.instances += 1;
                        if (current.status === 'UP') existing.status = 'UP';
                        // Keep highest metrics if multiple instances
                        existing.cpuUsage = Math.max(existing.cpuUsage, current.cpuUsage || 0);
                        existing.memoryUsage = Math.max(existing.memoryUsage, current.memoryUsage || 0);
                    } else {
                        acc.push({
                            name: current.serviceName,
                            status: current.status,
                            instances: 1,
                            cpuUsage: current.cpuUsage || 0,
                            memoryUsage: current.memoryUsage || 0,
                            latency: current.latency || 0
                        });
                    }
                    return acc;
                }, []);

                setRawServices(grouped);
            } catch (error) {
                console.error("Erreur lors du chargement des services:", error);
            } finally {
                setLoading(false);
            }
        };

        fetchStatuses();
        const interval = setInterval(fetchStatuses, 20000);
        return () => clearInterval(interval);
    }, []);

    // Filter Logic
    useEffect(() => {
        let result = rawServices;
        if (searchQuery) {
            result = result.filter(s => s.name.toLowerCase().includes(searchQuery.toLowerCase()));
        }
        if (filterStatus !== "all") {
            result = result.filter(s => s.status === filterStatus);
        }
        setFilteredServices(result);
    }, [searchQuery, filterStatus, rawServices]);

    const handleOpenModal = (service) => {
        setSelectedService(service);
        setIsModalOpen(true);
    };

    const handleCloseModal = () => {
        setIsModalOpen(false);
        setSelectedService(null);
    };

    const stats = {
        total: rawServices.length,
        up: rawServices.filter(s => s.status === 'UP').length,
        down: rawServices.filter(s => s.status === 'DOWN').length
    };

    if (loading && rawServices.length === 0) {
        return (
            <div className="flex flex-col items-center justify-center h-[60vh] text-slate-900 dark:text-white">
                <Loader2 className="w-12 h-12 animate-spin mb-4 text-blue-500" />
                <p className="text-slate-500 dark:text-slate-400 font-medium animate-pulse uppercase tracking-widest text-xs">Synchronisation des micro-services...</p>
            </div>
        );
    }

    return (
        <div className="space-y-8 animate-in fade-in duration-700 p-2">
            {/* Header Section */}
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
                <div>
                    <h1 className="text-4xl font-black text-slate-900 dark:text-white tracking-tighter mb-2">
                        Microservices <span className="text-gradient">Supervision</span>
                    </h1>
                    <p className="text-slate-500 dark:text-slate-400 text-sm font-medium">Suivi en temps réel des performances et de la santé des services.</p>
                </div>
                <div className="flex items-center gap-4 bg-white/50 dark:bg-slate-900/50 p-1.5 rounded-2xl border border-black/5 dark:border-white/10 shadow-2xl backdrop-blur-md">
                    <div className="flex items-center gap-3 px-6 py-3 bg-emerald-500/10 rounded-xl border border-emerald-500/20">
                        <ShieldCheck className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
                        <div>
                            <p className="text-[10px] text-emerald-600/70 dark:text-emerald-400/70 font-black uppercase tracking-widest">UP</p>
                            <p className="text-xl font-bold text-emerald-600 dark:text-emerald-400">{stats.up}</p>
                        </div>
                    </div>
                    <div className="flex items-center gap-3 px-6 py-3 bg-red-500/10 rounded-xl border border-red-500/20">
                        <ShieldAlert className="w-5 h-5 text-red-600 dark:text-red-400" />
                        <div>
                            <p className="text-[10px] text-red-600/70 dark:text-red-400/70 font-black uppercase tracking-widest">DOWN</p>
                            <p className="text-xl font-bold text-red-600 dark:text-red-400">{stats.down}</p>
                        </div>
                    </div>
                    <div className="flex items-center gap-3 px-6 py-3 bg-blue-500/10 rounded-xl border border-blue-500/20">
                        <Layers className="w-5 h-5 text-blue-600 dark:text-blue-400" />
                        <div>
                            <p className="text-[10px] text-blue-600/70 dark:text-blue-400/70 font-black uppercase tracking-widest">TOTAL</p>
                            <p className="text-xl font-bold text-blue-600 dark:text-blue-400">{stats.total}</p>
                        </div>
                    </div>
                </div>
            </div>

            {/* Controls Section */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                <div className="md:col-span-3 relative group">
                    <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-500 group-focus-within:text-blue-500 transition-colors" />
                    <input
                        type="text"
                        placeholder="Rechercher un service..."
                        className="w-full bg-white dark:bg-slate-900/50 border border-black/5 dark:border-white/10 rounded-2xl py-4 pl-12 pr-4 text-slate-900 dark:text-white placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500/50 transition-all shadow-xl backdrop-blur-md"
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                    />
                </div>
                <div className="relative">
                    <Filter className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
                    <select
                        className="w-full bg-white dark:bg-slate-900/50 border border-black/5 dark:border-white/10 rounded-2xl py-4 pl-11 pr-4 text-slate-900 dark:text-white focus:outline-none appearance-none cursor-pointer shadow-xl backdrop-blur-md"
                        value={filterStatus}
                        onChange={(e) => setFilterStatus(e.target.value)}
                    >
                        <option value="all" className="bg-white dark:bg-slate-900 text-slate-900 dark:text-white">Tous les statuts</option>
                        <option value="UP" className="bg-white dark:bg-slate-900 text-slate-900 dark:text-white">UP uniquement</option>
                        <option value="DOWN" className="bg-white dark:bg-slate-900 text-slate-900 dark:text-white">DOWN uniquement</option>
                    </select>
                </div>
            </div>

            {/* Services Grid */}
            {filteredServices.length === 0 ? (
                <div className="bg-white/5 border border-dashed border-white/10 rounded-3xl p-12 text-center">
                    <p className="text-slate-500 font-medium italic">Aucun service ne correspond à votre recherche.</p>
                </div>
            ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {filteredServices.map((service) => (
                        <ServiceStatus
                            key={service.name}
                            service={service}
                            onCheckHealth={() => handleOpenModal(service)}
                        />
                    ))}
                </div>
            )}

            <div className="flex items-center justify-between text-[10px] font-black text-slate-500 tracking-widest uppercase border-t border-white/5 pt-6">
                <p>© 2026 NETPULSE NOC LIVE SYSTEM</p>
                <div className="flex items-center gap-2">
                    <div className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse"></div>
                    <p>Système de supervision actif</p>
                </div>
            </div>

            <ServiceDetailModal 
                service={selectedService}
                isOpen={isModalOpen}
                onClose={handleCloseModal}
            />
        </div>
    );
};

export default Microservices;