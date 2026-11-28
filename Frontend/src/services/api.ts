import type {
  ApiResponse,
  AuthResponse,
  Company,
  Customer,
  CreateInvoiceInput,
  DashboardData,
  Invoice,
  Product,
} from '../types'

const BASE_URL = import.meta.env.VITE_BACKEND_URL

// Helper to get stored customer data (no tokens stored in localStorage)
export function getStoredCustomer(): Customer | null {
  // Ensure any legacy token in localStorage is cleaned up
  localStorage.removeItem('token')
  localStorage.removeItem('refreshToken')

  const data = localStorage.getItem('customer')
  if (!data) return null
  try {
    return JSON.parse(data)
  } catch {
    localStorage.removeItem('customer')
    return null
  }
}

export function saveAuthCustomer(customer: Customer) {
  // Strictly avoid storing tokens in localStorage; tokens live only in HTTP cookies
  localStorage.removeItem('token')
  localStorage.removeItem('refreshToken')
  localStorage.setItem('customer', JSON.stringify(customer))
  window.dispatchEvent(new Event('auth-changed'))
}

export function clearAuthData() {
  localStorage.removeItem('token')
  localStorage.removeItem('refreshToken')
  localStorage.removeItem('customer')
  window.dispatchEvent(new Event('auth-changed'))
}

// Request helper working purely with HTTP cookies (credentials: 'include')
async function request<T>(
  endpoint: string,
  options: RequestInit = {},
  isRetry = false,
): Promise<ApiResponse<T>> {
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...(options.headers as Record<string, string>),
  }

  const response = await fetch(`${BASE_URL}${endpoint}`, {
    ...options,
    headers,
    credentials: 'include', // Automatically passes backend cookies
  })

  // Handle 401 Unauthorized with automatic cookie-based refresh token
  if (response.status === 401 && !isRetry && !endpoint.includes('/auth/login')) {
    try {
      const refreshRes = await fetch(`${BASE_URL}/auth/refresh`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include', // Sends refreshToken cookie automatically
      })

      if (refreshRes.ok) {
        const refreshData = await refreshRes.json()
        const customer = refreshData.Result?.Customer || getStoredCustomer()
        if (customer) {
          saveAuthCustomer(customer)
        }
        // Retry original request with newly set cookies
        return request<T>(endpoint, options, true)
      }
    } catch {
      // Refresh failed, proceed to cleanup
    }

    // If refresh failed, clear local session
    clearAuthData()
    throw new Error('Session expired. Please log in again.')
  }

  const data = await response.json()
  if (!response.ok) {
    throw new Error(data?.StatusResult?.Description || data?.message || 'Request failed')
  }

  return data
}

export const api = {
  // Auth endpoints (cookies managed by backend)
  async login(credentials: {
    Email?: string
    FirstName?: string
    Password: string
  }): Promise<ApiResponse<AuthResponse>> {
    const res = await request<AuthResponse>('/auth/login', {
      method: 'POST',
      body: JSON.stringify(credentials),
    })

    if (res.Result?.Customer) {
      saveAuthCustomer(res.Result.Customer)
    }
    return res
  },

  async logout(): Promise<ApiResponse<null>> {
    try {
      return await request<null>('/auth/logout', { method: 'POST' })
    } finally {
      clearAuthData()
    }
  },

  async refreshToken(): Promise<
    ApiResponse<{ Token: string; RefreshToken: string; Customer: Customer }>
  > {
    const res = await request<{ Token: string; RefreshToken: string; Customer: Customer }>(
      '/auth/refresh',
      {
        method: 'POST',
      },
    )
    if (res.Result?.Customer) {
      saveAuthCustomer(res.Result.Customer)
    }
    return res
  },

  async getProfile(): Promise<ApiResponse<Customer>> {
    return request<Customer>('/auth/profile')
  },

  // Dashboard endpoint
  async getDashboard(): Promise<ApiResponse<DashboardData>> {
    return request<DashboardData>('/dashboard')
  },

  // Customer endpoints
  async getCustomers(): Promise<ApiResponse<Customer[]>> {
    return request<Customer[]>('/customer')
  },

  async getCustomerById(id: number): Promise<ApiResponse<Customer>> {
    return request<Customer>(`/customer/${id}`)
  },

  async createCustomer(data: Customer): Promise<ApiResponse<Customer>> {
    return request<Customer>('/customer', {
      method: 'POST',
      body: JSON.stringify(data),
    })
  },

  async updateCustomer(id: number, data: Partial<Customer>): Promise<ApiResponse<Customer>> {
    return request<Customer>(`/customer/${id}`, {
      method: 'PUT',
      body: JSON.stringify(data),
    })
  },

  async deleteCustomer(id: number): Promise<ApiResponse<Customer>> {
    return request<Customer>(`/customer/${id}`, {
      method: 'DELETE',
    })
  },

  // Company endpoints
  async getCompanies(): Promise<ApiResponse<Company[]>> {
    return request<Company[]>('/company')
  },

  async getCompanyById(id: number): Promise<ApiResponse<Company>> {
    return request<Company>(`/company/${id}`)
  },

  async createCompany(data: Company): Promise<ApiResponse<Company>> {
    return request<Company>('/company', {
      method: 'POST',
      body: JSON.stringify(data),
    })
  },

  async updateCompany(id: number, data: Partial<Company>): Promise<ApiResponse<Company>> {
    return request<Company>(`/company/${id}`, {
      method: 'PUT',
      body: JSON.stringify(data),
    })
  },

  async deleteCompany(id: number): Promise<ApiResponse<Company>> {
    return request<Company>(`/company/${id}`, {
      method: 'DELETE',
    })
  },

  // Invoice endpoints
  async getInvoices(): Promise<ApiResponse<Invoice[]>> {
    return request<Invoice[]>('/invoice')
  },

  async getInvoiceByNumber(invoiceNumber: string): Promise<ApiResponse<Invoice>> {
    return request<Invoice>(`/invoice/${invoiceNumber}`)
  },

  async createInvoice(data: CreateInvoiceInput): Promise<ApiResponse<Invoice>> {
    return request<Invoice>('/invoice', {
      method: 'POST',
      body: JSON.stringify(data),
    })
  },

  async updateInvoice(
    invoiceNumber: string,
    data: Partial<CreateInvoiceInput>,
  ): Promise<ApiResponse<Invoice>> {
    return request<Invoice>(`/invoice/${invoiceNumber}`, {
      method: 'PUT',
      body: JSON.stringify(data),
    })
  },

  async deleteInvoice(invoiceNumber: string): Promise<ApiResponse<Invoice>> {
    return request<Invoice>(`/invoice/${invoiceNumber}`, {
      method: 'DELETE',
    })
  },

  // Product endpoints
  async getProducts(): Promise<ApiResponse<Product[]>> {
    return request<Product[]>('/product')
  },

  async getProductById(id: number): Promise<ApiResponse<Product[]>> {
    return request<Product[]>(`/product/${id}`)
  },

  async createProduct(data: Omit<Product, 'id'>): Promise<ApiResponse<{ id: number }>> {
    return request<{ id: number }>('/product', {
      method: 'POST',
      body: JSON.stringify(data),
    })
  },

  async updateProduct(id: number, data: Partial<Product>): Promise<ApiResponse<null>> {
    return request<null>(`/product/${id}`, {
      method: 'PUT',
      body: JSON.stringify(data),
    })
  },

  async deleteProduct(id: number): Promise<ApiResponse<null>> {
    return request<null>(`/product/${id}`, {
      method: 'DELETE',
    })
  },
}
