import { useEffect, useState } from 'react'
import { api } from '../../services/api'
import { Offcanvas } from '../ui/Offcanvas'
import type { Company } from '../../types'

const initialCompanyData: Company = {
  CompanyName: '',
  CompanyEmail: '',
  CompanyPhone: '',
  GSTNumber: '',
  Address: '',
}

export function CompanyForm() {
  const [formData, setFormData] = useState<Company>(initialCompanyData)
  const [companies, setCompanies] = useState<Company[]>([])
  const [loading, setLoading] = useState(false)
  const [isOffcanvasOpen, setIsOffcanvasOpen] = useState(false)
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null)
  const [searchQuery, setSearchQuery] = useState('')

  const loadCompanies = async () => {
    try {
      const res = await api.getCompanies()
      setCompanies(res.Result || [])
    } catch (err) {
      console.error(err)
    }
  }

  useEffect(() => {
    let isMounted = true
    api.getCompanies()
      .then((res) => {
        if (isMounted) {
          setCompanies(res.Result || [])
        }
      })
      .catch((err) => console.error(err))

    return () => {
      isMounted = false
    }
  }, [])

  // Open Add modal and clear any previous input
  const handleOpenAdd = () => {
    setFormData(initialCompanyData)
    setMessage(null)
    setIsOffcanvasOpen(true)
  }

  // Cancel / Close modal and reset values so previous data isn't retained
  const handleCloseAdd = () => {
    setFormData(initialCompanyData)
    setIsOffcanvasOpen(false)
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setMessage(null)

    try {
      await api.createCompany(formData)
      setMessage({ type: 'success', text: `Company "${formData.CompanyName}" saved successfully.` })
      setFormData(initialCompanyData)
      setIsOffcanvasOpen(false)
      loadCompanies()
    } catch (err) {
      setMessage({ type: 'error', text: err instanceof Error ? err.message : 'Failed to save company' })
    } finally {
      setLoading(false)
    }
  }

  const filteredCompanies = companies.filter((c) => {
    const q = searchQuery.toLowerCase()
    return (
      c.CompanyName?.toLowerCase().includes(q) ||
      c.CompanyEmail?.toLowerCase().includes(q) ||
      c.GSTNumber?.toLowerCase().includes(q) ||
      c.Address?.toLowerCase().includes(q)
    )
  })

  return (
    <div className="h-full flex flex-col overflow-hidden min-h-0 space-y-4">
      {/* Top Action Bar (Without manual Refresh button) */}
      <div className="shrink-0 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 pb-3 border-b border-slate-200">
        <div>
          <h1 className="text-xl font-bold text-slate-900">Companies</h1>
          <p className="text-xs text-slate-500 mt-0.5">Manage registered billing entities and tax profiles</p>
        </div>
        <button
          type="button"
          onClick={handleOpenAdd}
          className="flex items-center gap-1.5 px-3.5 py-2 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-medium rounded-lg transition-colors shadow-xs shrink-0 self-start sm:self-auto"
        >
          <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
          </svg>
          <span>Add Company</span>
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

      {/* Main Companies List / Table Card - Only Table Scrolls */}
      <div className="flex-1 flex flex-col min-h-0 bg-white border border-slate-200 rounded-xl shadow-xs overflow-hidden">
        {/* Search Bar Header */}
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
              placeholder="Search companies by name or GST..."
              className="w-full pl-9 pr-3 py-1.5 bg-white border border-slate-300 rounded-lg text-xs text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
          </div>
          <span className="text-xs text-slate-500 font-medium">
            Showing {filteredCompanies.length} of {companies.length} companies
          </span>
        </div>

        {/* Scrollable Table Container */}
        <div className="flex-1 overflow-auto min-h-0">
          <table className="w-full text-left text-xs">
            <thead className="sticky top-0 bg-slate-50 text-slate-600 uppercase font-semibold border-b border-slate-200 z-10">
              <tr>
                <th className="px-4 py-3">Company</th>
                <th className="px-4 py-3">GST Number</th>
                <th className="px-4 py-3">Email</th>
                <th className="px-4 py-3">Phone</th>
                <th className="px-4 py-3">Address</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-slate-700">
              {filteredCompanies.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-4 py-12 text-center text-slate-400">
                    <p className="text-sm font-medium text-slate-500">No companies found</p>
                    <p className="text-xs text-slate-400 mt-1">Click "Add Company" to add a company entity.</p>
                  </td>
                </tr>
              ) : (
                filteredCompanies.map((c) => (
                  <tr key={c.id || c.CompanyName} className="hover:bg-slate-50/80 transition-colors">
                    <td className="px-4 py-3 font-semibold text-slate-900 flex items-center gap-2.5">
                      <div className="w-7 h-7 rounded-lg bg-slate-100 text-slate-700 font-bold flex items-center justify-center text-xs shrink-0 border border-slate-200">
                        {c.CompanyName?.charAt(0).toUpperCase()}
                      </div>
                      <span>{c.CompanyName}</span>
                    </td>
                    <td className="px-4 py-3 font-medium text-indigo-700">{c.GSTNumber}</td>
                    <td className="px-4 py-3 text-slate-600">{c.CompanyEmail}</td>
                    <td className="px-4 py-3 text-slate-600">{c.CompanyPhone}</td>
                    <td className="px-4 py-3 text-slate-500 max-w-xs truncate">{c.Address}</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Offcanvas Drawer for Creating Company */}
      <Offcanvas
        isOpen={isOffcanvasOpen}
        onClose={handleCloseAdd}
        title="Add New Company"
        description="Register a legal entity for issuing tax invoices and receipts"
        size="md"
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">Company Name *</label>
            <input
              type="text"
              required
              value={formData.CompanyName}
              onChange={(e) => setFormData({ ...formData, CompanyName: e.target.value })}
              placeholder="e.g. Acme Corporation Pvt Ltd"
              className="w-full px-3 py-2 bg-white border border-slate-300 rounded-lg text-slate-900 text-xs focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">Company Email *</label>
              <input
                type="email"
                required
                value={formData.CompanyEmail}
                onChange={(e) => setFormData({ ...formData, CompanyEmail: e.target.value })}
                placeholder="billing@company.com"
                className="w-full px-3 py-2 bg-white border border-slate-300 rounded-lg text-slate-900 text-xs focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">Company Phone *</label>
              <input
                type="tel"
                required
                value={formData.CompanyPhone}
                onChange={(e) => setFormData({ ...formData, CompanyPhone: e.target.value })}
                placeholder="+91 44 2345 6789"
                className="w-full px-3 py-2 bg-white border border-slate-300 rounded-lg text-slate-900 text-xs focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">GST Number *</label>
            <input
              type="text"
              required
              value={formData.GSTNumber}
              onChange={(e) => setFormData({ ...formData, GSTNumber: e.target.value.toUpperCase() })}
              placeholder="e.g. 33AAAAA0000A1Z5"
              className="w-full px-3 py-2 bg-white border border-slate-300 rounded-lg text-slate-900 text-xs uppercase focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">Office Address *</label>
            <textarea
              required
              rows={3}
              value={formData.Address}
              onChange={(e) => setFormData({ ...formData, Address: e.target.value })}
              placeholder="Suite 101, Tech Park, City, PIN"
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
              {loading ? 'Saving...' : 'Save Company'}
            </button>
          </div>
        </form>
      </Offcanvas>
    </div>
  )
}
