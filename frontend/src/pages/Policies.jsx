import { useState, useEffect } from 'react';
import axios from 'axios';
import { Plus, Search, Edit, Trash, CreditCard, Loader2 } from 'lucide-react';
import Modal from '../components/Modal';

const Policies = () => {
  const [policies, setPolicies] = useState([]);
  const [customers, setCustomers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');

  // Modal State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isCustomerModalOpen, setIsCustomerModalOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [editingPolicy, setEditingPolicy] = useState(null); // Active policy being edited
  const [selectedCustomer, setSelectedCustomer] = useState(null); // Customer to view details for
  
  const [formData, setFormData] = useState({
    customer: '', policyNumber: '', policyType: 'Jeevan Anand', 
    premiumAmount: '', premiumFrequency: 'Yearly', 
    startDate: '', nextDueDate: '', maturityDate: '', sumAssured: ''
  });

  const fetchData = async () => {
    try {
      const [policiesRes, customersRes] = await Promise.all([
        axios.get('http://localhost:5000/api/policies'),
        axios.get('http://localhost:5000/api/customers')
      ]);
      setPolicies(policiesRes.data);
      setCustomers(customersRes.data);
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

  const handleEditClick = (policy) => {
    // Helper to format ISO dates to YYYY-MM-DD
    const formatDate = (isoString) => {
      if (!isoString) return '';
      return new Date(isoString).toISOString().split('T')[0];
    };

    setEditingPolicy(policy);
    setFormData({
      customer: policy.customer?._id || policy.customer || '',
      policyNumber: policy.policyNumber || '',
      policyType: policy.policyType || 'Jeevan Anand',
      premiumAmount: policy.premiumAmount || '',
      premiumFrequency: policy.premiumFrequency || 'Yearly',
      startDate: formatDate(policy.startDate),
      nextDueDate: formatDate(policy.nextDueDate),
      maturityDate: formatDate(policy.maturityDate),
      sumAssured: policy.sumAssured || ''
    });
    setIsModalOpen(true);
  };

  const handleViewCustomerClick = (policy) => {
    // Locate the customer object
    const custId = policy.customer?._id || policy.customer;
    const found = customers.find(c => c._id === custId);
    if (found) {
      setSelectedCustomer(found);
      setIsCustomerModalOpen(true);
    } else {
      alert("Customer details not found.");
    }
  };

  const handleCloseAddEditModal = () => {
    setIsModalOpen(false);
    setEditingPolicy(null);
    setFormData({
      customer: '', policyNumber: '', policyType: 'Jeevan Anand', 
      premiumAmount: '', premiumFrequency: 'Yearly', 
      startDate: '', nextDueDate: '', maturityDate: '', sumAssured: ''
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);
    try {
      if (editingPolicy) {
        // Edit flow
        await axios.put(`http://localhost:5000/api/policies/${editingPolicy._id}`, formData);
      } else {
        // Add flow
        await axios.post('http://localhost:5000/api/policies', formData);
      }
      setIsModalOpen(false);
      setEditingPolicy(null);
      setFormData({
        customer: '', policyNumber: '', policyType: 'Jeevan Anand', 
        premiumAmount: '', premiumFrequency: 'Yearly', 
        startDate: '', nextDueDate: '', maturityDate: '', sumAssured: ''
      });
      fetchData(); // Refresh list
    } catch (error) {
      console.error("Error saving policy", error);
      alert("Failed to save policy. Check required fields.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDelete = async (id) => {
    if(window.confirm('Are you sure you want to delete this policy?')) {
      try {
        await axios.delete(`http://localhost:5000/api/policies/${id}`);
        fetchData();
      } catch (error) {
        console.error("Error deleting", error);
      }
    }
  };

  const filteredPolicies = policies.filter(policy => {
    const policyNum = policy.policyNumber || '';
    const name = policy.customer?.fullName || '';
    return policyNum.includes(searchTerm) ||
           name.toLowerCase().includes(searchTerm.toLowerCase());
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <h1 className="text-2xl font-bold text-gray-900">Policies</h1>
        <button 
          onClick={() => setIsModalOpen(true)}
          className="bg-lic-blue text-white px-4 py-2 rounded-lg font-medium hover:bg-blue-800 transition-colors flex items-center gap-2 shadow-sm"
        >
          <Plus className="h-5 w-5" />
          Add Policy
        </button>
      </div>

      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
        <div className="p-4 border-b border-gray-100 flex justify-between items-center bg-gray-50/50">
          <div className="relative w-full max-w-md">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-gray-400" />
            <input 
              type="text" 
              placeholder="Search by policy number or customer..." 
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
          ) : filteredPolicies.length === 0 ? (
            <div className="p-8 text-center text-gray-500">
              No policies found. Click "Add Policy" to get started.
            </div>
          ) : (
            <table className="w-full text-left text-sm text-gray-600">
              <thead className="bg-gray-50 text-gray-700 text-xs uppercase font-medium">
                <tr>
                  <th className="px-6 py-4">Policy Number</th>
                  <th className="px-6 py-4">Customer Name</th>
                  <th className="px-6 py-4">Type</th>
                  <th className="px-6 py-4">Premium (Freq)</th>
                  <th className="px-6 py-4">Next Due Date</th>
                  <th className="px-6 py-4">Status</th>
                  <th className="px-6 py-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {filteredPolicies.map((policy) => (
                  <tr key={policy._id} className="hover:bg-blue-50/30 transition-colors">
                    <td className="px-6 py-4">
                      <div className="font-semibold text-lic-blue">{policy.policyNumber}</div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="font-medium text-gray-900">{policy.customer?.fullName}</div>
                    </td>
                    <td className="px-6 py-4">{policy.policyType}</td>
                    <td className="px-6 py-4">
                      <div className="font-medium">₹{policy.premiumAmount}</div>
                      <div className="text-xs text-gray-500">{policy.premiumFrequency}</div>
                    </td>
                    <td className="px-6 py-4">
                      <div className={`font-medium ${new Date(policy.nextDueDate) < new Date() ? 'text-red-600' : 'text-gray-900'}`}>
                        {new Date(policy.nextDueDate).toLocaleDateString()}
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <span className={`px-3 py-1 rounded-full text-xs font-medium ${
                        policy.paymentStatus === 'Active' ? 'bg-green-100 text-green-700' : 
                        policy.paymentStatus === 'Lapsed' ? 'bg-red-100 text-red-700' : 
                        'bg-blue-100 text-blue-700'
                      }`}>
                        {policy.paymentStatus}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-right">
                      <div className="flex justify-end gap-2">
                        <button 
                          onClick={() => handleViewCustomerClick(policy)} 
                          className="p-1.5 text-blue-600 hover:bg-blue-100 rounded-md transition-colors" 
                          title="View Customer Details"
                        >
                          <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                            <path strokeLinecap="round" strokeLinejoin="round" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                          </svg>
                        </button>
                        <button 
                          onClick={() => handleEditClick(policy)} 
                          className="p-1.5 text-gray-600 hover:bg-gray-100 rounded-md transition-colors" 
                          title="Edit"
                        >
                          <Edit className="h-4 w-4" />
                        </button>
                        <button onClick={() => handleDelete(policy._id)} className="p-1.5 text-red-600 hover:bg-red-100 rounded-md transition-colors" title="Delete">
                          <Trash className="h-4 w-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>

      <Modal isOpen={isModalOpen} onClose={handleCloseAddEditModal} title={editingPolicy ? "Edit Policy Details" : "Add New Policy"}>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="md:col-span-2">
              <label className="block text-sm font-medium text-gray-700 mb-1">Select Customer *</label>
              <select required name="customer" value={formData.customer} onChange={handleInputChange} className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-lic-blue focus:border-lic-blue outline-none bg-white">
                <option value="">-- Choose Customer --</option>
                {customers.map(c => (
                  <option key={c._id} value={c._id}>{c.fullName} ({c.phoneNumber})</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Policy Number *</label>
              <input required type="text" name="policyNumber" value={formData.policyNumber} onChange={handleInputChange} className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-lic-blue focus:border-lic-blue outline-none" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Policy Type *</label>
              <input required type="text" name="policyType" value={formData.policyType} onChange={handleInputChange} className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-lic-blue focus:border-lic-blue outline-none" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Premium Amount (₹) *</label>
              <input required type="number" name="premiumAmount" value={formData.premiumAmount} onChange={handleInputChange} className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-lic-blue focus:border-lic-blue outline-none" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Payment Frequency *</label>
              <select required name="premiumFrequency" value={formData.premiumFrequency} onChange={handleInputChange} className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-lic-blue focus:border-lic-blue outline-none bg-white">
                <option value="Monthly">Monthly</option>
                <option value="Quarterly">Quarterly</option>
                <option value="Half-Yearly">Half-Yearly</option>
                <option value="Yearly">Yearly</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Start Date *</label>
              <input required type="date" name="startDate" value={formData.startDate} onChange={handleInputChange} className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-lic-blue focus:border-lic-blue outline-none" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Next Due Date *</label>
              <input required type="date" name="nextDueDate" value={formData.nextDueDate} onChange={handleInputChange} className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-lic-blue focus:border-lic-blue outline-none" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Maturity Date *</label>
              <input required type="date" name="maturityDate" value={formData.maturityDate} onChange={handleInputChange} className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-lic-blue focus:border-lic-blue outline-none" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Sum Assured (₹) *</label>
              <input required type="number" name="sumAssured" value={formData.sumAssured} onChange={handleInputChange} className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-lic-blue focus:border-lic-blue outline-none" />
            </div>
          </div>
          
          <div className="flex justify-end gap-3 mt-6 pt-4 border-t border-gray-100">
            <button type="button" onClick={handleCloseAddEditModal} className="px-5 py-2 text-gray-700 font-medium hover:bg-gray-100 rounded-lg transition-colors">Cancel</button>
            <button type="submit" disabled={isSubmitting} className="px-5 py-2 bg-lic-blue text-white font-medium rounded-lg hover:bg-blue-800 transition-colors disabled:opacity-70 flex items-center">
              {isSubmitting && <Loader2 className="h-4 w-4 mr-2 animate-spin" />}
              {editingPolicy ? "Save Changes" : "Save Policy"}
            </button>
          </div>
        </form>
      </Modal>

      {/* Customer details popup Modal */}
      <Modal isOpen={isCustomerModalOpen} onClose={() => setIsCustomerModalOpen(false)} title="Policyholder Information">
        {selectedCustomer && (
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <span className="text-xs text-gray-500 uppercase block font-medium">Full Name</span>
                <span className="font-semibold text-gray-900">{selectedCustomer.fullName}</span>
              </div>
              <div>
                <span className="text-xs text-gray-500 uppercase block font-medium">Phone Number</span>
                <span className="font-semibold text-gray-900">{selectedCustomer.phoneNumber}</span>
              </div>
              <div>
                <span className="text-xs text-gray-500 uppercase block font-medium">Email</span>
                <span className="font-medium text-gray-900">{selectedCustomer.email || 'N/A'}</span>
              </div>
              <div>
                <span className="text-xs text-gray-500 uppercase block font-medium">Aadhaar Number</span>
                <span className="font-mono text-gray-900">{selectedCustomer.aadhaarNumber || 'N/A'}</span>
              </div>
              <div className="col-span-2">
                <span className="text-xs text-gray-500 uppercase block font-medium">Address</span>
                <span className="text-gray-700 text-sm block bg-gray-50 p-2.5 rounded border border-gray-100 mt-1">{selectedCustomer.address || 'No address added.'}</span>
              </div>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
};

export default Policies;
