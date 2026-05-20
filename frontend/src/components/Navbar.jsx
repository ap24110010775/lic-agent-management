import { useState, useEffect, useRef, useContext } from 'react';
import axios from 'axios';
import { AuthContext } from '../context/AuthContext';
import { Bell, Search, UserCircle, LogOut, AlertCircle, Clock } from 'lucide-react';

const Navbar = () => {
  const { user, logout } = useContext(AuthContext);
  const [policies, setPolicies] = useState([]);
  const [isOpen, setIsOpen] = useState(false);
  const [badgeCleared, setBadgeCleared] = useState(false);
  const dropdownRef = useRef(null);

  useEffect(() => {
    const fetchPolicies = async () => {
      try {
        const res = await axios.get('http://localhost:5000/api/policies');
        setPolicies(res.data);
      } catch (error) {
        console.error("Error fetching policies for navbar:", error);
      }
    };
    fetchPolicies();
  }, []);

  // Handle click outside to close dropdown
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Generate dynamic alerts from real-time database policies
  const now = new Date();
  const fifteenDaysFromNow = new Date();
  fifteenDaysFromNow.setDate(fifteenDaysFromNow.getDate() + 15);

  const alerts = [];
  policies.forEach(p => {
    if (!p.nextDueDate || p.paymentStatus !== 'Active') return;
    const dueDate = new Date(p.nextDueDate);
    
    // Normalize dates to midnight for fair day comparisons
    const todayMidnight = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const dueMidnight = new Date(dueDate.getFullYear(), dueDate.getMonth(), dueDate.getDate());
    
    if (dueMidnight < todayMidnight) {
      alerts.push({
        id: p._id,
        title: 'Premium Overdue',
        message: `${p.customer?.fullName || 'Customer'} (Policy #${p.policyNumber}) is overdue by Rs. ${p.premiumAmount}.`,
        type: 'danger',
        dateStr: dueDate.toLocaleDateString()
      });
    } else if (dueMidnight.getTime() === todayMidnight.getTime()) {
      alerts.push({
        id: p._id,
        title: 'Due Today',
        message: `${p.customer?.fullName || 'Customer'} (Policy #${p.policyNumber}) payment of Rs. ${p.premiumAmount} is due today!`,
        type: 'info',
        dateStr: 'Today'
      });
    } else if (dueMidnight <= fifteenDaysFromNow) {
      alerts.push({
        id: p._id,
        title: 'Upcoming Premium',
        message: `${p.customer?.fullName || 'Customer'} payment of Rs. ${p.premiumAmount} is due on ${dueDate.toLocaleDateString()}.`,
        type: 'warning',
        dateStr: dueDate.toLocaleDateString()
      });
    }
  });

  return (
    <header className="h-16 bg-white border-b border-gray-200 flex items-center justify-between px-6 z-30 sticky top-0">
      <div className="flex items-center bg-gray-100 rounded-lg px-3 py-2 w-96 focus-within:ring-2 focus-within:ring-lic-blue focus-within:bg-white transition-all">
        <Search className="h-5 w-5 text-gray-400 mr-2" />
        <input 
          type="text" 
          placeholder="Quick search policies..." 
          disabled
          className="bg-transparent border-none outline-none w-full text-sm text-gray-700 placeholder-gray-400 cursor-not-allowed"
          title="Use Global lookup directory below for full results"
        />
      </div>

      <div className="flex items-center gap-4">
        {/* Dynamic Notification Bell */}
        <div className="relative" ref={dropdownRef}>
          <button 
            onClick={() => {
              setIsOpen(!isOpen);
              setBadgeCleared(true);
            }}
            className="relative p-2 text-gray-500 hover:text-lic-blue hover:bg-gray-50 rounded-full transition-all focus:outline-none"
            title="Notifications panel"
          >
            <Bell className="h-6 w-6" />
            {alerts.length > 0 && !badgeCleared && (
              <span className="absolute top-1 right-1 h-5 w-5 bg-red-500 text-white text-[10px] font-bold rounded-full border-2 border-white flex items-center justify-center animate-pulse">
                {alerts.length}
              </span>
            )}
          </button>

          {/* Premium Notification Dropdown */}
          {isOpen && (
            <div className="absolute right-0 mt-3 w-80 bg-white border border-gray-100 rounded-2xl shadow-xl z-50 overflow-hidden divide-y divide-gray-100">
              <div className="p-4 bg-gray-50/50 flex justify-between items-center">
                <h4 className="font-bold text-gray-800 text-sm">Real-time CRM Alerts</h4>
                <span className="px-2 py-0.5 bg-blue-50 text-blue-700 rounded-full text-xs font-semibold">{alerts.length} active</span>
              </div>

              <div className="max-h-72 overflow-y-auto divide-y divide-gray-50">
                {alerts.length === 0 ? (
                  <div className="p-6 text-center text-gray-400 text-xs">
                    No urgent premium alerts or overdue notifications at this time.
                  </div>
                ) : (
                  alerts.map((alert) => (
                    <div key={alert.id} className="p-4 hover:bg-blue-50/10 transition-colors flex gap-3 cursor-pointer">
                      <div className={`mt-0.5 p-1.5 rounded-full h-fit flex-shrink-0 ${
                        alert.type === 'danger' ? 'bg-red-50 text-red-500' : 
                        alert.type === 'info' ? 'bg-blue-50 text-lic-blue' : 'bg-yellow-50 text-yellow-500'
                      }`}>
                        {alert.type === 'danger' ? <AlertCircle className="h-4 w-4" /> : 
                         alert.type === 'info' ? <Clock className="h-4 w-4 text-lic-blue" /> : 
                         <Clock className="h-4 w-4" />}
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex justify-between items-center mb-0.5">
                          <span className="font-bold text-xs text-gray-900">{alert.title}</span>
                          <span className="text-[10px] text-gray-400">{alert.dateStr}</span>
                        </div>
                        <p className="text-xs text-gray-500 leading-normal break-words">{alert.message}</p>
                      </div>
                    </div>
                  ))
                )}
              </div>

              <div className="p-3 bg-gray-50/30 text-center">
                <a 
                  href="/dashboard/calendar" 
                  onClick={() => setIsOpen(false)}
                  className="text-xs font-bold text-lic-blue hover:text-blue-800 transition-colors hover:underline"
                >
                  View Premium Due Calendar →
                </a>
              </div>
            </div>
          )}
        </div>
        
        <div className="h-8 w-px bg-gray-200 mx-2"></div>

        <div className="flex items-center gap-3">
          <div className="text-right hidden md:block">
            <p className="text-sm font-medium text-gray-700">{user?.name}</p>
            <p className="text-xs text-gray-500">{user?.agencyCode || 'Agent'}</p>
          </div>
          <UserCircle className="h-8 w-8 text-gray-400 animate-pulse-subtle" />
          <button 
            onClick={logout}
            className="p-2 text-gray-400 hover:text-red-600 transition-colors ml-2"
            title="Logout"
          >
            <LogOut className="h-5 w-5" />
          </button>
        </div>
      </div>
    </header>
  );
};

export default Navbar;
