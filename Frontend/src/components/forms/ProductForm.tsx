import { useEffect, useState } from 'react'
import { api } from '../../services/api'
import { Offcanvas } from '../ui/Offcanvas'
import type { Product } from '../../types'

const initialProductData: Product = {
  Name: '',
  Description: '',
  SKU: '',
  Price: 0,
  TaxPercentage: 18,
  Unit: 'pcs',
  StockQuantity: 0,
}

export function ProductForm() {
  const [formData, setFormData] = useState<Product>(initialProductData)
  const [editingProduct, setEditingProduct] = useState<Product | null>(null)
  const [products, setProducts] = useState<Product[]>([])
  const [loading, setLoading] = useState(false)
  const [isOffcanvasOpen, setIsOffcanvasOpen] = useState(false)
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null)
  const [searchQuery, setSearchQuery] = useState('')
  const [stockFilter, setStockFilter] = useState<'all' | 'in_stock' | 'low_stock' | 'out_of_stock'>('all')
  const [deletingId, setDeletingId] = useState<number | null>(null)

  const loadProducts = async () => {
    try {
      const res = await api.getProducts()
      setProducts(res.Result || [])
    } catch (err) {
      console.error(err)
    }
  }

  useEffect(() => {
    let isMounted = true
    api.getProducts()
      .then((res) => {
        if (isMounted) {
          setProducts(res.Result || [])
        }
      })
      .catch((err) => console.error(err))

    return () => {
      isMounted = false
    }
  }, [])

  const handleOpenAdd = () => {
    setEditingProduct(null)
    setFormData(initialProductData)
    setMessage(null)
    setIsOffcanvasOpen(true)
  }

  const handleOpenEdit = (product: Product) => {
    setEditingProduct(product)
    setFormData({
      ...product,
      Price: Number(product.Price) || 0,
      TaxPercentage: Number(product.TaxPercentage) || 0,
      StockQuantity: Number(product.StockQuantity) || 0,
      Description: product.Description || '',
    })
    setMessage(null)
    setIsOffcanvasOpen(true)
  }

  const handleClose = () => {
    setEditingProduct(null)
    setFormData(initialProductData)
    setIsOffcanvasOpen(false)
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setMessage(null)

    try {
      if (editingProduct?.id) {
        await api.updateProduct(editingProduct.id, {
          Name: formData.Name,
          Description: formData.Description || null,
          SKU: formData.SKU,
          Price: Number(formData.Price),
          TaxPercentage: Number(formData.TaxPercentage),
          Unit: formData.Unit,
          StockQuantity: Number(formData.StockQuantity),
        })
        setMessage({ type: 'success', text: `Product "${formData.Name}" updated successfully.` })
      } else {
        await api.createProduct({
          Name: formData.Name,
          Description: formData.Description || null,
          SKU: formData.SKU,
          Price: Number(formData.Price),
          TaxPercentage: Number(formData.TaxPercentage),
          Unit: formData.Unit,
          StockQuantity: Number(formData.StockQuantity),
        })
        setMessage({ type: 'success', text: `Product "${formData.Name}" created successfully.` })
      }
      handleClose()
      loadProducts()
    } catch (err) {
      setMessage({ type: 'error', text: err instanceof Error ? err.message : 'Failed to save product' })
    } finally {
      setLoading(false)
    }
  }

  const handleDelete = async (id: number, name: string) => {
    if (!window.confirm(`Are you sure you want to delete "${name}"?`)) {
      return
    }

    setDeletingId(id)
    try {
      await api.deleteProduct(id)
      setMessage({ type: 'success', text: `Product "${name}" deleted.` })
      loadProducts()
    } catch (err) {
      setMessage({ type: 'error', text: err instanceof Error ? err.message : 'Failed to delete product' })
    } finally {
      setDeletingId(null)
    }
  }

  // Quick SKU generator helper
  const generateSKU = () => {
    const prefix = (formData.Name || 'PRD').substring(0, 3).toUpperCase().replace(/[^A-Z]/g, 'X')
    const random = Math.floor(1000 + Math.random() * 9000)
    setFormData((prev) => ({ ...prev, SKU: `${prefix}-${random}` }))
  }

  const filteredProducts = products.filter((p) => {
    const q = searchQuery.toLowerCase()
    const matchesSearch =
      p.Name?.toLowerCase().includes(q) ||
      p.SKU?.toLowerCase().includes(q) ||
      p.Description?.toLowerCase().includes(q) ||
      p.Unit?.toLowerCase().includes(q)

    if (!matchesSearch) return false

    const stock = Number(p.StockQuantity) || 0
    if (stockFilter === 'in_stock') return stock > 10
    if (stockFilter === 'low_stock') return stock > 0 && stock <= 10
    if (stockFilter === 'out_of_stock') return stock <= 0
    return true
  })

  // Aggregate stats
  const totalStockUnits = products.reduce((acc, p) => acc + (Number(p.StockQuantity) || 0), 0)
  const outOfStockCount = products.filter((p) => (Number(p.StockQuantity) || 0) <= 0).length

  return (
    <div className="h-full flex flex-col overflow-hidden min-h-0 space-y-4">
      {/* Top Action Bar */}
      <div className="shrink-0 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 pb-3 border-b border-slate-200">
        <div>
          <h1 className="text-xl font-bold text-slate-900">Products</h1>
          <p className="text-xs text-slate-500 mt-0.5">Manage catalog items, pricing models, and stock inventory</p>
        </div>
        <button
          type="button"
          onClick={handleOpenAdd}
          className="flex items-center gap-1.5 px-3.5 py-2 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-medium rounded-lg transition-colors shadow-xs shrink-0 self-start sm:self-auto cursor-pointer"
        >
          <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
          </svg>
          <span>Add Product</span>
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
            className="text-slate-400 hover:text-slate-700 text-base leading-none cursor-pointer"
          >
            &times;
          </button>
        </div>
      )}

      {/* Main Products List Table Card */}
      <div className="flex-1 flex flex-col min-h-0 bg-white border border-slate-200 rounded-xl shadow-xs overflow-hidden">
        {/* Search & Filter Header */}
        <div className="shrink-0 p-3.5 border-b border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 bg-slate-50/50">
          <div className="flex flex-wrap items-center gap-2 flex-1">
            <div className="relative max-w-xs w-full">
              <svg
                className="w-4 h-4 absolute left-3 top-2.5 text-slate-400"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
                />
              </svg>
              <input
                type="text"
                placeholder="Search products by name, SKU..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-9 pr-3 py-1.5 bg-white border border-slate-300 rounded-lg text-xs placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>

            {/* Stock status filter tabs */}
            <div className="flex items-center gap-1 bg-slate-100 p-0.5 rounded-lg border border-slate-200 text-xs">
              <button
                type="button"
                onClick={() => setStockFilter('all')}
                className={`px-2.5 py-1 rounded-md font-medium transition-colors cursor-pointer ${
                  stockFilter === 'all'
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                All ({products.length})
              </button>
              <button
                type="button"
                onClick={() => setStockFilter('in_stock')}
                className={`px-2.5 py-1 rounded-md font-medium transition-colors cursor-pointer ${
                  stockFilter === 'in_stock'
                    ? 'bg-white text-emerald-700 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                In Stock
              </button>
              <button
                type="button"
                onClick={() => setStockFilter('low_stock')}
                className={`px-2.5 py-1 rounded-md font-medium transition-colors cursor-pointer ${
                  stockFilter === 'low_stock'
                    ? 'bg-white text-amber-700 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Low Stock
              </button>
              <button
                type="button"
                onClick={() => setStockFilter('out_of_stock')}
                className={`px-2.5 py-1 rounded-md font-medium transition-colors cursor-pointer ${
                  stockFilter === 'out_of_stock'
                    ? 'bg-white text-red-700 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Out of Stock ({outOfStockCount})
              </button>
            </div>
          </div>

          <div className="text-xs text-slate-500 font-medium">
            Total Inventory: <span className="font-semibold text-slate-800">{totalStockUnits}</span> units
          </div>
        </div>

        {/* Scrollable Table Viewport */}
        <div className="flex-1 overflow-auto min-h-0">
          <table className="w-full text-left border-collapse text-xs">
            <thead className="bg-slate-50 sticky top-0 z-10 border-b border-slate-200 text-slate-600 font-semibold uppercase tracking-wider text-[11px]">
              <tr>
                <th className="py-2.5 px-3.5">Product & Details</th>
                <th className="py-2.5 px-3.5">SKU</th>
                <th className="py-2.5 px-3.5 text-right">Price</th>
                <th className="py-2.5 px-3.5 text-center">Unit</th>
                <th className="py-2.5 px-3.5 text-center">Tax %</th>
                <th className="py-2.5 px-3.5 text-center">Stock</th>
                <th className="py-2.5 px-3.5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredProducts.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-12 text-center text-slate-400">
                    <div className="max-w-xs mx-auto space-y-1.5">
                      <svg className="w-8 h-8 mx-auto text-slate-300" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" />
                      </svg>
                      <p className="font-semibold text-slate-600">No products found</p>
                      <p className="text-[11px]">
                        {searchQuery ? 'Try matching a different keyword.' : 'Click "Add Product" to create your first catalog item.'}
                      </p>
                    </div>
                  </td>
                </tr>
              ) : (
                filteredProducts.map((p) => {
                  const stock = Number(p.StockQuantity) || 0
                  return (
                    <tr key={p.id} className="hover:bg-slate-50/75 transition-colors">
                      <td className="py-2.5 px-3.5">
                        <p className="font-semibold text-slate-900">{p.Name}</p>
                        {p.Description && (
                          <p className="text-[11px] text-slate-500 truncate max-w-xs">{p.Description}</p>
                        )}
                      </td>
                      <td className="py-2.5 px-3.5 font-medium text-slate-700">
                        <span className="px-1.5 py-0.5 bg-slate-100 border border-slate-200 rounded text-[11px]">
                          {p.SKU}
                        </span>
                      </td>
                      <td className="py-2.5 px-3.5 text-right font-semibold text-slate-900">
                        ₹{Number(p.Price).toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                      </td>
                      <td className="py-2.5 px-3.5 text-center text-slate-600 capitalize">
                        {p.Unit || 'pcs'}
                      </td>
                      <td className="py-2.5 px-3.5 text-center">
                        <span className="text-[11px] font-medium px-2 py-0.5 rounded-full bg-slate-100 text-slate-700">
                          {p.TaxPercentage}%
                        </span>
                      </td>
                      <td className="py-2.5 px-3.5 text-center">
                        {stock > 10 ? (
                          <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[11px] font-medium bg-emerald-50 text-emerald-700 border border-emerald-200">
                            {stock} {p.Unit}
                          </span>
                        ) : stock > 0 ? (
                          <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[11px] font-medium bg-amber-50 text-amber-700 border border-amber-200">
                            Low: {stock} {p.Unit}
                          </span>
                        ) : (
                          <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[11px] font-medium bg-red-50 text-red-700 border border-red-200">
                            Out of stock
                          </span>
                        )}
                      </td>
                      <td className="py-2.5 px-3.5 text-right whitespace-nowrap">
                        <div className="flex items-center justify-end gap-1.5">
                          <button
                            type="button"
                            onClick={() => handleOpenEdit(p)}
                            className="px-2 py-1 text-[11px] font-medium text-slate-700 hover:text-indigo-600 hover:bg-slate-100 rounded transition-colors cursor-pointer"
                          >
                            Edit
                          </button>
                          <button
                            type="button"
                            disabled={deletingId === p.id}
                            onClick={() => p.id && handleDelete(p.id, p.Name)}
                            className="px-2 py-1 text-[11px] font-medium text-red-600 hover:text-red-700 hover:bg-red-50 rounded transition-colors disabled:opacity-50 cursor-pointer"
                          >
                            {deletingId === p.id ? 'Deleting...' : 'Delete'}
                          </button>
                        </div>
                      </td>
                    </tr>
                  )
                })
              )}
            </tbody>
          </table>
        </div>

        {/* Footer info bar */}
        <div className="shrink-0 px-3.5 py-2.5 border-t border-slate-200 bg-slate-50 text-xs text-slate-500 flex items-center justify-between">
          <span>Showing {filteredProducts.length} of {products.length} products</span>
          <span className="text-[11px] text-slate-400">All prices include applicable standard units</span>
        </div>
      </div>

      {/* Offcanvas Drawer for Add / Edit Product */}
      <Offcanvas
        isOpen={isOffcanvasOpen}
        onClose={handleClose}
        title={editingProduct ? 'Edit Product' : 'Add New Product'}
        description={
          editingProduct
            ? 'Update product details, pricing, and inventory stock'
            : 'Fill in the information below to add a new product to your catalog'
        }
        size="md"
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Product Name *
            </label>
            <input
              type="text"
              required
              placeholder="e.g. Wireless Mouse, Consulting Package"
              value={formData.Name}
              onChange={(e) => setFormData({ ...formData, Name: e.target.value })}
              className="w-full px-3 py-2 bg-white border border-slate-300 rounded-lg text-slate-900 text-xs focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <div className="flex items-center justify-between mb-1">
                <label className="block text-xs font-semibold text-slate-700">SKU / Code *</label>
                <button
                  type="button"
                  onClick={generateSKU}
                  className="text-[11px] text-indigo-600 hover:text-indigo-800 font-medium cursor-pointer"
                >
                  Generate
                </button>
              </div>
              <input
                type="text"
                required
                placeholder="e.g. PRD-001"
                value={formData.SKU}
                onChange={(e) => setFormData({ ...formData, SKU: e.target.value })}
                className="w-full px-3 py-2 bg-white border border-slate-300 rounded-lg text-slate-900 text-xs focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Unit of Measure *
              </label>
              <select
                value={formData.Unit}
                onChange={(e) => setFormData({ ...formData, Unit: e.target.value })}
                className="w-full px-3 py-2 bg-white border border-slate-300 rounded-lg text-slate-900 text-xs focus:outline-none focus:ring-2 focus:ring-indigo-500"
              >
                <option value="pcs">Pieces (pcs)</option>
                <option value="box">Box</option>
                <option value="kg">Kilogram (kg)</option>
                <option value="g">Gram (g)</option>
                <option value="meter">Meter (m)</option>
                <option value="ltr">Liter (ltr)</option>
                <option value="hrs">Hours (hrs)</option>
                <option value="set">Set</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Unit Price (₹) *
              </label>
              <input
                type="number"
                required
                min={0}
                step="0.01"
                placeholder="0.00"
                value={formData.Price || ''}
                onChange={(e) => setFormData({ ...formData, Price: Number(e.target.value) })}
                className="w-full px-3 py-2 bg-white border border-slate-300 rounded-lg text-slate-900 text-xs focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Tax Rate (%) *
              </label>
              <select
                value={formData.TaxPercentage}
                onChange={(e) => setFormData({ ...formData, TaxPercentage: Number(e.target.value) })}
                className="w-full px-3 py-2 bg-white border border-slate-300 rounded-lg text-slate-900 text-xs focus:outline-none focus:ring-2 focus:ring-indigo-500"
              >
                <option value={0}>0% (Tax Exempt)</option>
                <option value={5}>5% (GST)</option>
                <option value={12}>12% (GST)</option>
                <option value={18}>18% (Standard GST)</option>
                <option value={28}>28% (Luxury GST)</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Stock Quantity *
              </label>
              <input
                type="number"
                required
                min={0}
                placeholder="0"
                value={formData.StockQuantity}
                onChange={(e) => setFormData({ ...formData, StockQuantity: Number(e.target.value) })}
                className="w-full px-3 py-2 bg-white border border-slate-300 rounded-lg text-slate-900 text-xs focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Description (Optional)
            </label>
            <textarea
              rows={3}
              placeholder="Detailed product specifications, notes, or model details..."
              value={formData.Description || ''}
              onChange={(e) => setFormData({ ...formData, Description: e.target.value })}
              className="w-full px-3 py-2 bg-white border border-slate-300 rounded-lg text-slate-900 text-xs focus:outline-none focus:ring-2 focus:ring-indigo-500 resize-none"
            />
          </div>

          <div className="pt-4 border-t border-slate-200 flex items-center justify-end gap-2">
            <button
              type="button"
              onClick={handleClose}
              className="px-3.5 py-2 text-xs font-medium text-slate-700 hover:bg-slate-100 rounded-lg transition-colors cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={loading}
              className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-medium rounded-lg transition-colors disabled:opacity-50 flex items-center gap-2 cursor-pointer shadow-xs"
            >
              {loading && <div className="w-3.5 h-3.5 border-2 border-white border-t-transparent rounded-full animate-spin" />}
              <span>{editingProduct ? 'Update Product' : 'Save Product'}</span>
            </button>
          </div>
        </form>
      </Offcanvas>
    </div>
  )
}
