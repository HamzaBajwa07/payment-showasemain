import { useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Send, Info, Eye, Loader2 } from "lucide-react";
import { getAccount, getRecipients, saveAccount } from "@/lib/store";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import logo from "@/logo.svg";

const COUNTRIES = [
  "United Arab Emirates", "Saudi Arabia", "Qatar", "Bahrain", "Kuwait",
  "Oman", "Egypt", "India", "Pakistan", "Bangladesh",
  "Singapore", "Hong Kong", "China", "Japan", "South Korea",
  "Thailand", "Vietnam", "Indonesia", "Philippines", "Malaysia",
  "Australia", "New Zealand", "Mexico", "Brazil", "Argentina",
  "Germany", "United Kingdom", "France", "Netherlands", "Sweden",
  "Switzerland", "Austria", "Belgium", "Italy", "Spain",
  "Portugal", "Denmark", "Norway", "Finland", "Ireland",
  "Luxembourg", "Poland", "Czech Republic", "United States", "Canada",
  "Russia", "Turkey", "South Africa", "Nigeria", "Kenya",
];

const TRANSFER_TYPES = [
  "TT Transfer",
  "IBAN to IBAN Cash Transfer",
  "GPI Transfer",
  "MT103 Transfer",
  "Direct Wire Transfer",
  "SEPA Instant",
  "SEPA Standard",
];

const getCurrencySymbol = (currency: string) => {
  const symbols: { [key: string]: string } = {
    USD: "$",
    EUR: "€",
    GBP: "£",
    JPY: "¥",
    CHF: "CHF",
    CAD: "$",
    AUD: "$",
    NZD: "$",
    CNY: "¥",
    INR: "₹",
    MXN: "$",
    SGD: "$",
    HKD: "$",
  };
  return symbols[currency] || currency;
};

