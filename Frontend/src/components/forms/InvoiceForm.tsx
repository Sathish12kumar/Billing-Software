import { useEffect, useState } from 'react'
import { api } from '../../services/api'
import { Offcanvas } from '../ui/Offcanvas'
import type { Company, Customer, CreateInvoiceInput, Invoice, Product } from '../../types'

interface FormItem {
  Description: string
  Price: number
  TaxPercentage: number
  Unit: string
  Quantity: number
  ProductId?: number | null
}

const emptyItem: FormItem = {
  Description: '',
  Price: 0,
  TaxPercentage: 0,
  Unit: 'pcs',
  Quantity: 1,
  ProductId: null,
}

export function InvoiceForm() {
  const [companies, setCompanies] = useState<Company[]>([])
  const [customers, setCustomers] = useState<Customer[]>([])
  const [invoices, setInvoices] = useState<Invoice[]>([])
  const [products, setProducts] = useState<Product[]>([])

  // State with no default pre-selected values - user must choose
  const [companyId, setCompanyId] = useState<number | ''>('')
  const [customerId, setCustomerId] = useState<number | ''>('')
  const [invoiceNumber, setInvoiceNumber] = useState('')
  const [dueDate, setDueDate] = useState('')
  const [discount, setDiscount] = useState<number>(0)
  const [paymentStatus, setPaymentStatus] = useState('unpaid')
  const [notes, setNotes] = useState('')
  const [items, setItems] = useState<FormItem[]>([{ ...emptyItem }])

  const [loading, setLoading] = useState(false)
  const [isOffcanvasOpen, setIsOffcanvasOpen] = useState(false)
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null)
  const [searchQuery, setSearchQuery] = useState('')

  const loadDependencies = async () => {
    try {
      const [compRes, custRes, invRes, prodRes] = await Promise.all([
        api.getCompanies(),
        api.getCustomers(),
        api.getInvoices(),
        api.getProducts(),
      ])

      setCompanies(compRes.Result || [])
      setCustomers(custRes.Result || [])
      setInvoices(invRes.Result || [])
      setProducts(prodRes.Result || [])
    } catch (err) {
      console.error(err)
    }
  }

  useEffect(() => {
    let isMounted = true
    Promise.all([api.getCompanies(), api.getCustomers(), api.getInvoices(), api.getProducts()])
      .then(([compRes, custRes, invRes, prodRes]) => {
        if (!isMounted) return
        setCompanies(compRes.Result || [])
        setCustomers(custRes.Result || [])
        setInvoices(invRes.Result || [])
        setProducts(prodRes.Result || [])
      })
      .catch((err) => console.error(err))

    return () => {
      isMounted = false
    }
  }, [])

  // Clear all fields to fresh empty state
  const resetFormState = () => {
    setCompanyId('')
    setCustomerId('')
    setInvoiceNumber('')
    setDueDate('')
    setDiscount(0)
    setPaymentStatus('unpaid')
    setNotes('')
    setItems([{ ...emptyItem }])
  }

  // Open modal and reset fields so user starts clean
  const handleOpenAdd = () => {
    resetFormState()
    setMessage(null)
    setIsOffcanvasOpen(true)
  }

  // Cancel / Close modal and reset fields so previous canceled values are removed
  const handleCloseAdd = () => {
    resetFormState()
    setIsOffcanvasOpen(false)
  }

  const addItem = () => {
    setItems([
      ...items,
      { ...emptyItem },
    ])
  }

  const removeItem = (index: number) => {
    if (items.length === 1) return
    setItems(items.filter((_, i) => i !== index))
  }

  const updateItem = (index: number, field: keyof FormItem, value: string | number | null | undefined) => {
    const updated = [...items]
    updated[index] = { ...updated[index], [field]: value }
    setItems(updated)
  }

  const handleProductSelect = (index: number, productIdStr: string) => {
    if (!productIdStr) {
      updateItem(index, 'ProductId', null)
      return
    }
    const prodId = Number(productIdStr)
    const product = products.find((p) => p.id === prodId)
    if (product) {
      setItems((prev) =>
        prev.map((item, i) =>
          i === index
            ? {
                ...item,
                Description: product.Name,
                Price: Number(product.Price) || 0,
                TaxPercentage: Number(product.TaxPercentage) || 0,
                Unit: product.Unit || 'pcs',
                ProductId: product.id,
              }
            : item,
        ),
      )
    }
  }

  // Auto-calculated totals
  const subTotal = items.reduce((acc, it) => acc + (Number(it.Price) || 0) * (Number(it.Quantity) || 1), 0)
  const taxAmount = items.reduce(
    (acc, it) =>
      acc +
      ((Number(it.Price) || 0) * (Number(it.Quantity) || 1) * (Number(it.TaxPercentage) || 0)) / 100,
    0,
  )
  const totalAmount = Math.max(0, subTotal - (Number(discount) || 0) + taxAmount)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!companyId || !customerId) {
      setMessage({ type: 'error', text: 'Please select both a Company and a Customer' })
      return
    }

    if (items.length === 0 || !items.some((it) => it.Description.trim())) {
      setMessage({ type: 'error', text: 'Please provide at least one item description' })
      return
    }

    setLoading(true)
    setMessage(null)

    try {
      const generatedNumber = invoiceNumber.trim() || `INV-${Date.now().toString().slice(-6)}`
      const payload: CreateInvoiceInput = {
        InvoiceNumber: generatedNumber,
        CompanyId: Number(companyId),
        CustomerId: Number(customerId),
        DueDate: dueDate ? new Date(dueDate).toISOString() : undefined,
        Discount: Number(discount) || 0,
        PaymentStatus: paymentStatus,
        Notes: notes,
        items: items.map((it) => ({
          Description: it.Description,
          Price: Number(it.Price),
          TaxPercentage: Number(it.TaxPercentage),
          Unit: it.Unit || 'pcs',
          Quantity: Number(it.Quantity),
          ProductId: it.ProductId || null,
        })),
      }

      await api.createInvoice(payload)
      setMessage({ type: 'success', text: `Invoice ${generatedNumber} generated successfully.` })

      resetFormState()
      setIsOffcanvasOpen(false)
      loadDependencies()
    } catch (err) {
      setMessage({ type: 'error', text: err instanceof Error ? err.message : 'Failed to create invoice' })
    } finally {
      setLoading(false)
    }
  }

  const handleDelete = async (num: string) => {
    if (!window.confirm(`Are you sure you want to delete invoice ${num}?`)) return
    try {
      await api.deleteInvoice(num)
      setMessage({ type: 'success', text: `Invoice ${num} deleted.` })
      loadDependencies()
    } catch (err) {
      setMessage({ type: 'error', text: err instanceof Error ? err.message : 'Failed to delete' })
    }
  }

  const filteredInvoices = invoices.filter((inv) => {
    const q = searchQuery.toLowerCase()
    return (
      inv.InvoiceNumber?.toLowerCase().includes(q) ||
      inv.Company?.CompanyName?.toLowerCase().includes(q) ||
      inv.Customers?.FirstName?.toLowerCase().includes(q) ||
      inv.Customers?.Email?.toLowerCase().includes(q)
    )
  })

  // const totalRevenue = invoices.reduce((acc, inv) => acc + (Number(inv.TotalAmount) || 0), 0)

  return (
    <div className="h-full flex flex-col overflow-hidden min-h-0 space-y-4">
      {/* Top Action Bar (Without manual Refresh button) */}
      <div className="shrink-0 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 pb-3 border-b border-slate-200">
        <div>
          <h1 className="text-xl font-bold text-slate-900">Invoices</h1>
          <p className="text-xs text-slate-500 mt-0.5">Generate, issue, and manage billing invoices</p>
        </div>
        <button
          type="button"
          onClick={handleOpenAdd}
          className="flex items-center gap-1.5 px-3.5 py-2 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-medium rounded-lg transition-colors shadow-xs shrink-0 self-start sm:self-auto"
        >
          <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
          </svg>
          <span>Create Invoice</span>
        </button>
      </div>

      {message && (
        <div
          className={`shrink-0 p-3 rounded-lg text-xs font-medium flex items-center justify-between ${message.type === 'success'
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

      {/* Summary Metrics Row */}
      {/* <div className="shrink-0 grid grid-cols-1 sm:grid-cols-3 gap-3">
        <div className="bg-white border border-slate-200 rounded-xl p-3.5 shadow-xs">
          <p className="text-xs font-medium text-slate-500">Total Invoices</p>
          <p className="text-xl font-bold text-slate-900 mt-0.5">{invoices.length}</p>
        </div>
        <div className="bg-white border border-slate-200 rounded-xl p-3.5 shadow-xs">
          <p className="text-xs font-medium text-slate-500">Total Invoiced Amount</p>
          <p className="text-xl font-bold text-slate-900 mt-0.5">₹{totalRevenue.toFixed(2)}</p>
        </div>
        <div className="bg-white border border-slate-200 rounded-xl p-3.5 shadow-xs">
          <p className="text-xs font-medium text-slate-500">Available Companies / Customers</p>
          <p className="text-xl font-bold text-slate-900 mt-0.5">{companies.length} / {customers.length}</p>
        </div>
      </div> */}

      {/* Main Invoices Table Card - Only Table Body Scrolls */}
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
              placeholder="Search by invoice #, customer, company..."
              className="w-full pl-9 pr-3 py-1.5 bg-white border border-slate-300 rounded-lg text-xs text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
          </div>
          <span className="text-xs text-slate-500 font-medium">
            Showing {filteredInvoices.length} of {invoices.length} invoices
          </span>
        </div>

        {/* Scrollable Table Container */}
        <div className="flex-1 overflow-auto min-h-0">
          <table className="w-full text-left text-xs">
            <thead className="sticky top-0 bg-slate-50 text-slate-600 uppercase font-semibold border-b border-slate-200 z-10">
              <tr>
                <th className="px-4 py-3">Invoice #</th>
                <th className="px-4 py-3">Company (Issuer)</th>
                <th className="px-4 py-3">Customer (Recipient)</th>
                <th className="px-4 py-3">Date</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3 text-right">Amount</th>
                <th className="px-4 py-3 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-slate-700">
              {filteredInvoices.length === 0 ? (
                <tr>
                  <td colSpan={7} className="px-4 py-12 text-center text-slate-400">
                    <p className="text-sm font-medium text-slate-500">No invoices found</p>
                    <p className="text-xs text-slate-400 mt-1">Click "Create Invoice" to issue your first invoice.</p>
                  </td>
                </tr>
              ) : (
                filteredInvoices.map((inv) => (
                  <tr key={inv.InvoiceNumber} className="hover:bg-slate-50/80 transition-colors">
                    <td className="px-4 py-3 font-semibold text-indigo-600">
                      {inv.InvoiceNumber}
                    </td>
                    <td className="px-4 py-3 font-medium text-slate-900">
                      {inv.Company?.CompanyName || `Company #${inv.CompanyId}`}
                    </td>
                    <td className="px-4 py-3 text-slate-600">
                      {inv.Customers ? `${inv.Customers.FirstName} ${inv.Customers.LastName || ''}` : `Customer #${inv.CustomerId}`}
                    </td>
                    <td className="px-4 py-3 text-slate-500">
                      {new Date(inv.InvoiceDate).toLocaleDateString()}
                    </td>
                    <td className="px-4 py-3">
                      <span
                        className={`inline-block text-[11px] font-semibold px-2 py-0.5 rounded-full ${inv.PaymentStatus === 'paid'
                          ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                          : 'bg-amber-50 text-amber-700 border border-amber-200'
                          }`}
                      >
                        {inv.PaymentStatus || 'unpaid'}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-right font-bold text-slate-900">
                      ₹{Number(inv.TotalAmount).toFixed(2)}
                    </td>
                    <td className="px-4 py-3 text-right">
                      <button
                        type="button"
                        onClick={() => handleDelete(inv.InvoiceNumber)}
                        className="text-red-600 hover:text-red-800 font-medium hover:underline"
                      >
                        Delete
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Offcanvas Drawer for Creating Invoice */}
      <Offcanvas
        isOpen={isOffcanvasOpen}
        onClose={handleCloseAdd}
        title="Create New Invoice"
        description="Select issuer and recipient, add line items, and generate invoice"
        size="xl"
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Issuer & Recipient - No default selection */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 bg-slate-50 p-3.5 rounded-lg border border-slate-200">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Company (Issuer) *</label>
              {companies.length === 0 ? (
                <p className="text-xs text-amber-700 p-2 bg-amber-50 border border-amber-200 rounded">
                  No companies available. Please create a company first.
                </p>
              ) : (
                <select
                  required
                  value={companyId}
                  onChange={(e) => setCompanyId(e.target.value ? Number(e.target.value) : '')}
                  className="w-full px-3 py-2 bg-white border border-slate-300 rounded-lg text-slate-900 text-xs focus:outline-none focus:ring-2 focus:ring-indigo-500"
                >
                  <option value="">-- Choose Company --</option>
                  {companies.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.CompanyName} ({c.GSTNumber})
                    </option>
                  ))}
                </select>
              )}
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Customer (Recipient) *</label>
              {customers.length === 0 ? (
                <p className="text-xs text-amber-700 p-2 bg-amber-50 border border-amber-200 rounded">
                  No customers available. Please add a customer first.
                </p>
              ) : (
                <select
                  required
                  value={customerId}
                  onChange={(e) => setCustomerId(e.target.value ? Number(e.target.value) : '')}
                  className="w-full px-3 py-2 bg-white border border-slate-300 rounded-lg text-slate-900 text-xs focus:outline-none focus:ring-2 focus:ring-indigo-500"
                >
                  <option value="">-- Choose Customer --</option>
                  {customers.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.FirstName} {c.LastName || ''} ({c.Email})
                    </option>
                  ))}
                </select>
              )}
            </div>
          </div>

          {/* Invoice Meta */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">Invoice Number (Optional)</label>
              <input
                type="text"
                value={invoiceNumber}
                onChange={(e) => setInvoiceNumber(e.target.value)}
                placeholder="Auto-generated if blank"
                className="w-full px-3 py-2 bg-white border border-slate-300 rounded-lg text-slate-900 text-xs focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">Due Date</label>
              <input
                type="date"
                value={dueDate}
                onChange={(e) => setDueDate(e.target.value)}
                className="w-full px-3 py-2 bg-white border border-slate-300 rounded-lg text-slate-900 text-xs focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">Payment Status</label>
              <select
                value={paymentStatus}
                onChange={(e) => setPaymentStatus(e.target.value)}
                className="w-full px-3 py-2 bg-white border border-slate-300 rounded-lg text-slate-900 text-xs focus:outline-none focus:ring-2 focus:ring-indigo-500"
              >
                <option value="unpaid">Unpaid</option>
                <option value="paid">Paid</option>
                <option value="partially_paid">Partially Paid</option>
              </select>
            </div>
          </div>

          {/* Line Items - Starts Blank without hardcoded default services */}
          <div className="space-y-3 pt-2">
            <div className="flex items-center justify-between">
              <label className="text-xs font-bold text-slate-900">Line Items</label>
              <button
                type="button"
                onClick={addItem}
                className="text-xs text-indigo-600 hover:text-indigo-800 font-semibold"
              >
                + Add Item
              </button>
            </div>

            <div className="space-y-2">
              {items.map((item, index) => (
                <div
                  key={index}
                  className="grid grid-cols-12 gap-2 bg-slate-50 p-2.5 rounded-lg border border-slate-200 items-end"
                >
                  <div className="col-span-12 sm:col-span-5">
                    <div className="flex items-center justify-between mb-0.5">
                      <label className="block text-[11px] text-slate-500">Description *</label>
                      {products.length > 0 && (
                        <select
                          value={item.ProductId || ''}
                          onChange={(e) => handleProductSelect(index, e.target.value)}
                          className="text-[10px] text-indigo-600 bg-transparent border-0 font-medium cursor-pointer hover:underline focus:outline-none"
                        >
                          <option value="">Quick select product...</option>
                          {products.map((p) => (
                            <option key={p.id} value={p.id}>
                              {p.Name} (₹{Number(p.Price)})
                            </option>
                          ))}
                        </select>
                      )}
                    </div>
                    <input
                      type="text"
                      required
                      placeholder="Item / service description"
                      value={item.Description}
                      onChange={(e) => updateItem(index, 'Description', e.target.value)}
                      className="w-full px-2.5 py-1.5 bg-white border border-slate-300 rounded text-slate-900 text-xs focus:outline-none focus:ring-1 focus:ring-indigo-500"
                    />
                  </div>
                  <div className="col-span-4 sm:col-span-2">
                    <label className="block text-[11px] text-slate-500 mb-0.5">Price (₹) *</label>
                    <input
                      type="number"
                      required
                      min={0}
                      step="any"
                      placeholder="0"
                      value={item.Price || ''}
                      onChange={(e) => updateItem(index, 'Price', Number(e.target.value))}
                      className="w-full px-2.5 py-1.5 bg-white border border-slate-300 rounded text-slate-900 text-xs focus:outline-none focus:ring-1 focus:ring-indigo-500"
                    />
                  </div>
                  <div className="col-span-3 sm:col-span-2">
                    <label className="block text-[11px] text-slate-500 mb-0.5">Tax %</label>
                    <input
                      type="number"
                      min={0}
                      placeholder="0"
                      value={item.TaxPercentage || ''}
                      onChange={(e) => updateItem(index, 'TaxPercentage', Number(e.target.value))}
                      className="w-full px-2.5 py-1.5 bg-white border border-slate-300 rounded text-slate-900 text-xs focus:outline-none focus:ring-1 focus:ring-indigo-500"
                    />
                  </div>
                  <div className="col-span-3 sm:col-span-2">
                    <label className="block text-[11px] text-slate-500 mb-0.5">Qty</label>
                    <input
                      type="number"
                      min={1}
                      value={item.Quantity}
                      onChange={(e) => updateItem(index, 'Quantity', Number(e.target.value))}
                      className="w-full px-2.5 py-1.5 bg-white border border-slate-300 rounded text-slate-900 text-xs focus:outline-none focus:ring-1 focus:ring-indigo-500"
                    />
                  </div>
                  <div className="col-span-2 sm:col-span-1 flex justify-center pb-1">
                    <button
                      type="button"
                      onClick={() => removeItem(index)}
                      disabled={items.length === 1}
                      title="Remove Item"
                      className="text-slate-400 hover:text-red-600 disabled:opacity-30 p-1 text-base leading-none"
                    >
                      &times;
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Notes & Summary */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">Notes / Terms</label>
              <textarea
                rows={3}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Payment terms, bank details, or notes"
                className="w-full px-3 py-2 bg-white border border-slate-300 rounded-lg text-slate-900 text-xs focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>

            <div className="bg-slate-50 p-3.5 rounded-lg border border-slate-200 space-y-1.5 text-xs">
              <div className="flex justify-between text-slate-600">
                <span>Subtotal:</span>
                <span className="font-medium">₹{subTotal.toFixed(2)}</span>
              </div>
              <div className="flex justify-between items-center text-slate-600">
                <span>Discount:</span>
                <input
                  type="number"
                  min={0}
                  value={discount || ''}
                  placeholder="0"
                  onChange={(e) => setDiscount(Number(e.target.value))}
                  className="w-20 px-2 py-0.5 bg-white border border-slate-300 rounded text-right text-slate-900 text-xs"
                />
              </div>
              <div className="flex justify-between text-slate-600">
                <span>Tax (GST):</span>
                <span className="font-medium">₹{taxAmount.toFixed(2)}</span>
              </div>
              <div className="flex justify-between text-slate-900 font-bold text-sm border-t border-slate-200 pt-2">
                <span>Total Payable:</span>
                <span className="text-indigo-600">₹{totalAmount.toFixed(2)}</span>
              </div>
            </div>
          </div>

          {/* Action Buttons */}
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
              disabled={loading || companies.length === 0 || customers.length === 0}
              className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-white rounded-lg text-xs font-medium transition-colors shadow-xs"
            >
              {loading ? 'Generating...' : 'Issue Invoice'}
            </button>
          </div>
        </form>
      </Offcanvas>
    </div>
  )
}
