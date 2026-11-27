import React, { useState } from 'react'
import { api } from '../../services/api'
import type { AuthResponse, Customer } from '../../types'

export interface LoginFormProps {
  onLoginSuccess: (authData: AuthResponse) => void
}

export function LoginForm({ onLoginSuccess }: LoginFormProps) {
  const [isRegistering, setIsRegistering] = useState(false)
  const [identifier, setIdentifier] = useState('')
  const [password, setPassword] = useState('')

  // Registration state
  const [regData, setRegData] = useState<Customer>({
    FirstName: '',
    LastName: '',
    Email: '',
    Phone: '',
    Password: '',
  })

  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [successMsg, setSuccessMsg] = useState<string | null>(null)

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault()
    setError(null)
    setSuccessMsg(null)
    setLoading(true)

    try {
      const response = await api.login({
        Email: identifier.includes('@') ? identifier : undefined,
        FirstName: !identifier.includes('@') ? identifier : undefined,
        Password: password,
      })

      if (response.Result) {
        onLoginSuccess(response.Result)
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Invalid credentials')
    } finally {
      setLoading(false)
    }
  }

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault()
    setError(null)
    setSuccessMsg(null)
    setLoading(true)

    try {
      await api.createCustomer(regData)
      // Auto login after registration
      const loginRes = await api.login({
        Email: regData.Email,
        Password: regData.Password || '',
      })
      if (loginRes.Result) {
        onLoginSuccess(loginRes.Result)
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to register customer')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-slate-100 flex items-center justify-center p-4">
      <div className="w-full max-w-md bg-white border border-slate-200 rounded-xl p-8 shadow-sm">
        <div className="text-center mb-6">
          <div className="inline-flex w-12 h-12 bg-indigo-600 rounded-xl items-center justify-center text-white font-bold text-xl mb-3">
            B
          </div>
          <h1 className="text-2xl font-bold text-slate-900">
            {isRegistering ? 'Create Customer Account' : 'Customer Sign In'}
          </h1>
          <p className="text-sm text-slate-500 mt-1">
            {isRegistering
              ? 'Enter your details to register as a customer'
              : 'Enter your credentials to access the billing dashboard'}
          </p>
        </div>

        {error && (
          <div className="mb-4 p-3 bg-red-50 border border-red-200 text-red-700 rounded-lg text-sm">
            {error}
          </div>
        )}

        {successMsg && (
          <div className="mb-4 p-3 bg-emerald-50 border border-emerald-200 text-emerald-700 rounded-lg text-sm">
            {successMsg}
          </div>
        )}

        {!isRegistering ? (
          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 uppercase mb-1">
                Email or First Name
              </label>
              <input
                type="text"
                required
                value={identifier}
                onChange={(e) => setIdentifier(e.target.value)}
                placeholder="john@example.com or John"
                className="w-full px-3.5 py-2.5 bg-white border border-slate-300 rounded-lg text-slate-900 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 uppercase mb-1">
                Password
              </label>
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full px-3.5 py-2.5 bg-white border border-slate-300 rounded-lg text-slate-900 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-2.5 px-4 bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-white font-medium rounded-lg text-sm transition-colors"
            >
              {loading ? 'Signing in...' : 'Sign In'}
            </button>

            <div className="text-center pt-2">
              <button
                type="button"
                onClick={() => {
                  setIsRegistering(true)
                  setError(null)
                }}
                className="text-xs text-indigo-600 hover:text-indigo-800 font-medium"
              >
                Don't have an account? Register here
              </button>
            </div>
          </form>
        ) : (
          <form onSubmit={handleRegister} className="space-y-3">
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-slate-700 uppercase mb-1">
                  First Name *
                </label>
                <input
                  type="text"
                  required
                  value={regData.FirstName}
                  onChange={(e) => setRegData({ ...regData, FirstName: e.target.value })}
                  placeholder="John"
                  className="w-full px-3 py-2 bg-white border border-slate-300 rounded-lg text-slate-900 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 uppercase mb-1">
                  Last Name
                </label>
                <input
                  type="text"
                  value={regData.LastName || ''}
                  onChange={(e) => setRegData({ ...regData, LastName: e.target.value })}
                  placeholder="Doe"
                  className="w-full px-3 py-2 bg-white border border-slate-300 rounded-lg text-slate-900 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 uppercase mb-1">
                Email Address *
              </label>
              <input
                type="email"
                required
                value={regData.Email}
                onChange={(e) => setRegData({ ...regData, Email: e.target.value })}
                placeholder="john@example.com"
                className="w-full px-3 py-2 bg-white border border-slate-300 rounded-lg text-slate-900 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 uppercase mb-1">
                Phone *
              </label>
              <input
                type="tel"
                required
                value={regData.Phone}
                onChange={(e) => setRegData({ ...regData, Phone: e.target.value })}
                placeholder="9876543210"
                className="w-full px-3 py-2 bg-white border border-slate-300 rounded-lg text-slate-900 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 uppercase mb-1">
                Password *
              </label>
              <input
                type="password"
                required
                value={regData.Password || ''}
                onChange={(e) => setRegData({ ...regData, Password: e.target.value })}
                placeholder="••••••••"
                className="w-full px-3 py-2 bg-white border border-slate-300 rounded-lg text-slate-900 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-2.5 px-4 bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-white font-medium rounded-lg text-sm transition-colors mt-1"
            >
              {loading ? 'Creating Account...' : 'Register and Sign In'}
            </button>

            <div className="text-center pt-2">
              <button
                type="button"
                onClick={() => {
                  setIsRegistering(false)
                  setError(null)
                }}
                className="text-xs text-slate-600 hover:text-slate-800 font-medium"
              >
                Already registered? Sign in
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  )
}
