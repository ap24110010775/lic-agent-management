import { Link } from 'react-router-dom';
import { Shield, TrendingUp, Calendar, Bell } from 'lucide-react';
import { motion } from 'framer-motion';

const Landing = () => {
  return (
    <div className="min-h-screen bg-gray-50 flex flex-col font-sans">
      <nav className="bg-white shadow-sm py-4 px-6 md:px-12 flex justify-between items-center">
        <div className="flex items-center gap-2">
          <Shield className="text-lic-blue h-8 w-8" />
          <span className="text-xl font-bold text-lic-blue">LIC Premium Tracker</span>
        </div>
        <div className="space-x-4">
          <Link to="/login" className="text-gray-600 hover:text-lic-blue font-medium transition-colors">Login</Link>
          <Link to="/register" className="bg-lic-blue text-white px-5 py-2 rounded-lg hover:bg-blue-800 transition-colors shadow-md">Register</Link>
        </div>
      </nav>

      <main className="flex-grow flex flex-col items-center justify-center text-center px-4 py-20 relative overflow-hidden">
        
        {/* Background blobs for modern look */}
        <div className="absolute top-[-10%] left-[-10%] w-96 h-96 bg-blue-200 rounded-full mix-blend-multiply filter blur-3xl opacity-50 animate-blob"></div>
        <div className="absolute top-[20%] right-[-10%] w-72 h-72 bg-yellow-200 rounded-full mix-blend-multiply filter blur-3xl opacity-50 animate-blob animation-delay-2000"></div>

        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="z-10 max-w-3xl"
        >
          <h1 className="text-5xl md:text-6xl font-extrabold text-gray-900 leading-tight mb-6 tracking-tight">
            Manage Your LIC Agency <span className="text-transparent bg-clip-text bg-gradient-to-r from-lic-blue to-blue-500">Like a Pro</span>
          </h1>
          <p className="text-xl text-gray-600 mb-10 max-w-2xl mx-auto">
            The complete CRM solution for LIC agents. Track customers, policies, premium due dates, and collections all in one beautiful dashboard.
          </p>
          <Link to="/register" className="bg-lic-blue text-white px-8 py-4 rounded-xl text-lg font-semibold hover:bg-blue-800 transition-all shadow-lg hover:shadow-xl transform hover:-translate-y-1 inline-block">
            Get Started Free
          </Link>
        </motion.div>

        <motion.div 
          initial={{ opacity: 0, y: 40 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.2 }}
          className="mt-24 grid grid-cols-1 md:grid-cols-3 gap-8 max-w-5xl w-full z-10"
        >
          {[
            { icon: <TrendingUp className="h-8 w-8 text-blue-500" />, title: 'Track Collections', desc: 'Monitor your monthly premium collections and commissions effortlessly.' },
            { icon: <Calendar className="h-8 w-8 text-yellow-500" />, title: 'Due Date Calendar', desc: 'Visual calendar to never miss an upcoming premium due date again.' },
            { icon: <Bell className="h-8 w-8 text-red-500" />, title: 'Automated Reminders', desc: 'Send timely reminders to your customers for upcoming payments.' },
          ].map((feature, i) => (
            <div key={i} className="glass-panel p-8 rounded-2xl flex flex-col items-center text-center hover:scale-105 transition-transform duration-300">
              <div className="bg-blue-50 p-4 rounded-full mb-4">
                {feature.icon}
              </div>
              <h3 className="text-xl font-bold text-gray-900 mb-2">{feature.title}</h3>
              <p className="text-gray-600">{feature.desc}</p>
            </div>
          ))}
        </motion.div>
      </main>

      <footer className="bg-white py-8 border-t border-gray-100 text-center text-gray-500 z-10">
        <p>© 2026 LIC Premium Tracker. Built for successful agents.</p>
      </footer>
    </div>
  );
};

export default Landing;
