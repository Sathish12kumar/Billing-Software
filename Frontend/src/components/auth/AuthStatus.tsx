import React, { useState } from 'react'
import { api } from '../../services/api'
import type { Customer } from '../../types'

interface AuthStatusProps {
  customer: Customer
  onLogout: () => void
}

export const AuthStatus: React.FC<AuthStatusProps> = ({ customer, onLogout }) => {
  const [refreshing, setRefreshing] = useState(false)
  const [refreshResult, setRefreshResult] = useState<string | null>(null)
  const [loggingOut, setLoggingOut] = useState(false)

  const handleRefresh = async () => {
    setRefreshing(true)
    setRefreshResult(null)
    try {
      const res = await api.refreshToken()
      setRefreshResult(`Token refreshed at ${new Date().toLocaleTimeString()}! New Token length: ${res.Result?.Token?.length || 0}`)
    } catch (err) {
      setRefreshResult(`Refresh failed: ${err instanceof Error ? err.message : 'Error'}`)
    } finally {
      setRefreshing(false)
    }
  }

  const handleLogout = async () => {
    setLoggingOut(true)
    try {
      await api.logout()
      onLogout()
    } catch (err) {
      console.error(err)
      onLogout()
    } finally {
      setLoggingOut(false)
    }
  }

  return (
    <div className="bg-slate-800/90 border border-emerald-800/50 rounded-2xl p-6 shadow-xl max-w-xl w-full mx-auto space-y-4">
      <div className="flex items-center justify-between border-b border-slate-700/60 pb-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-full bg-emerald-500/20 border border-emerald-500/40 text-emerald-400 font-bold flex items-center justify-center text-lg">
            {customer.FirstName.charAt(0).toUpperCase()}
          </div>
          <div>
            <h3 className="text-white font-bold text-base">
              {customer.FirstName} {customer.LastName || ''}
            </h3>
            <p className="text-xs text-emerald-400 font-medium">Logged in via Customer Account</p>
          </div>
        </div>

        <button
          onClick={handleLogout}
          disabled={loggingOut}
          className="px-4 py-2 bg-red-600/20 hover:bg-red-600/30 border border-red-500/40 text-red-300 text-xs font-semibold rounded-xl transition-all"
        >
          {loggingOut ? 'Logging out...' : 'Logout'}
        </button>
      </div>

      <div className="grid grid-cols-2 gap-3 text-xs bg-slate-900/60 p-3.5 rounded-xl border border-slate-700/60">
        <div>
          <span className="text-slate-500 block">Customer ID:</span>
          <span className="text-slate-200 font-semibold">{customer.id ?? 'Active'}</span>
        </div>
        <div>
          <span className="text-slate-500 block">Email:</span>
          <span className="text-slate-200">{customer.Email}</span>
        </div>
        <div>
          <span className="text-slate-500 block">Phone:</span>
          <span className="text-slate-200">{customer.Phone}</span>
        </div>
        <div>
          <span className="text-slate-500 block">Session Status:</span>
          <span className="text-emerald-400 font-semibold">Protected via HTTP Cookie</span>
        </div>
      </div>

      {refreshResult && (
        <div className="p-3 bg-indigo-950/80 border border-indigo-800 text-indigo-300 rounded-xl text-xs">
          {refreshResult}
        </div>
      )}

      <div className="flex gap-3 pt-1">
        <button
          onClick={handleRefresh}
          disabled={refreshing}
          className="flex-1 py-2.5 px-4 bg-indigo-600 hover:bg-indigo-500 text-white font-semibold rounded-xl text-xs transition-all flex items-center justify-center gap-2"
        >
          {refreshing ? 'Refreshing Token...' : 'Test Refresh Token (/api/refresh)'}
        </button>
      </div>
    </div>
  )
}
