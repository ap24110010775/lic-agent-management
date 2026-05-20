import { useState, useEffect } from 'react';
import axios from 'axios';
import { Search, Download, Plus, Loader2 } from 'lucide-react';
import Modal from '../components/Modal';

const Payments = () => {
  const [payments, setPayments] = useState([]);
  const [policies, setPolicies] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');

  // Modal State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [previewImage, setPreviewImage] = useState(null); // Receipt preview modal state
  const [formData, setFormData] = useState({
    policyId: '', amountPaid: '', paymentDate: new Date().toISOString().split('T')[0], 
    paymentMethod: 'Online', transactionReference: '', receiptImage: ''
  });

  const fetchData = async () => {
    try {
      const [paymentsRes, policiesRes] = await Promise.all([
        axios.get('http://localhost:5000/api/payments'),
        axios.get('http://localhost:5000/api/policies')
      ]);
      setPayments(paymentsRes.data);
      setPolicies(policiesRes.data);
    } catch (error) {
      console.error("Error fetching data", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleInputChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handlePolicyChange = (e) => {
    const selectedPolicy = policies.find(p => p._id === e.target.value);
    setFormData({ 
      ...formData, 
      policyId: e.target.value,
      amountPaid: selectedPolicy ? selectedPolicy.premiumAmount : ''
    });
  };

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setFormData({ ...formData, receiptImage: reader.result });
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);
    try {
      await axios.post('http://localhost:5000/api/payments', formData);
      setIsModalOpen(false);
      setFormData({
        policyId: '', amountPaid: '', paymentDate: new Date().toISOString().split('T')[0], 
        paymentMethod: 'Online', transactionReference: '', receiptImage: ''
      });
      fetchData(); // Refresh list
    } catch (error) {
      console.error("Error recording payment", error);
      alert("Failed to record payment.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const filteredPayments = payments.filter(payment => {
    const policyNum = payment.policy?.policyNumber || '';
    const name = payment.customer?.fullName || '';
    const ref = payment.transactionReference || '';
    return policyNum.includes(searchTerm) ||
           name.toLowerCase().includes(searchTerm.toLowerCase()) ||
           ref.includes(searchTerm);
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <h1 className="text-2xl font-bold text-gray-900">Payment History</h1>
        <button 
          onClick={() => setIsModalOpen(true)}
          className="bg-lic-blue text-white px-4 py-2 rounded-lg font-medium hover:bg-blue-800 transition-colors flex items-center gap-2 shadow-sm"
        >
          <Plus className="h-5 w-5" />
          Record Payment
        </button>
      </div>

      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
        <div className="p-4 border-b border-gray-100 flex justify-between items-center bg-gray-50/50">
          <div className="relative w-full max-w-md">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-gray-400" />
            <input 
              type="text" 
              placeholder="Search by policy number, customer, or transaction ref..." 
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-lic-blue text-sm"
            />
          </div>
        </div>

        <div className="overflow-x-auto">
          {loading ? (
            <div className="p-8 text-center text-gray-500 flex justify-center">
               <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-lic-blue"></div>
            </div>
          ) : filteredPayments.length === 0 ? (
            <div className="p-8 text-center text-gray-500">
              No payments recorded yet.
            </div>
          ) : (
            <table className="w-full text-left text-sm text-gray-600">
              <thead className="bg-gray-50 text-gray-700 text-xs uppercase font-medium">
                <tr>
                  <th className="px-6 py-4">Date</th>
                  <th className="px-6 py-4">Customer Name</th>
                  <th className="px-6 py-4">Policy Number</th>
                  <th className="px-6 py-4">Amount</th>
                  <th className="px-6 py-4">Method</th>
                  <th className="px-6 py-4">Transaction Ref</th>
                  <th className="px-6 py-4 text-right">Receipt</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {filteredPayments.map((payment) => (
                  <tr key={payment._id} className="hover:bg-blue-50/30 transition-colors">
                    <td className="px-6 py-4">
                      {new Date(payment.paymentDate).toLocaleDateString()}
                    </td>
                    <td className="px-6 py-4">
                      <div className="font-medium text-gray-900">{payment.customer?.fullName}</div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="font-semibold text-lic-blue">{payment.policy?.policyNumber}</div>
                    </td>
                    <td className="px-6 py-4 font-medium text-green-600">
                      ₹{payment.amountPaid}
                    </td>
                    <td className="px-6 py-4">
                       <span className="px-2.5 py-0.5 rounded-full text-xs font-medium bg-gray-100 text-gray-800">
                         {payment.paymentMethod}
                       </span>
                    </td>
                    <td className="px-6 py-4 font-mono text-xs text-gray-500">
                      {payment.transactionReference || 'N/A'}
                    </td>
                    <td className="px-6 py-4 text-right">
                      {payment.receiptImage ? (
                        <div className="flex justify-end">
                          <img 
                            src={payment.receiptImage} 
                            alt="receipt thumbnail" 
                            onClick={() => setPreviewImage(payment.receiptImage)}
                            className="h-9 w-9 object-cover rounded border border-gray-200 hover:scale-110 transition-transform cursor-zoom-in"
                          />
                        </div>
                      ) : (
                        <span className="text-gray-400 text-xs">No Image</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>

      <Modal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} title="Record Payment">
        <div className="flex justify-center mb-6">
          {/* Custom premium payment success/process illustration */}
          <svg className="w-40 h-40" viewBox="0 0 200 200" fill="none" xmlns="http://www.w3.org/2000/svg">
            <circle cx="100" cy="100" r="80" fill="#eff6ff" />
            <rect x="50" y="70" width="100" height="70" rx="12" fill="#3b82f6" />
            <rect x="50" y="85" width="100" height="15" fill="#1e3a8a" />
            <circle cx="75" cy="115" r="10" fill="#fcd34d" />
            <path d="M120 115H135" stroke="white" strokeWidth="4" strokeLinecap="round" />
            <circle cx="140" cy="70" r="25" fill="#4ade80" />
            <path d="M132 70L137 75L148 64" stroke="white" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </div>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="md:col-span-2">
              <label className="block text-sm font-medium text-gray-700 mb-1">Select Policy *</label>
              <select required name="policyId" value={formData.policyId} onChange={handlePolicyChange} className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-lic-blue focus:border-lic-blue outline-none bg-white">
                <option value="">-- Choose Policy --</option>
                {policies.map(p => (
                  <option key={p._id} value={p._id}>
                    {p.policyNumber} - {p.customer?.fullName} (₹{p.premiumAmount})
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Amount Paid (₹) *</label>
              <input required type="number" name="amountPaid" value={formData.amountPaid} onChange={handleInputChange} className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-lic-blue focus:border-lic-blue outline-none" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Payment Date *</label>
              <input required type="date" name="paymentDate" value={formData.paymentDate} onChange={handleInputChange} className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-lic-blue focus:border-lic-blue outline-none" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Payment Method *</label>
              <select required name="paymentMethod" value={formData.paymentMethod} onChange={handleInputChange} className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-lic-blue focus:border-lic-blue outline-none bg-white">
                <option value="Cash">Cash</option>
                <option value="Cheque">Cheque</option>
                <option value="Online">Online</option>
                <option value="Card">Card</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Transaction Ref (Optional)</label>
              <input type="text" name="transactionReference" value={formData.transactionReference} onChange={handleInputChange} className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-lic-blue focus:border-lic-blue outline-none" placeholder="UPI ID / Cheque No" />
            </div>
            <div className="md:col-span-2">
              <label className="block text-sm font-medium text-gray-700 mb-1">Upload Receipt Image</label>
              <input 
                type="file" 
                accept="image/*" 
                onChange={handleFileChange} 
                className="w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100" 
              />
              {formData.receiptImage && (
                <div className="mt-3">
                  <span className="text-xs text-gray-500 block mb-1">Preview:</span>
                  <img src={formData.receiptImage} alt="Receipt Preview" className="h-20 w-auto rounded border border-gray-200 object-contain" />
                </div>
              )}
            </div>
          </div>
          
          <div className="flex justify-end gap-3 mt-6 pt-4 border-t border-gray-100">
            <button type="button" onClick={() => setIsModalOpen(false)} className="px-5 py-2 text-gray-700 font-medium hover:bg-gray-100 rounded-lg transition-colors">Cancel</button>
            <button type="submit" disabled={isSubmitting} className="px-5 py-2 bg-green-600 text-white font-medium rounded-lg hover:bg-green-700 transition-colors disabled:opacity-70 flex items-center">
              {isSubmitting && <Loader2 className="h-4 w-4 mr-2 animate-spin" />}
              Save Payment
            </button>
          </div>
        </form>
      </Modal>

      {/* Full-size receipt preview Modal */}
      <Modal isOpen={!!previewImage} onClose={() => setPreviewImage(null)} title="Receipt Image Preview">
        <div className="flex justify-center p-2">
          <img src={previewImage} alt="Full Size Receipt" className="max-h-[70vh] max-w-full object-contain rounded-lg shadow-sm" />
        </div>
      </Modal>
    </div>
  );
};

export default Payments;