const Transfer = () => {
  const navigate = useNavigate();
  const account = getAccount();
  const recipients = getRecipients();

  const [recipientName, setRecipientName] = useState("");
  const [recipientIban, setRecipientIban] = useState("");
  const [country, setCountry] = useState("");
  const [swiftBic, setSwiftBic] = useState("");
  const [bankName, setBankName] = useState("");

  const [amount, setAmount] = useState("");
  const [currency, setCurrency] = useState(account.currency || "EUR");
  const [reference, setReference] = useState("");
  const [transferType, setTransferType] = useState("SEPA Standard");
  const [showBalance, setShowBalance] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const matchedRecipient = useMemo(() => {
    return recipients.find((r) => r.name.toLowerCase() === recipientName.toLowerCase());
  }, [recipients, recipientName]);

  // Auto-fill from recipients by IBAN only
  const handleRecipientNameChange = (name: string) => {
    setRecipientName(name);
  };

  // Auto-fill from recipients by IBAN
  const handleRecipientIbanChange = (iban: string) => {
    setRecipientIban(iban);

    const match = recipients.find((r) => r.iban.toLowerCase() === iban.toLowerCase());
    if (match) {
      setRecipientName(match.name);
      setCountry(match.country);
      setSwiftBic(match.swiftBic);
      setBankName(match.bankName || "");
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!recipientName || !recipientIban || !amount || isSubmitting) return;
    const transferAmount = parseFloat(amount);
    if (!Number.isFinite(transferAmount) || transferAmount <= 0) return;

    // Generate transaction ID: HSBC + 12 random numbers
    const randomNumbers = Math.floor(Math.random() * 999999999999).toString().padStart(12, '0');
    const generatedTransactionId = `HSBC${randomNumbers}`;

    const transferData = {
      recipientName,
      recipientIban,
      country,
      swiftBic,
      bankName: bankName || matchedRecipient?.bankName || "",
      amount: transferAmount,
      currency,
      reference,
      transferType,
      fromName: account.accountHolder,
      fromIban: account.iban,
      transactionId: generatedTransactionId,
      dateTime: new Date().toISOString(),
    };

    const updatedAccount = {
      ...account,
      balance: Math.max(0, account.balance - transferAmount),
    };

    setIsSubmitting(true);
    setTimeout(() => {
      saveAccount(updatedAccount);
      // Save to transactions array (all history)
      const existingTransactions = JSON.parse(localStorage.getItem("hsbc_transactions") || "[]");
      existingTransactions.push(transferData);
      localStorage.setItem("hsbc_transactions", JSON.stringify(existingTransactions));
      // Also keep last transfer for receipt page
      localStorage.setItem("hsbc_last_transfer", JSON.stringify(transferData));
      navigate("/receipt");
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
          <button
            onClick={() => navigate("/")}
            className="text-sm font-semibold text-foreground hover:text-hsbc-red transition-colors"
          >
            Logout
          </button>
        </div>
      </div>

      {/* Main Card */}
      <div className="max-w-6xl mx-auto px-6 py-10">
        <div className="grid grid-cols-12 gap-6 items-start">
          {/* Left: Form Card (big) */}
          <div className="col-span-12 lg:col-span-8">
            <div className="bg-white rounded-lg border border-[hsl(220,15%,85%)] shadow-[0_8px_22px_rgba(0,0,0,0.12)] overflow-hidden">
              {/* Black header inside card */}
              <div className="h-14 bg-black px-6 flex items-center gap-3">
                <Send className="text-white" size={18} />
                <h1 className="text-white font-semibold text-[16px]">New Payment Transfer</h1>
              </div>

              <form onSubmit={handleSubmit} className="p-6">
                {/* Recipient Information */}
                <div className="mb-6">
                  <h2 className="text-[36px] font-semibold text-[hsl(210,28%,30%)] mb-4 leading-none">
                    Recipient Information
                  </h2>

                  <div className="space-y-4">
                    <div className="space-y-1.5">
                      <Label className="text-[13px] font-semibold text-[hsl(220,20%,32%)]">Recipient Name *</Label>
                      <Input
                        value={recipientName}
                        onChange={(e) => handleRecipientNameChange(e.target.value)}
                        placeholder="Enter recipient's full name"
                        required
                        className="h-11 text-[14px] bg-[hsl(210,25%,98%)] border-[hsl(220,15%,85%)]"
                      />
                    </div>

                    <div className="space-y-1.5">
                      <Label className="text-[13px] font-semibold text-[hsl(220,20%,32%)]">IBAN *</Label>
                      <Input
                        value={recipientIban}
                        onChange={(e) => handleRecipientIbanChange(e.target.value)}
                        placeholder="DE89370400440532013000"
                        required
                        className="h-11 text-[14px] bg-[hsl(210,25%,98%)] border-[hsl(220,15%,85%)]"
                      />
                    </div>

                    <div className="space-y-1.5">
                      <Label className="text-[13px] font-semibold text-[hsl(220,20%,32%)]">Country *</Label>
                      <select
                        value={country}
                        onChange={(e) => setCountry(e.target.value)}
                        className="h-11 w-full rounded-md border border-[hsl(220,15%,85%)] bg-[hsl(210,25%,98%)]
                                   px-3 text-[14px] text-[hsl(220,25%,20%)]
                                   focus:outline-none focus:ring-2 focus:ring-[hsl(210,70%,70%)]"
                        required
                      >
                        <option value="">Select a country</option>
                        {COUNTRIES.map((c) => (
                          <option key={c} value={c}>
                            {c}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div className="space-y-1.5">
                      <Label className="text-[13px] font-semibold text-[hsl(220,20%,32%)]">BIC/SWIFT CODE *</Label>
                      <Input
                        value={swiftBic}
                        onChange={(e) => setSwiftBic(e.target.value)}
                        placeholder="DE89370400440532013000"
                        className="h-11 text-[14px] bg-[hsl(210,25%,98%)] border-[hsl(220,15%,85%)]"
                        required
                      />
                    </div>

                    <div className="space-y-1.5">
                      <Label className="text-[13px] font-semibold text-[hsl(220,20%,32%)]">Bank Name *</Label>
                      <Input
                        value={bankName}
                        onChange={(e) => setBankName(e.target.value)}
                        placeholder="Enter bank name"
                        className="h-11 text-[14px] bg-[hsl(210,25%,98%)] border-[hsl(220,15%,85%)]"
                        required
                      />
                    </div>
                  </div>
                </div>

                {/* Transfer Details */}
                <div className="pt-2 border-t border-[hsl(220,15%,90%)]">
                  <h2 className="text-[36px] font-semibold text-[hsl(210,28%,30%)] mt-6 mb-4 leading-none">
                    Transfer Details
                  </h2>

                  <div className="grid grid-cols-12 gap-4">
                    <div className="col-span-12 md:col-span-4 space-y-1.5">
                      <Label className="text-[13px] font-semibold text-[hsl(220,20%,32%)]">Amount *</Label>
                      <div className="relative">
                        <span className="absolute left-3 top-1/2 -translate-y-1/2 text-[hsl(140,55%,35%)] font-semibold">
                          {getCurrencySymbol(currency)}
                        </span>
                        <Input
                          type="number"
                          step="0.01"
                          min="0"
                          value={amount}
                          onChange={(e) => setAmount(e.target.value)}
                          placeholder="0.00"
                          required
                          className="h-11 pl-9 text-[14px] bg-[hsl(210,25%,98%)] border-[hsl(220,15%,85%)]"
                        />
                      </div>
                    </div>

                    <div className="col-span-12 md:col-span-3 space-y-1.5">
                      <Label className="text-[13px] font-semibold text-[hsl(220,20%,32%)]">Currency *</Label>
                      <select
                        value={currency}
                        onChange={(e) => setCurrency(e.target.value)}
                        className="h-11 w-full rounded-md border border-[hsl(220,15%,85%)] bg-[hsl(210,25%,98%)]
                                   px-3 text-[14px] text-[hsl(220,25%,20%)]
                                   focus:outline-none focus:ring-2 focus:ring-[hsl(210,70%,70%)]"
                        required
                      >
                        {["USD", "EUR", "GBP", "JPY", "CHF", "CAD", "AUD", "NZD", "CNY", "INR", "MXN", "SGD", "HKD"].map((c) => (
                          <option key={c} value={c}>
                            {c}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div className="col-span-12 space-y-1.5">
                      <Label className="text-[13px] font-semibold text-[hsl(220,20%,32%)]">Payment Reference</Label>
                      <Input
                        value={reference}
                        onChange={(e) => setReference(e.target.value)}
                        placeholder="Invoince number, description, etc."
                        className="h-11 text-[14px] bg-[hsl(210,25%,98%)] border-[hsl(220,15%,85%)]"
                      />
                    </div>

                    <div className="col-span-12 space-y-1.5">
                      <Label className="text-[13px] font-bold text-[hsl(220,20%,32%)]">Payment Mode *</Label>
                      <select
                        value={transferType}
                        onChange={(e) => setTransferType(e.target.value)}
                        className="h-11 w-full rounded-md border border-[hsl(220,15%,85%)] bg-[hsl(210,25%,98%)]
                                   px-3 text-[14px] text-[hsl(220,25%,20%)]
                                   focus:outline-none focus:ring-2 focus:ring-[hsl(210,70%,70%)]"
                        required
                      >
                        {TRANSFER_TYPES.map((t) => (
                          <option key={t} value={t}>
                            {t}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  {/* Button bottom-left like screenshot */}
                  <div className="mt-6">
                    <button
                      type="submit"
                      disabled={isSubmitting}
                      className="flex items-center justify-center gap-2 w-full h-11 rounded-md bg-[#E4002B] text-white
                                 font-semibold text-sm shadow-sm hover:opacity-95 active:opacity-90 transition
                                 disabled:opacity-80 disabled:cursor-not-allowed"
                    >
                      {isSubmitting ? <Loader2 size={16} className="animate-spin" /> : <Send size={16} />}
                      {isSubmitting ? "Processing..." : "Send Payment"}
                    </button>
                  </div>
                </div>
              </form>
            </div>
          </div>

          {/* Right: From Account Card */}
          <div className="col-span-12 lg:col-span-4 lg:self-stretch">
            <div className="h-full bg-white rounded-xl border border-[hsl(220,15%,85%)] shadow-[0_8px_22px_rgba(0,0,0,0.10)] overflow-hidden">
              <div className="p-5 flex items-center gap-3">
                <div className="w-8 h-8 rounded-md bg-[hsl(210,45%,92%)] flex items-center justify-center">
                  <svg
                    viewBox="0 0 24 24"
                    className="w-4 h-4 text-[hsl(210,60%,62%)]"
                    fill="currentColor"
                    aria-hidden="true"
                  >
                    <rect x="4" y="4" width="4" height="4" rx="0.5" />
                    <rect x="10" y="4" width="4" height="4" rx="0.5" />
                    <rect x="16" y="4" width="4" height="4" rx="0.5" />
                    <rect x="4" y="10" width="4" height="4" rx="0.5" />
                    <rect x="10" y="10" width="4" height="4" rx="0.5" />
                    <rect x="16" y="10" width="4" height="4" rx="0.5" />
                    <rect x="4" y="16" width="4" height="4" rx="0.5" />
                    <rect x="10" y="16" width="4" height="4" rx="0.5" />
                    <rect x="16" y="16" width="4" height="4" rx="0.5" />
                  </svg>
                </div>
                <h3 className="text-[20px] font-semibold text-[hsl(215,25%,32%)] leading-none">From Account</h3>
              </div>

              <div className="px-5 pb-5 space-y-4">
                <div>
                  <p className="text-[17px] font-semibold text-[hsl(215,16%,48%)]">Account Holder</p>
                  <p className="text-[25px] font-semibold text-[hsl(220,30%,18%)] leading-tight">{account.accountHolder}</p>
                </div>

                <div>
                  <p className="text-[17px] font-semibold text-[hsl(215,16%,48%)]">IBAN</p>
                  <p className="text-[12px] font-semibold tracking-[0.18em] text-[hsl(210,14%,67%)] uppercase">
                    {account.iban.replace(/\s+/g, "")}
                  </p>
                </div>

                <div>
                  <div className="mb-2 flex items-center justify-between">
                    <p className="text-[17px] font-semibold text-[hsl(220,28%,30%)]">Available Balance</p>
                    <button
                      type="button"
                      onClick={() => setShowBalance((s) => !s)}
                      className="w-8 h-8 rounded-full bg-[hsl(220,16%,94%)] flex items-center justify-center
                                 hover:bg-[hsl(220,16%,90%)] transition"
                      aria-label="Toggle balance visibility"
                    >
                      <Eye size={14} className="text-[hsl(220,8%,45%)]" />
                    </button>
                  </div>
                  <div className="flex items-center">
                    <div className="flex items-center gap-3">
                      <span className="text-[27px] font-bold text-[hsl(140,55%,46%)]">€</span>
                      <span className="text-[30px] font-bold text-[hsl(140,55%,46%)] tracking-[0.35em] leading-none">
                        {showBalance
                          ? account.balance.toLocaleString("en-US", { minimumFractionDigits: 2 })
                          : "••••••"}
                      </span>
                      <span className="text-[14px] font-semibold text-[hsl(215,16%,52%)]">EUR</span>
                    </div>
                  </div>
                </div>

                {/* Transfer info blue box */}
                <div className="mt-2 rounded-lg bg-[hsl(210,70%,92%)] border border-[hsl(210,60%,86%)] p-4">
                  <div className="flex items-start gap-2">
                    <Info size={15} className="text-[hsl(210,40%,53%)] mt-0.5 shrink-0" />
                    <div>
                      <p className="text-[13px] font-semibold text-[hsl(214,40%,45%)] mb-1">
                        Transfer Information
                      </p>
                      <p className="text-[12px] text-[hsl(213,28%,45%)] leading-6">
                        SEPA transfers within Europe are typically processed within 1 business day.
                      </p>
                    </div>
                  </div>
                </div>
              </div>

              <div className="h-10" />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Transfer;

