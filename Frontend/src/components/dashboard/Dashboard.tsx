import { useEffect, useState } from 'react'
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  PieChart,
  Pie,
  Cell,
} from 'recharts'
import { api } from '../../services/api'
import { ChartContainer, ChartTooltipContent } from '../ui/Chart'
import type { DashboardData } from '../../types'

interface DashboardProps {
  onNavigate?: (tab: 'dashboard' | 'invoices' | 'customers' | 'companies' | 'products') => void
}

const STATUS_COLORS: Record<string, string> = {
  Paid: '#10b981', // Emerald
  Unpaid: '#f59e0b', // Amber
  'Partially Paid': '#6366f1', // Indigo
}

export function Dashboard({ onNavigate }: DashboardProps) {
  const [data, setData] = useState<DashboardData | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const reloadData = async () => {
    setLoading(true)
    setError(null)
    try {
      const res = await api.getDashboard()
      setData(res.Result)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load dashboard data')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    let ignore = false
    api
      .getDashboard()
      .then((res) => {
        if (!ignore) {
          setData(res.Result)
          setLoading(false)
        }
      })
      .catch((err) => {
        if (!ignore) {
          setError(err instanceof Error ? err.message : 'Failed to load dashboard data')
          setLoading(false)
        }
      })

    return () => {
      ignore = true
    }
  }, [])

  if (loading) {
    return (
      <div className="h-full flex items-center justify-center p-8">
        <div className="text-center space-y-3">
          <div className="w-8 h-8 border-2 border-indigo-600 border-t-transparent rounded-full animate-spin mx-auto" />
          <p className="text-xs text-slate-500 font-medium">Loading dashboard overview...</p>
        </div>
      </div>
    )
  }

  if (error || !data) {
    return (
      <div className="p-6 bg-red-50 border border-red-200 rounded-xl text-center space-y-2 max-w-lg mx-auto my-12">
        <p className="text-sm font-semibold text-red-700">{error || 'Unable to load dashboard'}</p>
        <button
          type="button"
          onClick={reloadData}
          className="px-3.5 py-1.5 bg-red-600 text-white rounded-lg text-xs font-medium hover:bg-red-700 transition-colors"
        >
          Try Again
        </button>
      </div>
    )
  }

  const { metrics, recentInvoices, recentCustomers } = data

  // Prepare chart data for Payment Status Breakdown
  const pieData = [
    { name: 'Paid', value: metrics.paidInvoicesCount || 0, color: STATUS_COLORS.Paid },
    { name: 'Unpaid', value: metrics.unpaidInvoicesCount || 0, color: STATUS_COLORS.Unpaid },
    { name: 'Partially Paid', value: metrics.partiallyPaidCount || 0, color: STATUS_COLORS['Partially Paid'] },
  ].filter((item) => item.value > 0)

  // Fallback if no invoices exist yet
  const displayPieData =
    pieData.length > 0
      ? pieData
      : [{ name: 'No Invoices', value: 1, color: '#e2e8f0' }]

  // Revenue Comparison Bar Chart Data
  const barData = [
    {
      category: 'Paid Received',
      amount: metrics.totalPaidAmount,
      fill: '#10b981',
    },
    {
      category: 'Pending Dues',
      amount: metrics.totalUnpaidAmount,
      fill: '#f59e0b',
    },
    {
      category: 'Total Invoiced',
      amount: metrics.totalRevenue,
      fill: '#6366f1',
    },
  ]

  return (
    <div className="h-full flex flex-col overflow-auto min-h-0 space-y-5 pr-1">
      {/* Top Header */}
      <div className="shrink-0 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 pb-3 border-b border-slate-200">
        <div>
          <h1 className="text-xl font-bold text-slate-900 tracking-tight">Dashboard</h1>
          <p className="text-xs text-slate-500 mt-0.5">
            Real-time business performance, collection metrics, and activity summary
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={reloadData}
            className="flex items-center gap-1.5 px-3 py-1.5 bg-white border border-slate-300 hover:bg-slate-50 text-slate-700 text-xs font-medium rounded-lg transition-colors shadow-xs"
          >
            <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
            </svg>
            <span>Refresh</span>
          </button>
        </div>
      </div>

      {/* KPI Metric Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Total Revenue */}
        <div className="bg-white border border-slate-200 rounded-xl p-4 shadow-xs hover:border-slate-300 transition-colors">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-500">Total Invoiced</span>
            <span className="p-1.5 rounded-lg bg-indigo-50 text-indigo-600">
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
            </span>
          </div>
          <div className="mt-2">
            <p className="text-2xl font-bold text-slate-900 tracking-tight">
              ₹{metrics.totalRevenue.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
            </p>
            <p className="text-[11px] text-slate-400 mt-0.5">
              Across {metrics.totalInvoices} issued invoice{metrics.totalInvoices === 1 ? '' : 's'}
            </p>
          </div>
        </div>

        {/* Total Paid */}
        <div className="bg-white border border-slate-200 rounded-xl p-4 shadow-xs hover:border-slate-300 transition-colors">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-500">Collected Revenue</span>
            <span className="p-1.5 rounded-lg bg-emerald-50 text-emerald-600">
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
            </span>
          </div>
          <div className="mt-2">
            <p className="text-2xl font-bold text-emerald-600 tracking-tight">
              ₹{metrics.totalPaidAmount.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
            </p>
            <p className="text-[11px] text-emerald-700/80 font-medium mt-0.5">
              {metrics.paidInvoicesCount} paid fully
            </p>
          </div>
        </div>

        {/* Pending Receivables */}
        <div className="bg-white border border-slate-200 rounded-xl p-4 shadow-xs hover:border-slate-300 transition-colors">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-500">Pending Receivables</span>
            <span className="p-1.5 rounded-lg bg-amber-50 text-amber-600">
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
            </span>
          </div>
          <div className="mt-2">
            <p className="text-2xl font-bold text-amber-600 tracking-tight">
              ₹{metrics.totalUnpaidAmount.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
            </p>
            <p className="text-[11px] text-amber-700/80 font-medium mt-0.5">
              {metrics.unpaidInvoicesCount + metrics.partiallyPaidCount} pending action
            </p>
          </div>
        </div>

        {/* Master Directory Counts */}
        <div className="bg-white border border-slate-200 rounded-xl p-4 shadow-xs hover:border-slate-300 transition-colors">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-500">Directory Entities</span>
            <span className="p-1.5 rounded-lg bg-sky-50 text-sky-600">
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
              </svg>
            </span>
          </div>
          <div className="mt-2 flex items-baseline gap-3">
            <div>
              <p className="text-xl font-bold text-slate-900">{metrics.totalCustomers}</p>
              <p className="text-[10px] text-slate-400 uppercase font-semibold">Customers</p>
            </div>
            <span className="text-slate-300 text-lg">/</span>
            <div>
              <p className="text-xl font-bold text-slate-900">{metrics.totalCompanies}</p>
              <p className="text-[10px] text-slate-400 uppercase font-semibold">Companies</p>
            </div>
            <span className="text-slate-300 text-lg">/</span>
            <div>
              <p className="text-xl font-bold text-slate-900">{metrics.totalProducts || 0}</p>
              <p className="text-[10px] text-slate-400 uppercase font-semibold">Products</p>
            </div>
          </div>
        </div>
      </div>

      {/* shadcn Charts Section */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        {/* Bar Chart Card: Revenue Performance */}
        <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-xs lg:col-span-2 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <div>
                <h3 className="text-sm font-semibold text-slate-900">Revenue Performance</h3>
                <p className="text-xs text-slate-500">Comparison of paid collections against total invoiced</p>
              </div>
              <span className="text-[11px] font-medium px-2.5 py-1 bg-slate-100 text-slate-700 rounded-md">
                Currency: INR (₹)
              </span>
            </div>

            <div className="mt-4">
              <ChartContainer height={260}>
                <BarChart data={barData} margin={{ top: 15, right: 10, left: 0, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                  <XAxis
                    dataKey="category"
                    stroke="#94a3b8"
                    fontSize={11}
                    tickLine={false}
                    axisLine={{ stroke: '#e2e8f0' }}
                  />
                  <YAxis
                    stroke="#94a3b8"
                    fontSize={11}
                    tickLine={false}
                    axisLine={false}
                    tickFormatter={(val) => `₹${val >= 1000 ? `${(val / 1000).toFixed(0)}k` : val}`}
                  />
                  <Tooltip
                    content={
                      <ChartTooltipContent
                        formatter={(val) => `₹${Number(val).toLocaleString('en-IN', { minimumFractionDigits: 2 })}`}
                      />
                    }
                  />
                  <Bar
                    dataKey="amount"
                    name="Amount"
                    radius={[6, 6, 0, 0]}
                    maxBarSize={48}
                  >
                    {barData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.fill} />
                    ))}
                  </Bar>
                </BarChart>
              </ChartContainer>
            </div>
          </div>

          <div className="flex items-center justify-center gap-6 pt-3 border-t border-slate-100 text-xs text-slate-600">
            <div className="flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full bg-emerald-500" />
              <span>Paid (Received)</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full bg-amber-500" />
              <span>Pending Dues</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full bg-indigo-600" />
              <span>Gross Invoiced</span>
            </div>
          </div>
        </div>

        {/* Pie / Donut Chart Card: Payment Status Distribution */}
        <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-xs flex flex-col justify-between">
          <div>
            <div className="pb-3 border-b border-slate-100">
              <h3 className="text-sm font-semibold text-slate-900">Payment Breakdown</h3>
              <p className="text-xs text-slate-500">Distribution of invoices by status</p>
            </div>

            <div className="mt-4 flex items-center justify-center">
              <ChartContainer height={220}>
                <PieChart>
                  <Pie
                    data={displayPieData}
                    cx="50%"
                    cy="50%"
                    innerRadius={55}
                    outerRadius={80}
                    paddingAngle={3}
                    dataKey="value"
                  >
                    {displayPieData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip content={<ChartTooltipContent />} />
                </PieChart>
              </ChartContainer>
            </div>
          </div>

          {/* Legend Badges */}
          <div className="space-y-2 pt-3 border-t border-slate-100">
            <div className="flex items-center justify-between text-xs">
              <div className="flex items-center gap-2">
                <span className="w-2.5 h-2.5 rounded-full bg-emerald-500" />
                <span className="text-slate-700">Fully Paid</span>
              </div>
              <span className="font-bold text-slate-900">{metrics.paidInvoicesCount}</span>
            </div>
            <div className="flex items-center justify-between text-xs">
              <div className="flex items-center gap-2">
                <span className="w-2.5 h-2.5 rounded-full bg-amber-500" />
                <span className="text-slate-700">Unpaid</span>
              </div>
              <span className="font-bold text-slate-900">{metrics.unpaidInvoicesCount}</span>
            </div>
            <div className="flex items-center justify-between text-xs">
              <div className="flex items-center gap-2">
                <span className="w-2.5 h-2.5 rounded-full bg-indigo-500" />
                <span className="text-slate-700">Partially Paid</span>
              </div>
              <span className="font-bold text-slate-900">{metrics.partiallyPaidCount}</span>
            </div>
          </div>
        </div>
      </div>

      {/* Recent Activity: Recent Invoices & Customers */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        {/* Recent Invoices Table (Span 2) */}
        <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-xs lg:col-span-2 flex flex-col">
          <div className="flex items-center justify-between pb-3 border-b border-slate-200">
            <div>
              <h3 className="text-sm font-semibold text-slate-900">Recent Invoices</h3>
              <p className="text-xs text-slate-500">Latest generated invoices</p>
            </div>
            {onNavigate && (
              <button
                type="button"
                onClick={() => onNavigate('invoices')}
                className="text-xs text-indigo-600 hover:text-indigo-800 font-semibold hover:underline"
              >
                View All &rarr;
              </button>
            )}
          </div>

          <div className="overflow-x-auto mt-3">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 text-slate-600 uppercase font-semibold border-b border-slate-200">
                <tr>
                  <th className="px-3 py-2">Invoice #</th>
                  <th className="px-3 py-2">Recipient</th>
                  <th className="px-3 py-2">Date</th>
                  <th className="px-3 py-2">Status</th>
                  <th className="px-3 py-2 text-right">Amount</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-slate-700">
                {recentInvoices.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="py-6 text-center text-slate-400">
                      No invoices created yet.
                    </td>
                  </tr>
                ) : (
                  recentInvoices.map((inv) => (
                    <tr key={inv.InvoiceNumber} className="hover:bg-slate-50/70">
                      <td className="px-3 py-2.5 font-semibold text-indigo-600">
                        {inv.InvoiceNumber}
                      </td>
                      <td className="px-3 py-2.5 text-slate-900 truncate max-w-[140px]">
                        {inv.Customers
                          ? `${inv.Customers.FirstName} ${inv.Customers.LastName || ''}`
                          : `Customer #${inv.CustomerId}`}
                      </td>
                      <td className="px-3 py-2.5 text-slate-500">
                        {new Date(inv.InvoiceDate).toLocaleDateString()}
                      </td>
                      <td className="px-3 py-2.5">
                        <span
                          className={`inline-block text-[10px] font-semibold px-2 py-0.5 rounded-full ${
                            inv.PaymentStatus === 'paid'
                              ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                              : 'bg-amber-50 text-amber-700 border border-amber-200'
                          }`}
                        >
                          {inv.PaymentStatus || 'unpaid'}
                        </span>
                      </td>
                      <td className="px-3 py-2.5 text-right font-bold text-slate-900">
                        ₹{Number(inv.TotalAmount).toFixed(2)}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Recent Customers List (Span 1) */}
        <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-xs flex flex-col">
          <div className="flex items-center justify-between pb-3 border-b border-slate-200">
            <div>
              <h3 className="text-sm font-semibold text-slate-900">New Customers</h3>
              <p className="text-xs text-slate-500">Recently onboarded</p>
            </div>
            {onNavigate && (
              <button
                type="button"
                onClick={() => onNavigate('customers')}
                className="text-xs text-indigo-600 hover:text-indigo-800 font-semibold hover:underline"
              >
                View All &rarr;
              </button>
            )}
          </div>

          <div className="divide-y divide-slate-100 mt-2 flex-1">
            {recentCustomers.length === 0 ? (
              <div className="py-8 text-center text-slate-400 text-xs">
                No customers registered yet.
              </div>
            ) : (
              recentCustomers.map((c) => (
                <div key={c.id || c.Email} className="py-2.5 flex items-center justify-between gap-3">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <div className="w-7 h-7 rounded-full bg-slate-100 text-slate-700 font-bold text-xs flex items-center justify-center shrink-0 border border-slate-200">
                      {c.FirstName.charAt(0).toUpperCase()}
                    </div>
                    <div className="truncate">
                      <p className="text-xs font-semibold text-slate-900 truncate">
                        {c.FirstName} {c.LastName || ''}
                      </p>
                      <p className="text-[11px] text-slate-400 truncate">{c.Email}</p>
                    </div>
                  </div>
                  <span className="text-[10px] text-slate-400 font-mono shrink-0">#{c.id}</span>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
