import { Link, useLocation } from 'react-router-dom';
import { 
  LayoutDashboard, 
  Users, 
  FileText, 
  Calendar, 
  CreditCard, 
  Bell, 
  BarChart, 
  Settings 
} from 'lucide-react';

const Sidebar = () => {
  const location = useLocation();

  const navItems = [
    { name: 'Dashboard', path: '/dashboard', icon: <LayoutDashboard className="w-5 h-5" /> },
    { name: 'Customers', path: '/dashboard/customers', icon: <Users className="w-5 h-5" /> },
    { name: 'Policies', path: '/dashboard/policies', icon: <FileText className="w-5 h-5" /> },
    { name: 'Calendar', path: '/dashboard/calendar', icon: <Calendar className="w-5 h-5" /> },
    { name: 'Payments', path: '/dashboard/payments', icon: <CreditCard className="w-5 h-5" /> },
    { name: 'Notifications', path: '/dashboard/notifications', icon: <Bell className="w-5 h-5" /> },
    { name: 'Reports', path: '/dashboard/reports', icon: <BarChart className="w-5 h-5" /> },
    { name: 'Settings', path: '/dashboard/settings', icon: <Settings className="w-5 h-5" /> },
  ];

  return (
    <div className="w-64 bg-white border-r border-gray-200 h-full flex flex-col transition-all duration-300 z-20">
      <div className="h-16 flex items-center px-6 border-b border-gray-200">
        <span className="text-xl font-bold text-lic-blue">Agent CRM</span>
      </div>
      
      <div className="flex-1 overflow-y-auto py-4">
        <nav className="space-y-1 px-3">
          {navItems.map((item) => {
            const isActive = location.pathname === item.path;
            return (
              <Link
                key={item.name}
                to={item.path}
                className={`flex items-center px-3 py-3 rounded-lg transition-colors group ${
                  isActive 
                    ? 'bg-blue-50 text-lic-blue font-medium' 
                    : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'
                }`}
              >
                <div className={`${isActive ? 'text-lic-blue' : 'text-gray-400 group-hover:text-gray-600'} mr-3`}>
                  {item.icon}
                </div>
                {item.name}
              </Link>
            );
          })}
        </nav>
      </div>
      
      <div className="p-4 border-t border-gray-200">
        <div className="bg-blue-50 rounded-lg p-4 text-sm">
          <p className="font-semibold text-lic-blue mb-1">Need Help?</p>
          <p className="text-gray-600 mb-2">Check our documentation</p>
          <button className="text-blue-600 font-medium hover:underline">View Docs</button>
        </div>
      </div>
    </div>
  );
};

export default Sidebar;
