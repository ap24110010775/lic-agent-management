import { useState, useEffect } from 'react';
import axios from 'axios';
import { Plus, Search, Edit, Trash, FileText, Loader2 } from 'lucide-react';
import Modal from '../components/Modal';

const Customers = () => {
  const [customers, setCustomers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  
  // Modal States
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isPoliciesModalOpen, setIsPoliciesModalOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [editingCustomer, setEditingCustomer] = useState(null); // Active customer being edited
  const [customerPolicies, setCustomerPolicies] = useState([]); // Policies for selected customer
  const [selectedCustomerName, setSelectedCustomerName] = useState('');
  
  const [formData, setFormData] = useState({
    fullName: '', phoneNumber: '', email: '', address: '', aadhaarNumber: '', photo: ''
  });
  const [photoFile, setPhotoFile] = useState(null);
  const [photoPreview, setPhotoPreview] = useState('');

  const fetchCustomers = async () => {
    try {
      const res = await axios.get('http://localhost:5000/api/customers');
      setCustomers(res.data);
    } catch (error) {
      console.error("Error fetching customers", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCustomers();
  }, []);

  const handleInputChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleFileChange = (e) => {
    const file = e.target.files && e.target.files[0];
    setPhotoFile(file || null);
    if (file) setPhotoPreview(URL.createObjectURL(file));
    else setPhotoPreview('');
  };

  const handleEditClick = (customer) => {
    setEditingCustomer(customer);
    setFormData({
      fullName: customer.fullName || '',
      phoneNumber: customer.phoneNumber || '',
      email: customer.email || '',
      address: customer.address || '',
      aadhaarNumber: customer.aadhaarNumber || '',
      photo: customer.photo || '',
    });
    setPhotoFile(null);
    setPhotoPreview(customer.photo || '');
    setIsModalOpen(true);
  };

  const handleViewPoliciesClick = async (customer) => {
    setSelectedCustomerName(customer.fullName);
    try {
      const res = await axios.get('http://localhost:5000/api/policies');
      // Filter policies owned by this customer
      const filtered = res.data.filter(p => 
        p.customer?._id === customer._id || p.customer === customer._id
      );
      setCustomerPolicies(filtered);
      setIsPoliciesModalOpen(true);
    } catch (error) {
      console.error("Error fetching policies for customer", error);
    }
  };

  const handleCloseAddEditModal = () => {
    setIsModalOpen(false);
    setEditingCustomer(null);
    setFormData({ fullName: '', phoneNumber: '', email: '', address: '', aadhaarNumber: '', photo: '' });
    setPhotoFile(null);
    setPhotoPreview('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);
    try {
      // Build FormData for multipart upload
      const data = new FormData();
      data.append('fullName', formData.fullName);
      data.append('phoneNumber', formData.phoneNumber);
      data.append('email', formData.email || '');
      data.append('address', formData.address || '');
      data.append('aadhaarNumber', formData.aadhaarNumber || '');
      if (photoFile) {
        data.append('photo', photoFile);
      } else if (formData.photo) {
        data.append('photo', formData.photo);
      }

      if (editingCustomer) {
        await axios.put(`http://localhost:5000/api/customers/${editingCustomer._id}`, data);
      } else {
        await axios.post('http://localhost:5000/api/customers', data);
      }

      setIsModalOpen(false);
      setEditingCustomer(null);
      setFormData({ fullName: '', phoneNumber: '', email: '', address: '', aadhaarNumber: '', photo: '' });
      setPhotoFile(null);
      setPhotoPreview('');
      fetchCustomers(); // Refresh list
    } catch (error) {
      console.error("Error saving customer", error);
      alert("Failed to save customer details.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDelete = async (id) => {
    if(window.confirm('Are you sure you want to delete this customer?')) {
      try {
        await axios.delete(`http://localhost:5000/api/customers/${id}`);
        fetchCustomers();
      } catch (error) {
        console.error("Error deleting", error);
      }
    }
  };

  const filteredCustomers = customers.filter(customer => {
    const name = customer.fullName || '';
    const phone = customer.phoneNumber || '';
    return name.toLowerCase().includes(searchTerm.toLowerCase()) ||
           phone.includes(searchTerm);
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <h1 className="text-2xl font-bold text-gray-900">Customers</h1>
        <button 
          onClick={() => setIsModalOpen(true)}
          className="bg-lic-blue text-white px-4 py-2 rounded-lg font-medium hover:bg-blue-800 transition-colors flex items-center gap-2 shadow-sm"
        >
          <Plus className="h-5 w-5" />
          Add Customer
        </button>
      </div>

      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
        <div className="p-4 border-b border-gray-100 flex justify-between items-center bg-gray-50/50">
          <div className="relative w-full max-w-md">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-gray-400" />
            <input 
              type="text" 
              placeholder="Search customers by name or phone..." 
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
          ) : filteredCustomers.length === 0 ? (
            <div className="p-8 text-center text-gray-500">
              No customers found. Click "Add Customer" to get started.
            </div>
          ) : (
            <table className="w-full text-left text-sm text-gray-600">
              <thead className="bg-gray-50 text-gray-700 text-xs uppercase font-medium">
                <tr>
                  <th className="px-6 py-4">Name</th>
                  <th className="px-6 py-4">Contact</th>
                  <th className="px-6 py-4">Aadhaar</th>
                  <th className="px-6 py-4">Date Added</th>
                  <th className="px-6 py-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {filteredCustomers.map((customer) => (
                  <tr key={customer._id} className="hover:bg-blue-50/30 transition-colors">
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        {customer.photo ? (
                          <img src={customer.photo} alt={customer.fullName} className="h-10 w-10 rounded-full object-cover" />
                        ) : (
                          <div className="h-10 w-10 rounded-full bg-gray-100 flex items-center justify-center text-xs text-gray-400">No</div>
                        )}
                        <div className="font-semibold text-gray-900">{customer.fullName}</div>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <div>{customer.phoneNumber}</div>
                      <div className="text-xs text-gray-400">{customer.email || 'No email'}</div>
                    </td>
                    <td className="px-6 py-4">{customer.aadhaarNumber || '-'}</td>
                    <td className="px-6 py-4">{new Date(customer.createdAt).toLocaleDateString()}</td>
                    <td className="px-6 py-4 text-right">
                      <div className="flex justify-end gap-2">
                        <button 
                          onClick={() => handleViewPoliciesClick(customer)} 
                          className="p-1.5 text-blue-600 hover:bg-blue-100 rounded-md transition-colors" 
                          title="View Policies"
                        >
                          <FileText className="h-4 w-4" />
                        </button>
                        <button 
                          onClick={() => handleEditClick(customer)} 
                          className="p-1.5 text-gray-600 hover:bg-gray-100 rounded-md transition-colors" 
                          title="Edit"
                        >
                          <Edit className="h-4 w-4" />
                        </button>
                        <button onClick={() => handleDelete(customer._id)} className="p-1.5 text-red-600 hover:bg-red-100 rounded-md transition-colors" title="Delete">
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

      <Modal isOpen={isModalOpen} onClose={handleCloseAddEditModal} title={editingCustomer ? "Edit Customer Details" : "Add New Customer"}>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Full Name *</label>
              <input required type="text" name="fullName" value={formData.fullName} onChange={handleInputChange} className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-lic-blue focus:border-lic-blue outline-none" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Phone Number *</label>
              <input required type="text" name="phoneNumber" value={formData.phoneNumber} onChange={handleInputChange} className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-lic-blue focus:border-lic-blue outline-none" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Email</label>
              <input type="email" name="email" value={formData.email} onChange={handleInputChange} className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-lic-blue focus:border-lic-blue outline-none" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Aadhaar Number</label>
              <input type="text" name="aadhaarNumber" value={formData.aadhaarNumber} onChange={handleInputChange} className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-lic-blue focus:border-lic-blue outline-none" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Photo (file)</label>
              <input type="file" accept="image/*" name="photo" onChange={handleFileChange} className="w-full" />
              {photoPreview ? (
                <img src={photoPreview} alt="preview" className="h-16 w-16 rounded-full mt-2 object-cover" />
              ) : null}
            </div>
            <div className="md:col-span-2">
              <label className="block text-sm font-medium text-gray-700 mb-1">Address</label>
              <textarea name="address" value={formData.address} onChange={handleInputChange} rows="2" className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-lic-blue focus:border-lic-blue outline-none"></textarea>
            </div>
          </div>
          
          <div className="flex justify-end gap-3 mt-6 pt-4 border-t border-gray-100">
            <button type="button" onClick={handleCloseAddEditModal} className="px-5 py-2 text-gray-700 font-medium hover:bg-gray-100 rounded-lg transition-colors">Cancel</button>
            <button type="submit" disabled={isSubmitting} className="px-5 py-2 bg-lic-blue text-white font-medium rounded-lg hover:bg-blue-800 transition-colors disabled:opacity-70 flex items-center">
              {isSubmitting && <Loader2 className="h-4 w-4 mr-2 animate-spin" />}
              {editingCustomer ? "Save Changes" : "Save Customer"}
            </button>
          </div>
        </form>
      </Modal>

      {/* Customer Policies view Modal */}
      <Modal isOpen={isPoliciesModalOpen} onClose={() => setIsPoliciesModalOpen(false)} title={`${selectedCustomerName}'s Policies`}>
        {customerPolicies.length === 0 ? (
          <div className="text-center py-8 text-gray-500">
            No policies linked to this customer yet.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm text-gray-600">
              <thead className="bg-gray-50 text-gray-700 text-xs uppercase font-medium">
                <tr>
                  <th className="px-4 py-3">Policy Number</th>
                  <th className="px-4 py-3">Type</th>
                  <th className="px-4 py-3">Premium Amount</th>
                  <th className="px-4 py-3">Frequency</th>
                  <th className="px-4 py-3">Next Due</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {customerPolicies.map(p => (
                  <tr key={p._id} className="hover:bg-blue-50/20 transition-colors">
                    <td className="px-4 py-3 font-semibold text-lic-blue">{p.policyNumber}</td>
                    <td className="px-4 py-3 font-medium text-gray-900">{p.policyType}</td>
                    <td className="px-4 py-3 text-green-600 font-medium">₹{p.premiumAmount}</td>
                    <td className="px-4 py-3">{p.premiumFrequency}</td>
                    <td className="px-4 py-3 text-red-500 font-medium">
                      {p.nextDueDate ? new Date(p.nextDueDate).toLocaleDateString() : 'N/A'}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Modal>
    </div>
  );
};

export default Customers;
