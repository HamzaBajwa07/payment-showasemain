import { useState, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import { Eye, EyeOff, Grid3X3, Send, Download, Loader2, ChevronRight } from "lucide-react";
import { getAccount } from "@/lib/store";
import logo from "@/logo.svg";

const Dashboard = () => {
  const navigate = useNavigate();
  const account = getAccount();
  const [showBalance, setShowBalance] = useState(true);
  const [isPaymentLoading, setIsPaymentLoading] = useState(false);

  // Get all transactions from localStorage
  const recentTransactions = useMemo(() => {
    try {
      const stored = localStorage.getItem("hsbc_transactions");
      const transactions = stored ? JSON.parse(stored) : [];
      // Return in reverse order (newest first)
      return transactions.reverse();
    } catch {
      return [];
    }
  }, []);

  const handleMakePayment = () => {
    if (isPaymentLoading) return;
    setIsPaymentLoading(true);
    setTimeout(() => {
      navigate("/transfer");
    }, 2000);
  };

  return (
    <div className="min-h-screen bg-[hsl(210,15%,94%)]">
      {/* Top Bar with HSBC Branding */}
      <div className="bg-gradient-to-r from-[hsl(0,0%,98%)] to-[hsl(0,0%,96%)] border-b border-[hsl(0,0%,85%)] px-8 py-4 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <img src={logo} alt="HSBC logo" className="h-6 w-auto object-contain" />
        </div>
        <div className="flex items-center gap-6">
          <span className="text-sm text-muted-foreground">
            Welcome, <span className="font-semibold text-foreground">Fourosix Trading LLC</span>
          </span>
          <button className="text-sm font-semibold text-foreground hover:text-hsbc-red transition-colors">
            Logout
          </button>
        </div>
      </div>

      {/* Content */}
      <div className="max-w-6xl mx-auto p-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Account Overview */}
          <div className="lg:col-span-2 bg-white rounded-lg shadow-sm border border-[hsl(0,0%,90%)] overflow-hidden">
            {/* Dark Header */}
            <div className="bg-[hsl(0,0%,15%)] px-6 py-4 flex items-center gap-3">
              <Grid3X3 className="text-[hsl(0,0%,100%)]" size={24} />
              <h2 className="text-[hsl(0,0%,100%)] text-lg font-semibold">Account Overview</h2>
            </div>
            
            {/* Content */}
            <div className="p-8">
              <div className="flex items-start justify-between">
                {/* Left Side - Account Info */}
                <div className="flex-1">
                  <p className="text-xs text-muted-foreground uppercase tracking-wider font-medium mb-2">Account Holder</p>
                  <p className="text-2xl font-bold text-foreground mb-4">{account.accountHolder}</p>
                  <p className="text-sm font-mono text-muted-foreground">{account.iban}</p>
                </div>

                {/* Right Side - Available Balance */}
                <div className="text-right flex flex-col items-end">
                  <p className="text-xs text-muted-foreground uppercase tracking-wider font-medium mb-3">Available Balance</p>
                  <div className="flex items-center gap-2">

<span className="text-2xl font-bold text-[#16A34A]">€</span>                    
                    {showBalance ? (
                      <span className="text-2xl text-[#16A34A] font-bold">
                        {account.balance.toLocaleString("en-US", { minimumFractionDigits: 2 })}
                      </span>
                    ) : (
                      <div className="flex gap-1">
                        {[...Array(6)].map((_, i) => (
                          <span key={i} className="w-2 h-2 rounded-full bg-hsbc-green"></span>
                        ))}
                      </div>
                    )}
                    <span className="text-lg font-semibold text-foreground">{account.currency}</span>
                    <button
                      onClick={() => setShowBalance(!showBalance)}
                      className="text-muted-foreground hover:text-foreground transition-colors p-1 ml-2"
                    >
                      {showBalance ? <Eye size={20} /> : <EyeOff size={20} />}
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Quick Actions */}
          <div className="bg-white rounded-lg shadow-sm border border-[hsl(0,0%,90%)] overflow-hidden">
            <div className="bg-[hsl(0,0%,15%)] px-6 py-4 flex items-center gap-3">
              <h2 className="text-[hsl(0,0%,100%)] text-lg font-semibold">Quick Actions</h2>
            </div>
            
            <div className="p-6 space-y-4">
              <button
                onClick={handleMakePayment}
                disabled={isPaymentLoading}
                className="w-full flex items-center justify-center gap-2 bg-hsbc-red text-[hsl(0,0%,100%)] px-4 py-3 rounded-lg font-semibold text-sm hover:opacity-90 transition-opacity disabled:opacity-80 disabled:cursor-not-allowed"
              >
                {isPaymentLoading ? <Loader2 size={18} className="animate-spin" /> : <Send size={18} />}
                {isPaymentLoading ? "Please wait..." : "Make Payment Transfer"}
              </button>
              
              <button className="w-full flex items-center gap-3 text-foreground px-4 py-3 rounded-lg font-medium text-sm hover:bg-[hsl(0,0%,97%)] transition-colors border border-[hsl(0,0%,90%)]">
                <Eye size={18} />
                View Statements
              </button>
              
              <button className="w-full flex items-center gap-3 text-foreground px-4 py-3 rounded-lg font-medium text-sm hover:bg-[hsl(0,0%,97%)] transition-colors border border-[hsl(0,0%,90%)]">
                <Download size={18} />
                Download Reports
              </button>
            </div>
          </div>
        </div>

        {/* Recent Transactions */}
        <div className="mt-8 bg-white rounded-lg shadow-sm border border-[hsl(0,0%,90%)] overflow-hidden">
          <div className="px-6 py-4 flex items-center justify-between border-b border-[hsl(0,0%,90%)]">
            <h2 className="text-lg font-semibold text-foreground">Recent Transactions</h2>
            <button className="text-sm font-semibold text-hsbc-red hover:opacity-80 transition-opacity flex items-center gap-1">
              View All
              <ChevronRight size={16} />
            </button>
          </div>

          <div className="divide-y divide-[hsl(0,0%,90%)]">
            {recentTransactions.length > 0 ? (
              recentTransactions.map((transaction, idx) => (
                <div key={idx} className="px-6 py-4 flex items-center justify-between hover:bg-[hsl(0,0%,98%)] transition-colors">
                  <div>
                    <p className="font-semibold text-foreground">
                      Transfer to {transaction.recipientName}
                    </p>
                    <p className="text-sm text-muted-foreground">
                      {new Date(transaction.dateTime).toLocaleDateString("en-US", {
                        year: "numeric",
                        month: "2-digit",
                        day: "2-digit",
                      })}
                    </p>
                  </div>

                  <div className="flex items-center gap-4">
                    <div className="text-right">
                      <p className="font-semibold text-[#E63946]">
                        -{transaction.amount.toLocaleString("en-US", {
                          minimumFractionDigits: 2,
                          maximumFractionDigits: 2,
                        })}{" "}
                        {transaction.currency}
                      </p>
                      <span className="inline-block mt-1 px-2 py-1 rounded text-xs font-semibold bg-[#D1E7DD] text-[#155724]">
                        completed
                      </span>
                    </div>
                  </div>
                </div>
              ))
            ) : (
              <div className="px-6 py-8 text-center text-muted-foreground">
                <p className="text-sm">No transactions yet</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
