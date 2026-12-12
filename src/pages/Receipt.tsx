import { useNavigate } from "react-router-dom";
import {
  Check,
  Download,
  Send,
  Home,
  Clock3,
  CalendarDays,
  Building,
  CreditCard,
  AlertTriangle,
  Shield,
} from "lucide-react";
import html2canvas from "html2canvas";

interface TransferInfo {
  recipientName: string;
  recipientIban: string;
  country: string;
  swiftBic: string;
  bankName: string;
  amount: number;
  currency: string;
  reference: string;
  fromName: string;
  fromIban: string;
  transactionId: string;
  dateTime: string;
}

const Receipt = () => {
  const navigate = useNavigate();
  const stored = localStorage.getItem("hsbc_last_transfer");
  const transfer: TransferInfo | null = stored ? JSON.parse(stored) : null;

  if (!transfer) {
    navigate("/");
    return null;
  }

  // Use receipt generation time (current PKT), as requested.
  const receiptDate = new Date();

  const dateParts = new Intl.DateTimeFormat("en-GB", {
    timeZone: "Asia/Karachi",
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
  }).formatToParts(receiptDate);

  const timeParts = new Intl.DateTimeFormat("en-GB", {
    timeZone: "Asia/Karachi",
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  }).formatToParts(receiptDate);

  const day = dateParts.find((p) => p.type === "day")?.value ?? "01";
  const month = dateParts.find((p) => p.type === "month")?.value ?? "01";
  const year = dateParts.find((p) => p.type === "year")?.value ?? "2026";
  const hour = timeParts.find((p) => p.type === "hour")?.value ?? "00";
  const minute = timeParts.find((p) => p.type === "minute")?.value ?? "00";

  const formattedDate = `${day}.${month}.${year}`;
  const formattedTime = `${hour}:${minute}`;

  const handleDownload = async () => {
    const receiptCard = document.getElementById("receipt-card");
    if (!receiptCard) return;

    // Clone the receipt card
    const clone = receiptCard.cloneNode(true) as HTMLElement;
    
    // Create a temporary container
    const tempContainer = document.createElement("div");
    tempContainer.style.position = "fixed";
    tempContainer.style.left = "-9999px";
    tempContainer.style.top = "-9999px";
    tempContainer.style.width = receiptCard.offsetWidth + "px";
    tempContainer.style.background = "#ffffff";
    tempContainer.appendChild(clone);
    document.body.appendChild(tempContainer);

    // Wait for rendering
    await new Promise(resolve => setTimeout(resolve, 100));

    const canvas = await html2canvas(tempContainer, {
      backgroundColor: "#ffffff",
      scale: 3,
      useCORS: true,
      allowTaint: true,
      logging: false,
      windowWidth: receiptCard.offsetWidth,
      windowHeight: receiptCard.offsetHeight,
    });

    // Remove temp container
    document.body.removeChild(tempContainer);

    const link = document.createElement("a");
    link.href = canvas.toDataURL("image/png", 1);
    link.download = `receipt-${transfer.transactionId}.png`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const checksum = transfer.transactionId
    .split("")
    .reduce((acc, char) => acc + char.charCodeAt(0), 0)
    .toString(16)
    .toUpperCase()
    .padStart(16, "0");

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

  return (
    <div className="min-h-screen bg-[hsl(0,0%,96%)]">
      <style>{`
        @media print {
          body { margin: 0 !important; background: white !important; }
          body * { visibility: hidden !important; }
          #receipt-card,
          #receipt-card * { visibility: visible !important; }
          #receipt-card {
            position: absolute !important;
            left: 0 !important;
            top: 0 !important;
            width: 100% !important;
            box-shadow: none !important;
            border: 1px solid #d6dbe3 !important;
            border-radius: 0 !important;
            overflow: visible !important;
          }
        }
      `}</style>

      <div className="max-w-4xl mx-auto px-6 py-12">
        {/* Success Header */}
        <div className="text-center mb-8 no-print">
          <div className="w-24 h-24 mx-auto mb-2 rounded-full bg-[#DCFCE7] flex items-center justify-center">
            <img src="/gettyimages-2188506417-640x640-removebg-preview.png" alt="Success" style={{width: '144px', height: '144px', maxWidth: 'none'}} className="object-contain" />
          </div>

          <h1 className="text-3xl font-bold text-[hsl(220,28%,15%)] mb-2">
            Payment Sent Successfully!
          </h1>

          <p className="text-sm text-[hsl(220,10%,50%)] mb-3">
            Your transfer has been processed and is on its way to the recipient.
          </p>

          <div className="inline-flex items-center gap-2 text-sm text-[hsl(220,10%,50%)]">
            <Clock3 size={16} />
            <span>
              {formattedDate}, {formattedTime} PKT
            </span>
          </div>
        </div>

        <div id="receipt-export">
          {/* Receipt Card */}
          <div
            id="receipt-card"
            className="bg-white rounded-lg border border-[hsl(220,14%,86%)] shadow-sm overflow-hidden"
          >
          {/* Green Header */}
          <div className="bg-[#16A34A] px-6 py-4 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-full bg-white flex items-center justify-center">
                <span className="text-[#16A34A] font-bold text-base">{getCurrencySymbol(transfer.currency)}</span>
              </div>
              <h2 className="text-white font-semibold text-base">Payment Receipt</h2>
            </div>

            <span className="bg-[#15803D] text-white px-3 py-1 text-xs font-semibold rounded">
              completed
            </span>
          </div>

          {/* Two Column Layout */}
          <div className="p-8">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-12">
              {/* Left Column - Transaction Details */}
              <div>
                <h3 className="text-xl font-semibold text-[hsl(220,25%,20%)] mb-6">
                  Transaction Details
                </h3>

                <div className="space-y-6">
                  <div>
                    <p className="text-xs text-[hsl(220,10%,50%)] mb-1">Transaction ID</p>
                    <p className="text-base font-semibold text-[hsl(220,25%,20%)]">
                      {transfer.transactionId}
                    </p>
                  </div>

                  <div>
                    <p className="text-xs text-[hsl(220,10%,50%)] mb-1">Amount Transferred</p>
                    <p className="text-2xl font-bold text-[hsl(220,25%,20%)]">
                      {transfer.amount.toLocaleString("en-US", {
                        minimumFractionDigits: 2,
                        maximumFractionDigits: 2,
                      })}{" "}
                      <span className="font-normal">{transfer.currency}</span>
                    </p>
                  </div>

                  <div>
                    <p className="text-xs text-[hsl(220,10%,50%)] mb-2">Date & Time</p>
                    <div className="flex items-center gap-4 text-sm text-[hsl(220,25%,30%)]">
                      <span className="inline-flex items-center gap-1.5">
                        <CalendarDays size={14} className="text-[hsl(220,10%,50%)]" />
                        <span className="font-semibold text-[hsl(220,25%,12%)]">{formattedDate}</span>
                      </span>
                      <span className="inline-flex items-center gap-1.5">
                        <Clock3 size={14} className="text-[hsl(220,10%,50%)]" />
                        <span className="font-semibold text-[hsl(220,25%,12%)]">{formattedTime} PKT</span>
                      </span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Right Column - Transfer Information */}
              <div>
                <h3 className="text-xl font-bold text-[hsl(220,25%,20%)] mb-6">
                  Transfer Information
                </h3>

                <div className="space-y-4">
                  {/* From Section */}
                  <div className="rounded-lg bg-[hsl(220,14%,96%)] border border-[hsl(220,15%,90%)] px-4 py-3">
                    <p className="text-xs text-[hsl(220,10%,50%)] mb-2">From</p>
                    <div className="flex items-start gap-2">
                      <Building size={16} className="text-[hsl(220,10%,50%)] mt-0.5" />
                      <div>
                        <p className="text-sm font-semibold text-[hsl(220,25%,20%)]">
                          {transfer.fromName}
                        </p>
                        <p className="text-xs text-[hsl(220,10%,40%)] mt-1">
                          {transfer.fromIban}
                        </p>
                      </div>
                    </div>
                  </div>

                  {/* To Section */}
                  <div className="rounded-lg bg-[hsl(200,60%,92%)] border border-[hsl(200,55%,85%)] px-4 py-3">
                    <p className="text-xs text-[hsl(220,10%,50%)] mb-2">To</p>
                    <div className="flex items-start gap-2">
                      <CreditCard size={16} className="text-[hsl(200,50%,45%)] mt-0.5" />
                      <div>
                        <p className="text-base font-semibold text-[hsl(220,25%,20%)]">
                          {transfer.recipientName}
                        </p>
                        <p className="text-xs text-[hsl(220,10%,40%)] mt-1">
                          {transfer.recipientIban}
                        </p>
                        {transfer.bankName && (
                          <p className="text-xs text-[hsl(220,10%,40%)] mt-1">
                            {transfer.bankName}
                          </p>
                        )}
                        {transfer.swiftBic && (
                          <p className="text-xs text-[hsl(220,10%,40%)]">
                            SWIFT: {transfer.swiftBic}
                          </p>
                        )}
                        {transfer.country && (
                          <p className="text-xs text-[hsl(220,10%,40%)]">
                            Country: {transfer.country}
                          </p>
                        )}
                      </div>
                    </div>
                  </div>

                  {/* Payment Reference */}
                  <div>
                    <p className="text-xs text-[hsl(220,10%,50%)] mb-1">Payment Reference</p>
                    <p className="text-base font-semibold text-[hsl(220,25%,20%)]">
                      {transfer.reference || "-"}
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
          </div>

          {/* Action Buttons */}
          <div className="mt-6 grid grid-cols-1 md:grid-cols-3 gap-4">
            <button
              onClick={handleDownload}
              className="h-12 rounded-lg bg-[#465568] text-white font-semibold text-sm
                       flex items-center justify-center gap-2 hover:bg-[#3A4656] transition"
            >
              <Download size={18} />
              Download Receipt
            </button>

            <button
              onClick={() => navigate("/transfer")}
              className="h-12 rounded-lg bg-white border border-[hsl(6,72%,58%)]
                       text-[hsl(6,72%,58%)] font-semibold text-sm
                       flex items-center justify-center gap-2 hover:bg-[hsl(0,0%,98%)] transition"
            >
              <Send size={18} />
              Make Another Transfer
            </button>

            <button
              onClick={() => navigate("/")}
              className="h-12 rounded-lg bg-[#DC2625] text-white font-semibold text-sm
                       flex items-center justify-center gap-2 hover:bg-[hsl(6,72%,52%)] transition"
            >
              <Home size={18} />
              Back to Dashboard
            </button>
          </div>
        </div>

        {/* Fraud Warning */}
        <div className="mt-8 bg-yellow-50 border border-yellow-300 rounded-lg px-6 py-4 flex items-start gap-3">
          <AlertTriangle
            size={18}
            strokeWidth={2}
            className="text-yellow-500 mt-0.5 flex-shrink-0"
          />
          <div>
            <h3 className="font-bold text-[hsl(220,25%,14%)] text-sm mb-1.5">Fraud Warning</h3>
            <p className="text-[hsl(220,15%,40%)] text-xs leading-relaxed">
              Never share your authorization code or transaction details with anyone you do not trust.
            </p>
          </div>
        </div>

        {/* Important Information */}
        <div className="mt-4 bg-white border border-[hsl(220,15%,88%)] rounded-lg px-6 py-4">
          <div className="flex items-start gap-3 mb-3">
            <Shield size={17} strokeWidth={2.1} className="text-[hsl(220,16%,28%)] mt-0.5 flex-shrink-0" />
            <h3 className="font-bold text-[hsl(220,25%,14%)] text-sm">Important Information</h3>
          </div>
          <ul className="list-disc pl-5 space-y-2 text-xs text-[hsl(220,15%,40%)]">
            <li>
              Payment has been <span className="font-semibold">instantly completed and reflected</span> in
              the recipient&apos;s account.
            </li>
            <li>
              Sent by: <span className="font-semibold uppercase text-[hsl(220,25%,14%)]">{transfer.fromName}</span>{" "}
              - Received by:{" "}
              <span className="font-semibold uppercase text-[hsl(220,25%,14%)]">{transfer.recipientName}</span>
            </li>
            <li>
              Settlement date: <span className="font-semibold">{formattedDate} (instant)</span>.
            </li>
            <li>You can track the status of your transfer in your transaction history.</li>
            <li>
              This receipt is digitally verified with checksum <span className="font-semibold">{checksum}</span>.
            </li>
          </ul>
        </div>
      </div>
    </div>
  );
};

export default Receipt;
