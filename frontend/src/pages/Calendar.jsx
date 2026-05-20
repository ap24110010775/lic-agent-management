import { useState, useEffect } from 'react';
import axios from 'axios';
import { Calendar as CalendarIcon, ChevronLeft, ChevronRight, Info, Loader2 } from 'lucide-react';
import Modal from '../components/Modal';

const Calendar = () => {
  const [currentDate, setCurrentDate] = useState(new Date(2026, 4, 1)); // Default to May 2026 to match dummy data/view
  const [policies, setPolicies] = useState([]);
  const [payments, setPayments] = useState([]);
  const [loading, setLoading] = useState(true);
  
  // State for date click modal
  const [selectedDate, setSelectedDate] = useState(null);
  const [isModalOpen, setIsModalOpen] = useState(false);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [policiesRes, paymentsRes] = await Promise.all([
          axios.get('http://localhost:5000/api/policies'),
          axios.get('http://localhost:5000/api/payments')
        ]);
        setPolicies(policiesRes.data);
        setPayments(paymentsRes.data);
      } catch (error) {
        console.error('Error fetching calendar data', error);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  const handlePrevMonth = () => {
    setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() - 1, 1));
  };

  const handleNextMonth = () => {
    setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() + 1, 1));
  };

  const handleMonthChange = (e) => {
    setCurrentDate(new Date(currentDate.getFullYear(), parseInt(e.target.value), 1));
  };

  const handleYearChange = (e) => {
    setCurrentDate(new Date(parseInt(e.target.value), currentDate.getMonth(), 1));
  };

  // Helper to get number of days and start day of week for selected month
  const year = currentDate.getFullYear();
  const month = currentDate.getMonth();
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const startDay = new Date(year, month, 1).getDay();

  // Combine fetched policies, payments and calculate recurring dates up to maturity
  const getDuesForMonth = () => {
    const monthDues = {};

    const addDue = (day, dueItem) => {
      if (!monthDues[day]) {
        monthDues[day] = [];
      }
      monthDues[day].push(dueItem);
    };

    // 1. Render actual policies from DB and project all their scheduled dates up to maturity

    // 2. Parse actual policies from DB and project all their scheduled dates up to maturity
    policies.forEach(policy => {
      if (!policy.startDate) return;
      
      const start = new Date(policy.startDate);
      const maturity = policy.maturityDate ? new Date(policy.maturityDate) : new Date(start.getFullYear() + 25, start.getMonth(), start.getDate());
      
      let monthOffset = 0;
      let current = new Date(start);
      let safety = 0;
      
      while (current <= maturity && safety < 1000) {
        safety++;
        
        // If this scheduled date falls in the currently viewed month and year
        if (current.getFullYear() === year && current.getMonth() === month) {
          const day = current.getDate();
          
          // Check if there is an actual payment for this policy in the viewed month/year
          const isAlreadyPaid = payments.some(payment => {
            if (!payment.paymentDate || !payment.policy) return false;
            const payPolicyId = payment.policy._id || payment.policy;
            const policyId = policy._id;
            
            if (payPolicyId.toString() !== policyId.toString()) return false;
            
            const payDate = new Date(payment.paymentDate);
            return payDate.getFullYear() === year && payDate.getMonth() === month;
          });

          // Calculate next payment date
          const nextDueOccurrence = new Date(current);
          switch (policy.premiumFrequency) {
            case 'Monthly':
              nextDueOccurrence.setMonth(nextDueOccurrence.getMonth() + 1);
              break;
            case 'Quarterly':
              nextDueOccurrence.setMonth(nextDueOccurrence.getMonth() + 3);
              break;
            case 'Half-Yearly':
              nextDueOccurrence.setMonth(nextDueOccurrence.getMonth() + 6);
              break;
            case 'Yearly':
              nextDueOccurrence.setFullYear(nextDueOccurrence.getFullYear() + 1);
              break;
            default:
              nextDueOccurrence.setFullYear(nextDueOccurrence.getFullYear() + 1);
          }

          addDue(day, {
            name: policy.customer?.fullName || 'Unknown Customer',
            amount: `₹${policy.premiumAmount}`,
            policy: policy.policyNumber,
            status: isAlreadyPaid ? 'Paid' : (current < new Date() ? 'Overdue' : 'Upcoming'),
            isPaid: isAlreadyPaid,
            nextPaymentDate: nextDueOccurrence.toLocaleDateString()
          });
        }
        
        // Stop early if we've passed the viewed month and year to optimize performance
        if (current.getFullYear() > year || (current.getFullYear() === year && current.getMonth() > month)) {
          break;
        }
        
        // Increment next due occurrence date based on policy premium frequency
        let nextMonths = 0;
        switch (policy.premiumFrequency) {
          case 'Monthly':
            nextMonths = 1;
            break;
          case 'Quarterly':
            nextMonths = 3;
            break;
          case 'Half-Yearly':
            nextMonths = 6;
            break;
          case 'Yearly':
            nextMonths = 12;
            break;
          default:
            nextMonths = 12;
        }

        monthOffset += nextMonths;
        // Correctly calculate next date by adding months to start date to avoid JS Month overflow (e.g. 31st caps)
        current = new Date(start.getFullYear(), start.getMonth() + monthOffset, start.getDate());
      }

      // 3. Fallback Safety Net: Ensure policy nextDueDate is ALWAYS shown in its month, even if recurrence is offset
      if (policy.nextDueDate) {
        const nextDue = new Date(policy.nextDueDate);
        if (nextDue.getFullYear() === year && nextDue.getMonth() === month) {
          const day = nextDue.getDate();
          
          // Only add if not already added by recurrence loop
          const dayDues = monthDues[day] || [];
          const alreadyAdded = dayDues.some(d => d.policy === policy.policyNumber);
          
          if (!alreadyAdded) {
            const isAlreadyPaid = payments.some(payment => {
              if (!payment.paymentDate || !payment.policy) return false;
              const payPolicyId = payment.policy._id || payment.policy;
              const policyId = policy._id;
              
              if (payPolicyId.toString() !== policyId.toString()) return false;
              
              const payDate = new Date(payment.paymentDate);
              return payDate.getFullYear() === year && payDate.getMonth() === month;
            });

            // Calculate next payment date
            const fallbackNextDue = new Date(nextDue);
            switch (policy.premiumFrequency) {
              case 'Monthly':
                fallbackNextDue.setMonth(fallbackNextDue.getMonth() + 1);
                break;
              case 'Quarterly':
                fallbackNextDue.setMonth(fallbackNextDue.getMonth() + 3);
                break;
              case 'Half-Yearly':
                fallbackNextDue.setMonth(fallbackNextDue.getMonth() + 6);
                break;
              case 'Yearly':
                fallbackNextDue.setFullYear(fallbackNextDue.getFullYear() + 1);
                break;
              default:
                fallbackNextDue.setFullYear(fallbackNextDue.getFullYear() + 1);
            }

            addDue(day, {
              name: policy.customer?.fullName || 'Unknown Customer',
              amount: `₹${policy.premiumAmount}`,
              policy: policy.policyNumber,
              status: isAlreadyPaid ? 'Paid' : (nextDue < new Date() ? 'Overdue' : 'Upcoming'),
              isPaid: isAlreadyPaid,
              nextPaymentDate: fallbackNextDue.toLocaleDateString()
            });
          }
        }
      }
    });

    return monthDues;
  };

  const dues = getDuesForMonth();

  const handleDateClick = (date) => {
    setSelectedDate(date);
    setIsModalOpen(true);
  };

  const monthNames = [
    'January', 'February', 'March', 'April', 'May', 'June',
    'July', 'August', 'September', 'October', 'November', 'December'
  ];

  // Generate range of years for select dropdown (e.g., 1900 to 2050)
  const years = [];
  for (let y = 1900; y <= 2050; y++) {
    years.push(y);
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <h1 className="text-2xl font-bold text-gray-900">Premium Due Calendar</h1>
        <div className="flex items-center gap-2 bg-white px-3 py-2 rounded-lg shadow-sm border border-gray-100">
          <button onClick={handlePrevMonth} className="p-1 hover:bg-gray-100 rounded">
            <ChevronLeft className="h-5 w-5 text-gray-600" />
          </button>
          
          <select 
            value={month} 
            onChange={handleMonthChange}
            className="font-bold text-gray-900 bg-transparent border-none focus:ring-0 outline-none cursor-pointer text-sm"
          >
            {monthNames.map((name, idx) => (
              <option key={name} value={idx}>{name}</option>
            ))}
          </select>

          <select 
            value={year} 
            onChange={handleYearChange}
            className="font-bold text-gray-900 bg-transparent border-none focus:ring-0 outline-none cursor-pointer text-sm"
          >
            {years.map(y => (
              <option key={y} value={y}>{y}</option>
            ))}
          </select>

          <button onClick={handleNextMonth} className="p-1 hover:bg-gray-100 rounded">
            <ChevronRight className="h-5 w-5 text-gray-600" />
          </button>
        </div>
      </div>
      
      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
        <div className="grid grid-cols-7 border-b border-gray-100 bg-gray-50 text-center">
          {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map(day => (
            <div key={day} className="py-3 font-semibold text-gray-600 text-sm uppercase">{day}</div>
          ))}
        </div>
        <div className="grid grid-cols-7 min-h-[500px]">
          {Array.from({ length: startDay }).map((_, i) => (
            <div key={`empty-${i}`} className="border-r border-b border-gray-100 bg-gray-50/30"></div>
          ))}
          {Array.from({ length: daysInMonth }).map((_, i) => {
            const date = i + 1;
            const dayDues = dues[date] || [];
            return (
              <div 
                key={date} 
                onClick={() => handleDateClick(date)}
                className="border-r border-b border-gray-100 p-2 min-h-[100px] hover:bg-gray-50 transition-colors cursor-pointer flex flex-col justify-between"
              >
                <div className="font-medium text-sm text-gray-500 mb-1">{date}</div>
                <div className="space-y-1 overflow-y-auto max-h-[70px] w-full">
                  {dayDues.map((due, idx) => (
                    <div 
                      key={idx} 
                      className={`border rounded p-1 hover:shadow-sm transition-shadow ${
                        due.isPaid 
                          ? 'bg-green-50 border-green-200 text-green-700 font-bold' 
                          : 'bg-red-50 border-red-100 text-red-700 font-bold'
                      }`}
                    >
                      <div className="text-[10px] truncate">{due.name}</div>
                      <div className={`text-[10px] font-medium ${due.isPaid ? 'text-green-600' : 'text-red-600'}`}>{due.amount}</div>
                    </div>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      <Modal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} title={`Details for ${monthNames[month]} ${selectedDate}, ${year}`}>
        {selectedDate && dues[selectedDate] && dues[selectedDate].length > 0 ? (
          <div className="space-y-6">
            <div className="bg-blue-50 border border-blue-100 rounded-xl p-4 flex gap-3">
              <Info className="h-5 w-5 text-lic-blue flex-shrink-0 mt-0.5" />
              <div>
                <h4 className="font-bold text-gray-900 mb-1">Premium Due Information</h4>
                <p className="text-sm text-gray-600">The following customers have premium payments scheduled or outstanding on this date.</p>
              </div>
            </div>
            
            <div className="divide-y divide-gray-100 max-h-[50vh] overflow-y-auto pr-1">
              {dues[selectedDate].map((due, idx) => (
                <div key={idx} className="grid grid-cols-2 gap-4 py-4 first:pt-0 last:pb-0">
                  <div>
                    <span className="text-xs text-gray-500 uppercase block font-medium">Customer Name</span>
                    <span className="font-semibold text-gray-900">{due.name}</span>
                  </div>
                  <div>
                    <span className="text-xs text-gray-500 uppercase block font-medium">Amount Due</span>
                    <span className={`font-semibold ${due.isPaid ? 'text-green-600' : 'text-red-600'}`}>{due.amount}</span>
                  </div>
                  <div>
                    <span className="text-xs text-gray-500 uppercase block font-medium">Policy Number</span>
                    <span className="font-mono text-sm text-gray-900">{due.policy}</span>
                  </div>
                  <div>
                    <span className="text-xs text-gray-500 uppercase block font-medium">Next Payment Date</span>
                    <span className="font-semibold text-blue-700">{due.nextPaymentDate || 'N/A'}</span>
                  </div>
                  <div>
                    <span className="text-xs text-gray-500 uppercase block font-medium">Payment Status</span>
                    <span className={`inline-block px-2.5 py-0.5 rounded-full text-xs font-medium ${
                      due.isPaid ? 'bg-green-100 text-green-700' :
                      due.status.includes('Overdue') ? 'bg-red-100 text-red-700' : 'bg-yellow-100 text-yellow-700'
                    }`}>{due.status}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        ) : (
          <div className="text-center py-8 text-gray-500">
            No premium due payments recorded for {monthNames[month]} {selectedDate}, {year}.
          </div>
        )}
      </Modal>
    </div>
  );
};

export default Calendar;
