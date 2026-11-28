import { useState, useEffect } from "react";
import { Sidebar } from "./components/layout/Sidebar";
import { Dashboard } from "./components/dashboard/Dashboard";
import { LoginForm } from "./components/forms/LoginForm";
import { CustomerForm } from "./components/forms/CustomerForm";
import { CompanyForm } from "./components/forms/CompanyForm";
import { InvoiceForm } from "./components/forms/InvoiceForm";
import { ProductForm } from "./components/forms/ProductForm";
import {
  api,
  getStoredCustomer,
  saveAuthCustomer,
  clearAuthData,
} from "./services/api";
import type { AuthResponse, Customer } from "./types";

export function App() {
  const [activeTab, setActiveTab] = useState<
    "dashboard" | "invoices" | "customers" | "companies" | "products"
  >("dashboard");
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false);
  const [currentCustomer, setCurrentCustomer] = useState<Customer | null>(() =>
    getStoredCustomer(),
  );

  useEffect(() => {
    let isMounted = true;

    // Verify session with backend cookie
    api
      .getProfile()
      .then((res) => {
        if (isMounted && res.Result) {
          saveAuthCustomer(res.Result);
          setCurrentCustomer(res.Result);
        }
      })
      .catch(() => {
        if (isMounted) {
          clearAuthData();
          setCurrentCustomer(null);
        }
      });

    const handleAuthChange = () => {
      if (isMounted) {
        setCurrentCustomer(getStoredCustomer());
      }
    };
    window.addEventListener("auth-changed", handleAuthChange);
    return () => {
      isMounted = false;
      window.removeEventListener("auth-changed", handleAuthChange);
    };
  }, []);

  const handleLoginSuccess = (authData: AuthResponse) => {
    setCurrentCustomer(authData.Customer);
  };

  const handleLogout = async () => {
    try {
      await api.logout();
    } catch {
      // Ignore logout errors and clear state
    }
    setCurrentCustomer(null);
  };

  // If not logged in, display only the login / registration form
  if (!currentCustomer) {
    return <LoginForm onLoginSuccess={handleLoginSuccess} />;
  }

  // If logged in, display Sidebar + selected form (Invoice, Customer, or Company)
  return (
    <>

      <div className="h-screen w-screen overflow-hidden bg-slate-50 text-slate-800 flex">
        {/* shadcn Manual Sidebar */}
        <Sidebar
          activeTab={activeTab}
          setActiveTab={setActiveTab}
          currentCustomer={currentCustomer}
          onLogout={handleLogout}
          isOpen={isSidebarOpen}
          setIsOpen={setIsSidebarOpen}
          isCollapsed={isSidebarCollapsed}
          setIsCollapsed={setIsSidebarCollapsed}
        />

        {/* Main Content Area */}
        <div
          className={`flex-1 flex flex-col h-screen overflow-hidden transition-all duration-200 ${isSidebarCollapsed ? "lg:pl-16" : "lg:pl-64"
            }`}
        >
          {/* Top Header Bar */}
          <header className="shrink-0 bg-white border-b border-slate-200 px-4 py-2.5 flex items-center justify-between z-20">
            <div className="flex items-center gap-3">
              {/* Mobile Hamburger Button */}
              <button
                type="button"
                onClick={() => setIsSidebarOpen(true)}
                className="lg:hidden p-1.5 rounded-md text-slate-500 hover:text-slate-900 hover:bg-slate-100 focus:outline-none"
                aria-label="Open sidebar"
              >
                <svg
                  className="w-5 h-5"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M4 6h16M4 12h16M4 18h16"
                  />
                </svg>
              </button>

              {/* Desktop Sidebar Toggle Button */}
              <button
                type="button"
                onClick={() => setIsSidebarCollapsed(!isSidebarCollapsed)}
                className="hidden lg:flex p-1.5 rounded-md text-slate-500 hover:text-slate-900 hover:bg-slate-100 transition-colors"
                title={
                  isSidebarCollapsed ? "Expand sidebar" : "Collapse sidebar"
                }
              >
                <svg
                  className="w-4 h-4"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M4 6h16M4 12h16M4 18h7"
                  />
                </svg>
              </button>

              <div className="flex items-center gap-2">
                <span className="font-semibold text-slate-800 text-sm capitalize">
                  {activeTab}
                </span>
              </div>
            </div>

            <div className="flex items-center gap-2.5">
              <div className="hidden sm:block text-right">
                <p className="text-xs font-semibold text-slate-800">
                  {currentCustomer.FirstName} {currentCustomer.LastName || ""}
                </p>
                <p className="text-[11px] text-slate-500">
                  {currentCustomer.Email}
                </p>
              </div>
              <div className="w-7 h-7 rounded-full bg-indigo-100 text-indigo-700 flex items-center justify-center font-bold text-xs border border-indigo-200">
                {currentCustomer.FirstName?.charAt(0).toUpperCase() || "U"}
              </div>
            </div>
          </header>

          {/* Content Container - Locked within viewport */}
          <main className="flex-1 overflow-hidden p-4 sm:p-6 w-full flex flex-col min-h-0">
            {activeTab === "dashboard" && <Dashboard onNavigate={setActiveTab} />}
            {activeTab === "invoices" && <InvoiceForm />}
            {activeTab === "customers" && <CustomerForm />}
            {activeTab === "companies" && <CompanyForm />}
            {activeTab === "products" && <ProductForm />}
          </main>

          {/* Minimalist Footer */}
          <footer className="shrink-0 border-t border-slate-200 py-2.5 text-center text-xs text-slate-500 bg-white">
            Billing Application &copy; 2026. All rights reserved.
          </footer>
        </div>
      </div>
    </>
  );
}

export default App;
