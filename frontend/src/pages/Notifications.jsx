import { Bell, CheckCircle2, AlertCircle, Clock } from 'lucide-react';

const Notifications = () => {
  const notifications = [
    { id: 1, title: 'Premium Overdue', message: 'Ramesh Kumar (Jeevan Anand) payment is overdue by 5 days.', type: 'danger', time: '2 hours ago', icon: <AlertCircle className="h-5 w-5 text-red-500" /> },
    { id: 2, title: 'Upcoming Premium', message: 'Sita Devi (Bima Jyoti) payment of ₹4500 is due tomorrow.', type: 'warning', time: '5 hours ago', icon: <Clock className="h-5 w-5 text-yellow-500" /> },
    { id: 3, title: 'Payment Successful', message: 'Received ₹12,000 from Anil Gupta for policy #12345678.', type: 'success', time: '1 day ago', icon: <CheckCircle2 className="h-5 w-5 text-green-500" /> },
    { id: 4, title: 'Policy Maturity', message: 'Policy #98765432 for Customer X is maturing next month.', type: 'info', time: '2 days ago', icon: <Bell className="h-5 w-5 text-blue-500" /> },
  ];

  return (
    <div className="space-y-6 max-w-4xl">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <h1 className="text-2xl font-bold text-gray-900">Notifications</h1>
        <button className="text-lic-blue text-sm font-medium hover:underline">Mark all as read</button>
      </div>
      
      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden divide-y divide-gray-100">
        {notifications.map((notif) => (
          <div key={notif.id} className="p-5 flex gap-4 hover:bg-gray-50/50 transition-colors cursor-pointer">
            <div className={`mt-1 p-2 rounded-full h-fit flex-shrink-0
              ${notif.type === 'danger' ? 'bg-red-50' : 
                notif.type === 'warning' ? 'bg-yellow-50' : 
                notif.type === 'success' ? 'bg-green-50' : 'bg-blue-50'}`}>
              {notif.icon}
            </div>
            <div className="flex-1">
              <div className="flex justify-between items-start mb-1">
                <h3 className="font-bold text-gray-900">{notif.title}</h3>
                <span className="text-xs text-gray-500">{notif.time}</span>
              </div>
              <p className="text-gray-600 text-sm">{notif.message}</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default Notifications;
