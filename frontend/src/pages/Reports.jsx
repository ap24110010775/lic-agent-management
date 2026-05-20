import { useState, useEffect } from 'react';
import axios from 'axios';
import { Download, FileText, Filter, Loader2, Eye } from 'lucide-react';
import { jsPDF } from 'jspdf';
import Modal from '../components/Modal';

const Reports = () => {
  const [customers, setCustomers] = useState([]);
  const [policies, setPolicies] = useState([]);
  const [payments, setPayments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isPreviewOpen, setIsPreviewOpen] = useState(false);
  const [previewReportId, setPreviewReportId] = useState(null);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [custRes, polRes, payRes] = await Promise.all([
          axios.get('http://localhost:5000/api/customers'),
          axios.get('http://localhost:5000/api/policies'),
          axios.get('http://localhost:5000/api/payments')
        ]);
        setCustomers(custRes.data);
        setPolicies(polRes.data);
        setPayments(payRes.data);
      } catch (error) {
        console.error("Error fetching reports backend data", error);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  const reportsList = [
    {
      id: 'customers',
      name: 'All Registered Customers Master List',
      type: 'Customers',
      description: 'Export all registered customer profiles, emails, phones, Aadhaar numbers, and addresses.',
    },
    {
      id: 'collections',
      name: 'Premium Payments & Collections History',
      type: 'Collections',
      description: 'Historical records of all premium collections, payment dates, and processed transaction amounts.',
    },
    {
      id: 'policies',
      name: 'Active Policies & Premium Frequencies',
      type: 'Policies',
      description: 'Current active policies, customer mappings, sum assured, premium amounts, and payment frequencies.',
    }
  ];

  const handleDownload = async (reportId) => {
    const doc = new jsPDF();

    const loadImageAsDataURL = (url) => new Promise((resolve) => {
      const img = new Image();
      img.crossOrigin = 'Anonymous';
      img.onload = () => {
        try {
          const canvas = document.createElement('canvas');
          const maxDim = 200;
          let w = img.width;
          let h = img.height;
          if (w > maxDim || h > maxDim) {
            const ratio = Math.min(maxDim / w, maxDim / h);
            w = w * ratio;
            h = h * ratio;
          }
          canvas.width = w;
          canvas.height = h;
          const ctx = canvas.getContext('2d');
          ctx.drawImage(img, 0, 0, w, h);
          resolve(canvas.toDataURL('image/png'));
        } catch (err) {
          resolve(null);
        }
      };
      img.onerror = () => resolve(null);
      img.src = url;
    });
    
    // Main Brand Title
    doc.setFont("helvetica", "bold");
    doc.setFontSize(22);
    doc.setTextColor(30, 58, 138); // LIC Deep Blue
    doc.text("LIC Agent Management Tracker", 14, 22);
    
    // Separator line
    doc.setDrawColor(226, 232, 240);
    doc.setLineWidth(0.5);
    doc.line(14, 46, 196, 46);

    let yPosition = 58;

    if (reportId === 'customers') {
      doc.setFontSize(14);
      doc.setFont("helvetica", "bold");
      doc.setTextColor(51, 65, 85);
      doc.text("All Registered Customers Master List", 14, 34);
      
      doc.setFontSize(9);
      doc.setFont("helvetica", "normal");
      doc.setTextColor(148, 163, 184);
      doc.text(`Generated on: ${new Date().toLocaleString()} | Total Records: ${customers.length}`, 14, 42);

      // Table Header
      doc.setFont("helvetica", "bold");
      doc.setFontSize(10);
      doc.setFillColor(241, 245, 249);
      doc.rect(14, yPosition - 7, 182, 10, "F");
      doc.setTextColor(71, 85, 105);
      doc.text("Photo", 18, yPosition);
      doc.text("Customer", 45, yPosition);
      doc.text("Phone", 100, yPosition);
      doc.text("Email", 145, yPosition);
      doc.text("Aadhaar", 190, yPosition);
      
      yPosition += 11;

      for (let idx = 0; idx < customers.length; idx++) {
        const c = customers[idx];
        if (yPosition > 270) {
          doc.addPage();
          yPosition = 30;
          doc.setFont("helvetica", "bold");
          doc.setFontSize(10);
          doc.setFillColor(241, 245, 249);
          doc.rect(14, yPosition - 7, 182, 10, "F");
          doc.setTextColor(71, 85, 105);
          doc.text("Photo", 18, yPosition);
          doc.text("Customer", 45, yPosition);
          doc.text("Phone", 100, yPosition);
          doc.text("Email", 145, yPosition);
          doc.text("Aadhaar", 190, yPosition);
          yPosition += 11;
        }

        doc.setFont("helvetica", "normal");
        doc.setFontSize(9);
        doc.setTextColor(51, 65, 85);

        if (idx % 2 === 0) {
          doc.setFillColor(252, 252, 252);
          doc.rect(14, yPosition - 7, 182, 10, "F");
        }

        // If photo exists, try to load and draw it, then shift text a little
        if (c.photo) {
          const imgData = await loadImageAsDataURL(c.photo).catch(() => null);
          if (imgData) {
            try {
              doc.addImage(imgData, 'PNG', 18, yPosition - 8, 10, 10);
              doc.text(c.fullName || 'N/A', 45, yPosition);
            } catch (e) {
              doc.text(c.fullName || 'N/A', 45, yPosition);
            }
          } else {
            doc.text(c.fullName || 'N/A', 45, yPosition);
          }
        } else {
          doc.text(c.fullName || 'N/A', 45, yPosition);
        }

        doc.text(c.phoneNumber || 'N/A', 100, yPosition);
        doc.text(c.email || 'No Email', 145, yPosition);
        doc.text(c.aadhaarNumber || 'Not Linked', 190, yPosition);

        doc.setDrawColor(241, 245, 249);
        doc.line(14, yPosition + 3, 196, yPosition + 3);
        yPosition += 11;
      }

    } else if (reportId === 'collections') {
      doc.setFontSize(14);
      doc.setFont("helvetica", "bold");
      doc.setTextColor(51, 65, 85);
      doc.text("Premium Payments & Collections History", 14, 34);
      
      doc.setFontSize(9);
      doc.setFont("helvetica", "normal");
      doc.setTextColor(148, 163, 184);
      doc.text(`Generated on: ${new Date().toLocaleString()} | Total Collections: ${payments.length}`, 14, 42);

      // Table Header
      doc.setFont("helvetica", "bold");
      doc.setFontSize(10);
      doc.setFillColor(241, 245, 249);
      doc.rect(14, yPosition - 7, 182, 10, "F");
      doc.setTextColor(71, 85, 105);
      doc.text("Payment Date", 18, yPosition);
      doc.text("Amount Paid", 65, yPosition);
      doc.text("Customer", 110, yPosition);
      doc.text("Policy Number", 155, yPosition);
      
      yPosition += 11;

      payments.forEach((p, idx) => {
        if (yPosition > 270) {
          doc.addPage();
          yPosition = 30;
          doc.setFont("helvetica", "bold");
          doc.setFontSize(10);
          doc.setFillColor(241, 245, 249);
          doc.rect(14, yPosition - 7, 182, 10, "F");
          doc.setTextColor(71, 85, 105);
          doc.text("Payment Date", 18, yPosition);
          doc.text("Amount Paid", 65, yPosition);
          doc.text("Customer", 110, yPosition);
          doc.text("Policy Number", 155, yPosition);
          yPosition += 11;
        }

        doc.setFont("helvetica", "normal");
        doc.setFontSize(9);
        doc.setTextColor(51, 65, 85);

        if (idx % 2 === 0) {
          doc.setFillColor(252, 252, 252);
          doc.rect(14, yPosition - 7, 182, 10, "F");
        }

        const dateStr = p.paymentDate ? new Date(p.paymentDate).toLocaleDateString() : 'N/A';
        doc.text(dateStr, 18, yPosition);
        doc.text(`Rs. ${p.amountPaid}`, 65, yPosition);
        doc.text(p.customer?.fullName || 'Unknown', 110, yPosition);
        doc.text(p.policy?.policyNumber || 'N/A', 155, yPosition);

        doc.setDrawColor(241, 245, 249);
        doc.line(14, yPosition + 3, 196, yPosition + 3);
        yPosition += 11;
      });

    } else if (reportId === 'policies') {
      doc.setFontSize(14);
      doc.setFont("helvetica", "bold");
      doc.setTextColor(51, 65, 85);
      doc.text("Active Policies & Premium Summary", 14, 34);
      
      doc.setFontSize(9);
      doc.setFont("helvetica", "normal");
      doc.setTextColor(148, 163, 184);
      doc.text(`Generated on: ${new Date().toLocaleString()} | Total Active Policies: ${policies.length}`, 14, 42);

      // Table Header
      doc.setFont("helvetica", "bold");
      doc.setFontSize(10);
      doc.setFillColor(241, 245, 249);
      doc.rect(14, yPosition - 7, 182, 10, "F");
      doc.setTextColor(71, 85, 105);
      doc.text("Policy Number", 18, yPosition);
      doc.text("Customer Name", 65, yPosition);
      doc.text("Premium (Freq)", 110, yPosition);
      doc.text("Next Due Date", 155, yPosition);
      
      yPosition += 11;

      policies.forEach((p, idx) => {
        if (yPosition > 270) {
          doc.addPage();
          yPosition = 30;
          doc.setFont("helvetica", "bold");
          doc.setFontSize(10);
          doc.setFillColor(241, 245, 249);
          doc.rect(14, yPosition - 7, 182, 10, "F");
          doc.setTextColor(71, 85, 105);
          doc.text("Policy Number", 18, yPosition);
          doc.text("Customer Name", 65, yPosition);
          doc.text("Premium (Freq)", 110, yPosition);
          doc.text("Next Due Date", 155, yPosition);
          yPosition += 11;
        }

        doc.setFont("helvetica", "normal");
        doc.setFontSize(9);
        doc.setTextColor(51, 65, 85);

        if (idx % 2 === 0) {
          doc.setFillColor(252, 252, 252);
          doc.rect(14, yPosition - 7, 182, 10, "F");
        }

        const dueStr = p.nextDueDate ? new Date(p.nextDueDate).toLocaleDateString() : 'N/A';
        doc.text(p.policyNumber || 'N/A', 18, yPosition);
        doc.text(p.customer?.fullName || 'Unknown', 65, yPosition);
        doc.text(`Rs. ${p.premiumAmount} (${p.premiumFrequency})`, 110, yPosition);
        doc.text(dueStr, 155, yPosition);

        doc.setDrawColor(241, 245, 249);
        doc.line(14, yPosition + 3, 196, yPosition + 3);
        yPosition += 11;
      });
    }

    // Footer Branding
    doc.setFont("helvetica", "italic");
    doc.setFontSize(8);
    doc.setTextColor(148, 163, 184);
    doc.text("Confidential document - generated automatically by LIC Premium Tracker.", 14, 285);
    
    doc.save(`${reportId}_Master_Report.pdf`);
  };

  const handleExportAll = async () => {
    // Generate all 3 reports sequentially
    await handleDownload('customers');
    await handleDownload('collections');
    await handleDownload('policies');
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <h1 className="text-2xl font-bold text-gray-900">Reports</h1>
        <button 
          onClick={handleExportAll}
          className="bg-lic-blue text-white px-4 py-2 rounded-lg font-medium hover:bg-blue-800 transition-colors flex items-center gap-2 shadow-sm shadow-blue-100"
        >
          <Download className="h-5 w-5" />
          Export All Master PDF Reports
        </button>
      </div>
      
      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
        <div className="p-4 border-b border-gray-100 flex justify-between items-center bg-gray-50/50">
          <h2 className="font-bold text-gray-800">Available Reports</h2>
        </div>
        
        {loading ? (
          <div className="p-12 text-center text-gray-500 flex flex-col items-center justify-center gap-2">
             <Loader2 className="animate-spin h-8 w-8 text-lic-blue" />
             <p className="text-sm font-medium">Preparing reporting database...</p>
          </div>
        ) : (
          <div className="divide-y divide-gray-100">
            {reportsList.map((report) => (
              <div key={report.id} className="p-6 hover:bg-blue-50/10 transition-colors flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                <div className="flex items-start gap-4">
                  <div className="bg-blue-50 p-3 rounded-xl text-blue-600 flex-shrink-0">
                    <FileText className="h-6 w-6" />
                  </div>
                  <div>
                    <h3 className="font-semibold text-gray-900 text-base">{report.name}</h3>
                    <p className="text-sm text-gray-500 mt-1 max-w-2xl">{report.description}</p>
                    <div className="mt-2.5 flex items-center gap-2">
                      <span className="px-2.5 py-0.5 bg-blue-50 text-blue-700 rounded-full text-xs font-semibold uppercase">{report.type}</span>
                      <span className="text-xs text-gray-400">PDF Document</span>
                    </div>
                  </div>
                </div>
                <button 
                  onClick={() => {
                    setPreviewReportId(report.id);
                    setIsPreviewOpen(true);
                  }}
                  className="bg-lic-blue text-white px-5 py-2.5 rounded-lg text-sm font-semibold hover:bg-blue-800 transition-all flex items-center gap-2 shadow-sm"
                >
                  <Eye className="h-4 w-4" /> View & Download
                </button>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Report Live High-Clarity Preview Modal */}
      <Modal 
        isOpen={isPreviewOpen} 
        onClose={() => setIsPreviewOpen(false)} 
        title={reportsList.find(r => r.id === previewReportId)?.name || "Report Live Preview"}
        size="max-w-5xl" // Large widescreen modal for absolute clarity!
      >
        {previewReportId && (
          <div className="space-y-6">
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center bg-blue-50 p-4 rounded-xl border border-blue-100 gap-3">
              <div>
                <h4 className="font-bold text-gray-900 text-sm">Verify Report Information</h4>
                <p className="text-xs text-gray-600 mt-0.5">Please review the table below for full clarity. Click Download to export the PDF version.</p>
              </div>
              <button 
                onClick={() => handleDownload(previewReportId)}
                className="bg-lic-blue text-white px-4 py-2 rounded-lg text-sm font-semibold hover:bg-blue-800 transition-colors flex items-center gap-2 shadow-sm flex-shrink-0"
              >
                <Download className="h-4 w-4" /> Download PDF Report
              </button>
            </div>

            <div className="overflow-x-auto border border-gray-200 rounded-xl max-h-[55vh]">
              {previewReportId === 'customers' && (
                <table className="w-full text-left text-sm text-gray-600">
                  <thead className="bg-gray-50 text-gray-700 text-xs uppercase font-semibold border-b border-gray-200">
                    <tr>
                      <th className="px-6 py-4">Photo</th>
                      <th className="px-6 py-4">Customer Name</th>
                      <th className="px-6 py-4">Phone Number</th>
                      <th className="px-6 py-4">Email Profile</th>
                      <th className="px-6 py-4">Aadhaar Card</th>
                      <th className="px-6 py-4">Full Address</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100">
                      {customers.length === 0 ? (
                      <tr><td colSpan="6" className="p-8 text-center text-gray-500">No customer profiles found.</td></tr>
                    ) : (
                      customers.map((c, idx) => (
                        <tr key={c._id || idx} className="hover:bg-blue-50/20 transition-colors">
                          <td className="px-6 py-4">
                            {c.photo ? (
                              <img src={c.photo} alt={c.fullName} className="h-10 w-10 rounded-full object-cover" />
                            ) : (
                              <div className="h-10 w-10 rounded-full bg-gray-100 flex items-center justify-center text-xs text-gray-400">No</div>
                            )}
                          </td>
                          <td className="px-6 py-4 font-semibold text-gray-900">{c.fullName}</td>
                          <td className="px-6 py-4 font-medium">{c.phoneNumber}</td>
                          <td className="px-6 py-4 text-xs text-gray-500">{c.email || 'N/A'}</td>
                          <td className="px-6 py-4 font-mono text-xs text-gray-600">{c.aadhaarNumber || 'Not Linked'}</td>
                          <td className="px-6 py-4 text-xs max-w-xs truncate" title={c.address}>{c.address || 'N/A'}</td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              )}

              {previewReportId === 'collections' && (
                <table className="w-full text-left text-sm text-gray-600">
                  <thead className="bg-gray-50 text-gray-700 text-xs uppercase font-semibold border-b border-gray-200">
                    <tr>
                      <th className="px-6 py-4">Payment Date</th>
                      <th className="px-6 py-4">Amount Paid</th>
                      <th className="px-6 py-4">Customer</th>
                      <th className="px-6 py-4">Policy Number</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100">
                    {payments.length === 0 ? (
                      <tr><td colSpan="4" className="p-8 text-center text-gray-500">No premium payments found.</td></tr>
                    ) : (
                      payments.map((p, idx) => (
                        <tr key={p._id || idx} className="hover:bg-blue-50/20 transition-colors">
                          <td className="px-6 py-4 font-medium">{p.paymentDate ? new Date(p.paymentDate).toLocaleDateString() : 'N/A'}</td>
                          <td className="px-6 py-4 font-semibold text-green-700">₹{p.amountPaid}</td>
                          <td className="px-6 py-4 font-medium text-gray-900">{p.customer?.fullName || 'Unknown'}</td>
                          <td className="px-6 py-4 font-mono text-xs text-gray-600">{p.policy?.policyNumber || 'N/A'}</td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              )}

              {previewReportId === 'policies' && (
                <table className="w-full text-left text-sm text-gray-600">
                  <thead className="bg-gray-50 text-gray-700 text-xs uppercase font-semibold border-b border-gray-200">
                    <tr>
                      <th className="px-6 py-4">Policy Number</th>
                      <th className="px-6 py-4">Customer Name</th>
                      <th className="px-6 py-4">Premium (Freq)</th>
                      <th className="px-6 py-4">Next Due Date</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100">
                    {policies.length === 0 ? (
                      <tr><td colSpan="4" className="p-8 text-center text-gray-500">No active policies found.</td></tr>
                    ) : (
                      policies.map((p, idx) => (
                        <tr key={p._id || idx} className="hover:bg-blue-50/20 transition-colors">
                          <td className="px-6 py-4 font-bold text-lic-blue">{p.policyNumber}</td>
                          <td className="px-6 py-4 font-medium text-gray-900">{p.customer?.fullName || 'Unknown'}</td>
                          <td className="px-6 py-4 font-semibold text-gray-700">₹{p.premiumAmount} <span className="text-xs font-normal text-gray-500">({p.premiumFrequency})</span></td>
                          <td className="px-6 py-4 font-medium text-red-600">{p.nextDueDate ? new Date(p.nextDueDate).toLocaleDateString() : 'N/A'}</td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              )}
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
};

export default Reports;
