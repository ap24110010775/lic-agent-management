import { useState, useEffect } from 'react';
import axios from 'axios';
import { 
  Users, 
  FileText, 
  AlertCircle, 
  TrendingUp,
  IndianRupee,
  Calendar,
  Search
} from 'lucide-react';
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer 
} from 'recharts';
import { motion } from 'framer-motion';

const Dashboard = () => {
  const [stats, setStats] = useState({
    totalCustomers: 0,
    totalPolicies: 0,
    upcomingDue: 0,
    overdue: 0,
    monthlyCollection: 0,
    chartData: []
  });
  const [policies, setPolicies] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        const [statsRes, policiesRes] = await Promise.all([
          axios.get('http://localhost:5000/api/dashboard/stats'),
          axios.get('http://localhost:5000/api/policies')
        ]);
        setStats(statsRes.data);
        setPolicies(policiesRes.data);
      } catch (error) {
        console.error("Error fetching dashboard data:", error);
      } finally {
        setLoading(false);
      }
    };
    fetchDashboardData();
  }, []);

  if (loading) {
    return (
      <div className="flex h-full items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-lic-blue"></div>
      </div>
    );
  }

  const statCards = [
    { title: 'Total Customers', value: stats.totalCustomers, icon: <Users className="text-blue-500 h-6 w-6" />, bg: 'bg-blue-50' },
    { title: 'Active Policies', value: stats.totalPolicies, icon: <FileText className="text-indigo-500 h-6 w-6" />, bg: 'bg-indigo-50' },
    { title: 'Upcoming Dues (30d)', value: stats.upcomingDue, icon: <Calendar className="text-yellow-500 h-6 w-6" />, bg: 'bg-yellow-50' },
    { title: 'Overdue Payments', value: stats.overdue, icon: <AlertCircle className="text-red-500 h-6 w-6" />, bg: 'bg-red-50' },
  ];

  // Crash-proof search filter on Overview page
  const filteredPolicies = policies.filter(p => {
    const policyNum = p.policyNumber || '';
    const name = p.customer?.fullName || '';
    const phone = p.customer?.phoneNumber || '';
    const type = p.policyType || '';
    const query = searchTerm.toLowerCase();
    
    return policyNum.toLowerCase().includes(query) ||
           name.toLowerCase().includes(query) ||
           phone.includes(query) ||
           type.toLowerCase().includes(query);
  });

  return (
    <div className="space-y-8">
      <div className="flex justify-between items-center">
        <h1 className="text-2xl font-bold text-gray-900">Overview</h1>
        <div className="bg-white px-4 py-2 rounded-lg border border-gray-200 shadow-sm flex items-center gap-2">
          <Calendar className="h-4 w-4 text-gray-500" />
          <span className="text-sm font-medium text-gray-600">Current Month</span>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {statCards.map((stat, index) => (
          <motion.div 
            key={index}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3, delay: index * 0.1 }}
            className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm hover:shadow-md transition-shadow"
          >
            <div className="flex justify-between items-start">
              <div>
                <p className="text-sm font-medium text-gray-500 mb-1">{stat.title}</p>
                <h3 className="text-3xl font-bold text-gray-900">{stat.value}</h3>
              </div>
              <div className={`${stat.bg} p-3 rounded-xl`}>
                {stat.icon}
              </div>
            </div>
          </motion.div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Main Chart */}
        <motion.div 
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.4 }}
          className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm lg:col-span-2"
        >
          <div className="flex justify-between items-center mb-6">
            <h2 className="text-lg font-bold text-gray-900">Collection Trends</h2>
          </div>
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={stats.chartData}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f3f4f6" />
                <XAxis dataKey="name" axisLine={false} tickLine={false} />
                <YAxis axisLine={false} tickLine={false} tickFormatter={(value) => `₹${value}`} />
                <Tooltip cursor={{fill: '#f3f4f6'}} contentStyle={{borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)'}}/>
                <Bar dataKey="collections" fill="#3b82f6" radius={[4, 4, 0, 0]} barSize={40} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </motion.div>

        {/* Current Month Summary */}
        <motion.div 
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.4, delay: 0.2 }}
          className="bg-gradient-to-br from-lic-blue to-blue-600 p-6 rounded-2xl shadow-md text-white flex flex-col justify-between"
        >
          <div>
            <h2 className="text-lg font-medium text-blue-100 mb-1">This Month's Collection</h2>
            <div className="flex items-center gap-2 mb-4">
              <IndianRupee className="h-8 w-8 text-yellow-400" />
              <span className="text-4xl font-bold">{stats.monthlyCollection.toLocaleString('en-IN')}</span>
            </div>
            <p className="text-sm text-blue-200">
              Active ledger feed
            </p>
          </div>

          <div className="mt-8 space-y-4">
            <div className="bg-white/10 p-4 rounded-xl backdrop-blur-sm">
              <div className="flex justify-between items-center mb-2">
                <span className="text-sm font-medium">Target Progress</span>
                <span className="text-sm font-bold">75%</span>
              </div>
              <div className="w-full bg-blue-900/50 rounded-full h-2">
                <div className="bg-yellow-400 h-2 rounded-full" style={{ width: '75%' }}></div>
              </div>
            </div>
            <a 
              href="/dashboard/reports"
              className="block w-full py-3 bg-white text-lic-blue rounded-xl font-bold hover:bg-gray-50 transition-colors shadow-sm text-center"
            >
              Go to Reports
            </a>
          </div>
        </motion.div>
      </div>

      {/* Global Lookup & Search Directory */}
      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
        <div className="p-6 border-b border-gray-100 bg-gray-50/50 flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
          <div>
            <h2 className="text-lg font-bold text-gray-900">Global Customer & Policy Lookup Directory</h2>
            <p className="text-xs text-gray-500 mt-0.5">Direct search access to all policy details, frequencies, sum assureds, and due dates from your starting page.</p>
          </div>
          <div className="relative w-full max-w-md">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-gray-400" />
            <input 
              type="text" 
              placeholder="Search by customer name, phone, policy #, or plan type..." 
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2.5 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-lic-blue text-sm shadow-sm"
            />
          </div>
        </div>

        <div className="overflow-x-auto">
          {filteredPolicies.length === 0 ? (
            <div className="p-8 text-center text-gray-500">
              No matching records found in your directory.
            </div>
          ) : (
            <table className="w-full text-left text-sm text-gray-600">
              <thead className="bg-gray-50 text-gray-700 text-xs uppercase font-semibold border-b border-gray-200">
                <tr>
                  <th className="px-6 py-4">Customer Profile</th>
                  <th className="px-6 py-4">Policy Number</th>
                  <th className="px-6 py-4">Plan Name</th>
                  <th className="px-6 py-4">Premium (Freq)</th>
                  <th className="px-6 py-4">Next Due Date</th>
                  <th className="px-6 py-4">Policy Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {filteredPolicies.map((p, idx) => (
                  <tr key={p._id || idx} className="hover:bg-blue-50/20 transition-colors">
                    <td className="px-6 py-4">
                      <div className="font-semibold text-gray-900">{p.customer?.fullName || 'Unknown Customer'}</div>
                      <div className="text-xs text-gray-500">{p.customer?.phoneNumber || 'No Contact'}</div>
                    </td>
                    <td className="px-6 py-4 font-mono text-xs text-gray-700 font-bold">{p.policyNumber}</td>
                    <td className="px-6 py-4 font-medium text-gray-800">{p.policyType}</td>
                    <td className="px-6 py-4 font-semibold text-gray-700">₹{p.premiumAmount} <span className="text-xs font-normal text-gray-500">({p.premiumFrequency})</span></td>
                    <td className="px-6 py-4 font-medium text-red-600">{p.nextDueDate ? new Date(p.nextDueDate).toLocaleDateString() : 'N/A'}</td>
                    <td className="px-6 py-4">
                      <span className={`inline-block px-2.5 py-0.5 rounded-full text-xs font-semibold ${
                        p.paymentStatus === 'Active' ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'
                      }`}>{p.paymentStatus || 'Active'}</span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
