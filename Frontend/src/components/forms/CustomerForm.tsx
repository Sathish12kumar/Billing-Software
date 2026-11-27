import { useEffect, useState } from 'react'
import { api } from '../../services/api'
import { Offcanvas } from '../ui/Offcanvas'
import type { Customer } from '../../types'

const initialCustomerData: Customer = {
  FirstName: '',
  LastName: '',
  Email: '',
  Phone: '',
  Password: '',
}

export function CustomerForm() {
  const [formData, setFormData] = useState<Customer>(initialCustomerData)
  const [customers, setCustomers] = useState<Customer[]>([])
  const [loading, setLoading] = useState(false)
  const [isOffcanvasOpen, setIsOffcanvasOpen] = useState(false)
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null)
  const [searchQuery, setSearchQuery] = useState('')

  const loadCustomers = async () => {
    try {
      const res = await api.getCustomers()
      setCustomers(res.Result || [])
    } catch (err) {
      console.error(err)
    }
  }

  useEffect(() => {
    let isMounted = true
    api.getCustomers()
      .then((res) => {
        if (isMounted) {
          setCustomers(res.Result || [])
        }
      })
      .catch((err) => console.error(err))

    return () => {
      isMounted = false
    }
  }, [])

  // Open Add modal and clear any previous input
  const handleOpenAdd = () => {
    setFormData(initialCustomerData)
    setMessage(null)
    setIsOffcanvasOpen(true)
  }

  // Cancel / Close modal and reset values so previous data isn't retained
  const handleCloseAdd = () => {
    setFormData(initialCustomerData)
    setIsOffcanvasOpen(false)
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setMessage(null)

    try {
      await api.createCustomer(formData)
      setMessage({ type: 'success', text: `Customer ${formData.FirstName} saved successfully.` })
      setFormData(initialCustomerData)
      setIsOffcanvasOpen(false)
      loadCustomers()
    } catch (err) {
      setMessage({ type: 'error', text: err instanceof Error ? err.message : 'Failed to save customer' })
    } finally {
      setLoading(false)
    }
  }

  const filteredCustomers = customers.filter((c) => {
    const q = searchQuery.toLowerCase()
    return (
      c.FirstName?.toLowerCase().includes(q) ||
      c.LastName?.toLowerCase().includes(q) ||
      c.Email?.toLowerCase().includes(q) ||
      c.Phone?.toLowerCase().includes(q)
    )
  })

  return (
    <div className="h-full flex flex-col overflow-hidden min-h-0 space-y-4">
      {/* Top Action Bar (Without manual Refresh button) */}
      <div className="shrink-0 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 pb-3 border-b border-slate-200">
        <div>
          <h1 className="text-xl font-bold text-slate-900">Customers</h1>
          <p className="text-xs text-slate-500 mt-0.5">Manage customer directory and accounts</p>
        </div>
        <button
          type="button"
          onClick={handleOpenAdd}
          className="flex items-center gap-1.5 px-3.5 py-2 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-medium rounded-lg transition-colors shadow-xs shrink-0 self-start sm:self-auto"
        >
          <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
          </svg>
          <span>Add Customer</span>
        </button>
      </div>

      {message && (
        <div
          className={`shrink-0 p-3 rounded-lg text-xs font-medium flex items-center justify-between ${
            message.type === 'success'
              ? 'bg-emerald-50 border border-emerald-200 text-emerald-800'
              : 'bg-red-50 border border-red-200 text-red-800'
          }`}
        >
          <span>{message.text}</span>
          <button
            type="button"
            onClick={() => setMessage(null)}
            className="text-slate-400 hover:text-slate-700 text-base leading-none"
          >
            &times;
          </button>
        </div>
      )}

      {/* Main Customers List / Table Card - Only Table Scrolls */}
      <div className="flex-1 flex flex-col min-h-0 bg-white border border-slate-200 rounded-xl shadow-xs overflow-hidden">
        {/* Search & Count Filter Header */}
        <div className="shrink-0 p-3.5 border-b border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 bg-slate-50/50">
          <div className="relative max-w-xs w-full">
            <svg
              className="w-4 h-4 absolute left-3 top-2.5 text-slate-400"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
            </svg>
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search customers..."
              className="w-full pl-9 pr-3 py-1.5 bg-white border border-slate-300 rounded-lg text-xs text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
          </div>
          <span className="text-xs text-slate-500 font-medium">
            Showing {filteredCustomers.length} of {customers.length} customers
          </span>
        </div>

        {/* Scrollable Table Container */}
        <div className="flex-1 overflow-auto min-h-0">
          <table className="w-full text-left text-xs">
            <thead className="sticky top-0 bg-slate-50 text-slate-600 uppercase font-semibold border-b border-slate-200 z-10">
              <tr>
                <th className="px-4 py-3">Customer</th>
                <th className="px-4 py-3">Email</th>
                <th className="px-4 py-3">Phone</th>
                <th className="px-4 py-3 text-right">Customer ID</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-slate-700">
              {filteredCustomers.length === 0 ? (
                <tr>
                  <td colSpan={4} className="px-4 py-12 text-center text-slate-400">
                    <p className="text-sm font-medium text-slate-500">No customers found</p>
                    <p className="text-xs text-slate-400 mt-1">Click "Add Customer" to create an account.</p>
                  </td>
                </tr>
              ) : (
                filteredCustomers.map((c) => (
                  <tr key={c.id || c.Email} className="hover:bg-slate-50/80 transition-colors">
                    <td className="px-4 py-3 font-semibold text-slate-900 flex items-center gap-2.5">
                      <div className="w-7 h-7 rounded-full bg-slate-100 text-slate-700 font-bold flex items-center justify-center text-xs shrink-0 border border-slate-200">
                        {c.FirstName?.charAt(0).toUpperCase()}
                      </div>
                      <span>{c.FirstName} {c.LastName || ''}</span>
                    </td>
                    <td className="px-4 py-3 text-slate-600">{c.Email}</td>
                    <td className="px-4 py-3 text-slate-600">{c.Phone}</td>
                    <td className="px-4 py-3 text-right text-slate-400">#{c.id}</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Offcanvas Drawer for Creating Customer */}
      <Offcanvas
        isOpen={isOffcanvasOpen}
        onClose={handleCloseAdd}
        title="Add New Customer"
        description="Enter customer details to create an account in the billing system"
        size="md"
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">First Name *</label>
              <input
                type="text"
                required
                value={formData.FirstName}
                onChange={(e) => setFormData({ ...formData, FirstName: e.target.value })}
                placeholder="First Name"
                className="w-full px-3 py-2 bg-white border border-slate-300 rounded-lg text-slate-900 text-xs focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">Last Name</label>
              <input
                type="text"
                value={formData.LastName || ''}
                onChange={(e) => setFormData({ ...formData, LastName: e.target.value })}
                placeholder="Last Name"
                className="w-full px-3 py-2 bg-white border border-slate-300 rounded-lg text-slate-900 text-xs focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">Email Address *</label>
            <input
              type="email"
              required
              value={formData.Email}
              onChange={(e) => setFormData({ ...formData, Email: e.target.value })}
              placeholder="customer@example.com"
              className="w-full px-3 py-2 bg-white border border-slate-300 rounded-lg text-slate-900 text-xs focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">Phone Number *</label>
            <input
              type="tel"
              required
              value={formData.Phone}
              onChange={(e) => setFormData({ ...formData, Phone: e.target.value })}
              placeholder="Phone number"
              className="w-full px-3 py-2 bg-white border border-slate-300 rounded-lg text-slate-900 text-xs focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">Account Password *</label>
            <input
              type="password"
              required
              value={formData.Password}
              onChange={(e) => setFormData({ ...formData, Password: e.target.value })}
              placeholder="Password"
              className="w-full px-3 py-2 bg-white border border-slate-300 rounded-lg text-slate-900 text-xs focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
          </div>

          <div className="pt-4 border-t border-slate-200 flex items-center justify-end gap-2.5">
            <button
              type="button"
              onClick={handleCloseAdd}
              className="px-4 py-2 border border-slate-300 rounded-lg text-xs font-medium text-slate-700 hover:bg-slate-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={loading}
              className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-white rounded-lg text-xs font-medium transition-colors shadow-xs"
            >
              {loading ? 'Saving...' : 'Save Customer'}
            </button>
          </div>
        </form>
      </Offcanvas>
    </div>
  )
}
