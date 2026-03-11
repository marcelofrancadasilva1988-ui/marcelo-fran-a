/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { 
  Users, 
  UserPlus, 
  Search, 
  Phone, 
  Mail, 
  Calendar, 
  CreditCard, 
  Trash2, 
  Edit2, 
  CheckCircle2, 
  Clock, 
  XCircle,
  TrendingUp,
  Filter,
  ChevronRight,
  BarChart3,
  FileText,
  DollarSign,
  PieChart as PieChartIcon,
  Download
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer, 
  PieChart, 
  Pie, 
  Cell,
  Legend
} from 'recharts';

interface Customer {
  id: number;
  name: string;
  cpf: string;
  birth_date: string;
  phone: string;
  email: string;
  plan_type: string;
  plan_value: number;
  status: string;
  created_at: string;
}

interface Stats {
  daily: { count: number; total: number | null };
  monthly: { count: number; total: number | null };
  yearly: { count: number; total: number | null };
  byPlan: { plan_type: string; count: number; total: number }[];
}

const PLAN_TYPES = ['Individual', 'Familiar', 'Empresarial', 'Sênior'];
const STATUS_OPTIONS = ['Lead', 'Em Contato', 'Fechado', 'Cancelado'];
const COLORS = ['#10b981', '#3b82f6', '#f59e0b', '#8b5cf6'];

type View = 'customers' | 'dashboard' | 'reports';

export default function App() {
  const [activeView, setActiveView] = useState<View>('customers');
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [stats, setStats] = useState<Stats | null>(null);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingCustomer, setEditingCustomer] = useState<Customer | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [loading, setLoading] = useState(true);
  const [formData, setFormData] = useState({
    name: '',
    cpf: '',
    birth_date: '',
    phone: '',
    email: '',
    plan_type: 'Individual',
    plan_value: 0,
    status: 'Lead'
  });

  useEffect(() => {
    fetchCustomers();
    fetchStats();
  }, []);

  const fetchCustomers = async () => {
    try {
      const response = await fetch('/api/customers');
      const data = await response.json();
      setCustomers(data);
    } catch (error) {
      console.error('Error fetching customers:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchStats = async () => {
    try {
      const response = await fetch('/api/stats');
      const data = await response.json();
      setStats(data);
    } catch (error) {
      console.error('Error fetching stats:', error);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const url = editingCustomer ? `/api/customers/${editingCustomer.id}` : '/api/customers';
    const method = editingCustomer ? 'PUT' : 'POST';

    try {
      const response = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData)
      });

      if (response.ok) {
        fetchCustomers();
        fetchStats();
        setIsFormOpen(false);
        setEditingCustomer(null);
        resetForm();
      } else {
        const error = await response.json();
        alert(error.error || 'Erro ao salvar cliente');
      }
    } catch (error) {
      console.error('Error saving customer:', error);
    }
  };

  const resetForm = () => {
    setFormData({
      name: '',
      cpf: '',
      birth_date: '',
      phone: '',
      email: '',
      plan_type: 'Individual',
      plan_value: 0,
      status: 'Lead'
    });
  };

  const handleDelete = async (id: number) => {
    if (!confirm('Tem certeza que deseja excluir este cliente?')) return;
    try {
      await fetch(`/api/customers/${id}`, { method: 'DELETE' });
      fetchCustomers();
      fetchStats();
    } catch (error) {
      console.error('Error deleting customer:', error);
    }
  };

  const handleEdit = (customer: Customer) => {
    setEditingCustomer(customer);
    setFormData({
      name: customer.name,
      cpf: customer.cpf,
      birth_date: customer.birth_date,
      phone: customer.phone,
      email: customer.email,
      plan_type: customer.plan_type,
      plan_value: customer.plan_value,
      status: customer.status
    });
    setIsFormOpen(true);
  };

  const filteredCustomers = customers.filter(c => 
    c.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
    c.cpf.includes(searchTerm)
  );

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(value);
  };

  const exportReport = () => {
    const closedSales = customers.filter(c => c.status === 'Fechado');
    const csvContent = [
      ['Nome', 'CPF', 'Tipo de Plano', 'Valor', 'Data da Venda'],
      ...closedSales.map(c => [c.name, c.cpf, c.plan_type, c.plan_value, new Date(c.created_at).toLocaleDateString()])
    ].map(e => e.join(",")).join("\n");

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement("a");
    const url = URL.createObjectURL(blob);
    link.setAttribute("href", url);
    link.setAttribute("download", `relatorio_vendas_${new Date().toISOString().split('T')[0]}.csv`);
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="min-h-screen bg-slate-50 font-sans text-slate-900">
      {/* Sidebar / Header */}
      <header className="bg-emerald-600 text-white shadow-lg sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-6 py-4 flex flex-col md:flex-row justify-between items-center gap-4">
          <div className="flex items-center gap-3">
            <div className="bg-white p-2 rounded-lg">
              <Users className="text-emerald-600 w-8 h-8" />
            </div>
            <div>
              <h1 className="text-2xl font-bold tracking-tight">Med Saúde</h1>
              <p className="text-emerald-100 text-sm">Portal de Gestão de Vendas</p>
            </div>
          </div>
          
          <nav className="flex bg-emerald-700/50 p-1 rounded-xl">
            <TabButton active={activeView === 'customers'} onClick={() => setActiveView('customers')} icon={<Users size={18} />} label="Clientes" />
            <TabButton active={activeView === 'dashboard'} onClick={() => setActiveView('dashboard')} icon={<BarChart3 size={18} />} label="Dashboard" />
            <TabButton active={activeView === 'reports'} onClick={() => setActiveView('reports')} icon={<FileText size={18} />} label="Relatórios" />
          </nav>

          <button 
            onClick={() => {
              setEditingCustomer(null);
              resetForm();
              setIsFormOpen(true);
            }}
            className="bg-white text-emerald-600 px-4 py-2 rounded-xl font-semibold flex items-center gap-2 hover:bg-emerald-50 transition-colors shadow-sm whitespace-nowrap"
          >
            <UserPlus size={20} />
            Novo Cliente
          </button>
        </div>
      </header>

      <main className="max-w-7xl mx-auto p-6 space-y-8">
        <AnimatePresence mode="wait">
          {activeView === 'customers' && (
            <motion.div 
              key="customers"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="space-y-8"
            >
              {/* Stats Grid */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <StatCard 
                  title="Total de Clientes" 
                  value={customers.length} 
                  icon={<Users className="text-blue-500" />} 
                  color="bg-blue-50"
                />
                <StatCard 
                  title="Vendas Fechadas" 
                  value={customers.filter(c => c.status === 'Fechado').length} 
                  icon={<CheckCircle2 className="text-emerald-500" />} 
                  color="bg-emerald-50"
                />
                <StatCard 
                  title="Novos Leads" 
                  value={customers.filter(c => c.status === 'Lead').length} 
                  icon={<TrendingUp className="text-orange-500" />} 
                  color="bg-orange-50"
                />
              </div>

              {/* Search and Filters */}
              <div className="bg-white p-4 rounded-2xl shadow-sm border border-slate-200 flex flex-col md:flex-row gap-4 items-center justify-between">
                <div className="relative w-full md:w-96">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={20} />
                  <input 
                    type="text" 
                    placeholder="Buscar por nome ou CPF..." 
                    className="w-full pl-10 pr-4 py-2 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 transition-all"
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                  />
                </div>
              </div>

              {/* Customer Table */}
              <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="bg-slate-50 border-bottom border-slate-200">
                        <th className="p-4 font-semibold text-slate-600 text-sm uppercase tracking-wider">Cliente</th>
                        <th className="p-4 font-semibold text-slate-600 text-sm uppercase tracking-wider">Contato</th>
                        <th className="p-4 font-semibold text-slate-600 text-sm uppercase tracking-wider">Plano</th>
                        <th className="p-4 font-semibold text-slate-600 text-sm uppercase tracking-wider">Valor</th>
                        <th className="p-4 font-semibold text-slate-600 text-sm uppercase tracking-wider">Status</th>
                        <th className="p-4 font-semibold text-slate-600 text-sm uppercase tracking-wider text-right">Ações</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      <AnimatePresence mode='popLayout'>
                        {filteredCustomers.map((customer) => (
                          <motion.tr 
                            layout
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            exit={{ opacity: 0 }}
                            key={customer.id} 
                            className="hover:bg-slate-50 transition-colors group"
                          >
                            <td className="p-4">
                              <div className="flex items-center gap-3">
                                <div className="w-10 h-10 rounded-full bg-emerald-100 text-emerald-700 flex items-center justify-center font-bold">
                                  {customer.name.charAt(0)}
                                </div>
                                <div>
                                  <p className="font-semibold text-slate-900">{customer.name}</p>
                                  <p className="text-xs text-slate-500 font-mono">{customer.cpf}</p>
                                </div>
                              </div>
                            </td>
                            <td className="p-4">
                              <div className="space-y-1">
                                <div className="flex items-center gap-2 text-sm text-slate-600">
                                  <Phone size={14} /> {customer.phone}
                                </div>
                                <div className="flex items-center gap-2 text-sm text-slate-600">
                                  <Mail size={14} /> {customer.email}
                                </div>
                              </div>
                            </td>
                            <td className="p-4">
                              <span className="px-3 py-1 rounded-full bg-slate-100 text-slate-700 text-xs font-medium border border-slate-200">
                                {customer.plan_type}
                              </span>
                            </td>
                            <td className="p-4 font-medium text-slate-700">
                              {formatCurrency(customer.plan_value)}
                            </td>
                            <td className="p-4">
                              <StatusBadge status={customer.status} />
                            </td>
                            <td className="p-4 text-right">
                              <div className="flex justify-end gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                                <button 
                                  onClick={() => handleEdit(customer)}
                                  className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                                >
                                  <Edit2 size={18} />
                                </button>
                                <button 
                                  onClick={() => handleDelete(customer.id)}
                                  className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                                >
                                  <Trash2 size={18} />
                                </button>
                              </div>
                            </td>
                          </motion.tr>
                        ))}
                      </AnimatePresence>
                    </tbody>
                  </table>
                </div>
              </div>
            </motion.div>
          )}

          {activeView === 'dashboard' && stats && (
            <motion.div 
              key="dashboard"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="space-y-8"
            >
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <DashboardStatCard 
                  title="Vendas Hoje" 
                  count={stats.daily.count} 
                  total={stats.daily.total || 0} 
                  icon={<Clock className="text-blue-500" />}
                />
                <DashboardStatCard 
                  title="Vendas no Mês" 
                  count={stats.monthly.count} 
                  total={stats.monthly.total || 0} 
                  icon={<Calendar className="text-emerald-500" />}
                />
                <DashboardStatCard 
                  title="Vendas no Ano" 
                  count={stats.yearly.count} 
                  total={stats.yearly.total || 0} 
                  icon={<TrendingUp className="text-purple-500" />}
                />
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                <div className="bg-white p-6 rounded-3xl shadow-sm border border-slate-200">
                  <h3 className="text-lg font-bold mb-6 flex items-center gap-2">
                    <BarChart3 className="text-emerald-600" /> Vendas por Tipo de Plano (Valor)
                  </h3>
                  <div className="h-80">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={stats.byPlan}>
                        <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                        <XAxis dataKey="plan_type" axisLine={false} tickLine={false} tick={{fill: '#64748b', fontSize: 12}} />
                        <YAxis axisLine={false} tickLine={false} tick={{fill: '#64748b', fontSize: 12}} />
                        <Tooltip 
                          cursor={{fill: '#f8fafc'}}
                          contentStyle={{borderRadius: '12px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)'}}
                          formatter={(value: number) => formatCurrency(value)}
                        />
                        <Bar dataKey="total" fill="#10b981" radius={[6, 6, 0, 0]} />
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                </div>

                <div className="bg-white p-6 rounded-3xl shadow-sm border border-slate-200">
                  <h3 className="text-lg font-bold mb-6 flex items-center gap-2">
                    <PieChartIcon className="text-emerald-600" /> Distribuição de Vendas (Qtd)
                  </h3>
                  <div className="h-80">
                    <ResponsiveContainer width="100%" height="100%">
                      <PieChart>
                        <Pie
                          data={stats.byPlan}
                          cx="50%"
                          cy="50%"
                          innerRadius={60}
                          outerRadius={100}
                          paddingAngle={5}
                          dataKey="count"
                          nameKey="plan_type"
                        >
                          {stats.byPlan.map((entry, index) => (
                            <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                          ))}
                        </Pie>
                        <Tooltip 
                          contentStyle={{borderRadius: '12px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)'}}
                        />
                        <Legend verticalAlign="bottom" height={36}/>
                      </PieChart>
                    </ResponsiveContainer>
                  </div>
                </div>
              </div>
            </motion.div>
          )}

          {activeView === 'reports' && (
            <motion.div 
              key="reports"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="space-y-6"
            >
              <div className="flex justify-between items-center">
                <h2 className="text-2xl font-bold text-slate-800">Relatório de Vendas</h2>
                <button 
                  onClick={exportReport}
                  className="flex items-center gap-2 bg-slate-800 text-white px-4 py-2 rounded-xl hover:bg-slate-900 transition-colors"
                >
                  <Download size={18} /> Exportar CSV
                </button>
              </div>

              <div className="bg-white rounded-3xl shadow-sm border border-slate-200 overflow-hidden">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="bg-slate-50 border-bottom border-slate-200">
                      <th className="p-4 font-semibold text-slate-600 text-sm">Cliente</th>
                      <th className="p-4 font-semibold text-slate-600 text-sm">Plano</th>
                      <th className="p-4 font-semibold text-slate-600 text-sm">Valor</th>
                      <th className="p-4 font-semibold text-slate-600 text-sm">Data</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {customers.filter(c => c.status === 'Fechado').map((customer) => (
                      <tr key={customer.id} className="hover:bg-slate-50 transition-colors">
                        <td className="p-4">
                          <p className="font-semibold">{customer.name}</p>
                          <p className="text-xs text-slate-500">{customer.cpf}</p>
                        </td>
                        <td className="p-4">
                          <span className="px-2 py-1 bg-slate-100 rounded-lg text-xs font-medium">{customer.plan_type}</span>
                        </td>
                        <td className="p-4 font-medium text-emerald-600">
                          {formatCurrency(customer.plan_value)}
                        </td>
                        <td className="p-4 text-slate-500 text-sm">
                          {new Date(customer.created_at).toLocaleDateString('pt-BR')}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </main>

      {/* Modal Form */}
      <AnimatePresence>
        {isFormOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsFormOpen(false)}
              className="absolute inset-0 bg-slate-900/40 backdrop-blur-sm"
            />
            <motion.div 
              initial={{ scale: 0.95, opacity: 0, y: 20 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.95, opacity: 0, y: 20 }}
              className="relative bg-white rounded-3xl shadow-2xl w-full max-w-2xl overflow-hidden"
            >
              <div className="bg-emerald-600 p-6 text-white flex justify-between items-center">
                <h2 className="text-xl font-bold">{editingCustomer ? 'Editar Cliente' : 'Cadastrar Novo Cliente'}</h2>
                <button onClick={() => setIsFormOpen(false)} className="hover:bg-white/20 p-1 rounded-lg transition-colors">
                  <XCircle size={24} />
                </button>
              </div>
              
              <form onSubmit={handleSubmit} className="p-8 space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-2">
                    <label className="text-sm font-semibold text-slate-700">Nome Completo</label>
                    <input 
                      required
                      type="text" 
                      className="w-full px-4 py-2 border border-slate-200 rounded-xl focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 outline-none"
                      value={formData.name}
                      onChange={(e) => setFormData({...formData, name: e.target.value})}
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm font-semibold text-slate-700">CPF</label>
                    <input 
                      required
                      type="text" 
                      placeholder="000.000.000-00"
                      className="w-full px-4 py-2 border border-slate-200 rounded-xl focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 outline-none"
                      value={formData.cpf}
                      onChange={(e) => setFormData({...formData, cpf: e.target.value})}
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm font-semibold text-slate-700">Data de Nascimento</label>
                    <input 
                      type="date" 
                      className="w-full px-4 py-2 border border-slate-200 rounded-xl focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 outline-none"
                      value={formData.birth_date}
                      onChange={(e) => setFormData({...formData, birth_date: e.target.value})}
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm font-semibold text-slate-700">Telefone</label>
                    <input 
                      type="tel" 
                      placeholder="(00) 00000-0000"
                      className="w-full px-4 py-2 border border-slate-200 rounded-xl focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 outline-none"
                      value={formData.phone}
                      onChange={(e) => setFormData({...formData, phone: e.target.value})}
                    />
                  </div>
                  <div className="space-y-2 md:col-span-2">
                    <label className="text-sm font-semibold text-slate-700">E-mail</label>
                    <input 
                      type="email" 
                      className="w-full px-4 py-2 border border-slate-200 rounded-xl focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 outline-none"
                      value={formData.email}
                      onChange={(e) => setFormData({...formData, email: e.target.value})}
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm font-semibold text-slate-700">Tipo de Plano</label>
                    <select 
                      className="w-full px-4 py-2 border border-slate-200 rounded-xl focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 outline-none appearance-none bg-white"
                      value={formData.plan_type}
                      onChange={(e) => setFormData({...formData, plan_type: e.target.value})}
                    >
                      {PLAN_TYPES.map(p => <option key={p} value={p}>{p}</option>)}
                    </select>
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm font-semibold text-slate-700">Valor do Plano (R$)</label>
                    <input 
                      type="number" 
                      step="0.01"
                      className="w-full px-4 py-2 border border-slate-200 rounded-xl focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 outline-none"
                      value={formData.plan_value}
                      onChange={(e) => setFormData({...formData, plan_value: parseFloat(e.target.value) || 0})}
                    />
                  </div>
                  <div className="space-y-2 md:col-span-2">
                    <label className="text-sm font-semibold text-slate-700">Status</label>
                    <select 
                      className="w-full px-4 py-2 border border-slate-200 rounded-xl focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 outline-none appearance-none bg-white"
                      value={formData.status}
                      onChange={(e) => setFormData({...formData, status: e.target.value})}
                    >
                      {STATUS_OPTIONS.map(s => <option key={s} value={s}>{s}</option>)}
                    </select>
                  </div>
                </div>

                <div className="flex justify-end gap-3 pt-6">
                  <button 
                    type="button"
                    onClick={() => setIsFormOpen(false)}
                    className="px-6 py-2 text-slate-600 font-semibold hover:bg-slate-100 rounded-xl transition-colors"
                  >
                    Cancelar
                  </button>
                  <button 
                    type="submit"
                    className="px-8 py-2 bg-emerald-600 text-white font-bold rounded-xl hover:bg-emerald-700 transition-colors shadow-lg shadow-emerald-600/20"
                  >
                    {editingCustomer ? 'Salvar Alterações' : 'Cadastrar Cliente'}
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}

function TabButton({ active, onClick, icon, label }: { active: boolean, onClick: () => void, icon: React.ReactNode, label: string }) {
  return (
    <button 
      onClick={onClick}
      className={`flex items-center gap-2 px-4 py-2 rounded-lg transition-all ${active ? 'bg-white text-emerald-600 shadow-sm' : 'text-emerald-50 hover:bg-white/10'}`}
    >
      {icon}
      <span className="font-semibold text-sm">{label}</span>
    </button>
  );
}

function StatCard({ title, value, icon, color }: { title: string, value: number, icon: React.ReactNode, color: string }) {
  return (
    <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200 flex items-center gap-4">
      <div className={`p-3 rounded-xl ${color}`}>
        {icon}
      </div>
      <div>
        <p className="text-sm text-slate-500 font-medium">{title}</p>
        <p className="text-2xl font-bold text-slate-900">{value}</p>
      </div>
    </div>
  );
}

function DashboardStatCard({ title, count, total, icon }: { title: string, count: number, total: number, icon: React.ReactNode }) {
  return (
    <div className="bg-white p-6 rounded-3xl shadow-sm border border-slate-200 space-y-4">
      <div className="flex justify-between items-start">
        <div className="p-2 bg-slate-50 rounded-lg">{icon}</div>
        <span className="text-xs font-bold text-emerald-600 bg-emerald-50 px-2 py-1 rounded-full">+{count} vendas</span>
      </div>
      <div>
        <p className="text-sm text-slate-500 font-medium">{title}</p>
        <p className="text-2xl font-bold text-slate-900">
          {new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(total)}
        </p>
      </div>
    </div>
  );
}

function StatusBadge({ status }: { status: string }) {
  const styles: Record<string, string> = {
    'Lead': 'bg-blue-100 text-blue-700 border-blue-200',
    'Em Contato': 'bg-orange-100 text-orange-700 border-orange-200',
    'Fechado': 'bg-emerald-100 text-emerald-700 border-emerald-200',
    'Cancelado': 'bg-red-100 text-red-700 border-red-200'
  };

  return (
    <span className={`px-3 py-1 rounded-full text-xs font-bold border ${styles[status] || 'bg-slate-100 text-slate-700'}`}>
      {status}
    </span>
  );
}
