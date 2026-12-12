import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { ArrowLeft, Plus, Trash2, Save, Settings } from "lucide-react";
import { getAccount, saveAccount, getRecipients, saveRecipients, AccountData, RecipientData } from "@/lib/store";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

const Admin = () => {
  const navigate = useNavigate();
  const [account, setAccount] = useState<AccountData>(getAccount());
  const [recipients, setRecipients] = useState<RecipientData[]>(getRecipients());

  const [newRecipient, setNewRecipient] = useState<Omit<RecipientData, "id">>({
    name: "", iban: "", country: "", swiftBic: "", bankName: "",
  });

  const handleSaveAccount = () => {
    saveAccount(account);
    alert("Account saved!");
  };

  const handleAddRecipient = () => {
    if (!newRecipient.name || !newRecipient.iban) return;
    const updated = [...recipients, { ...newRecipient, id: Date.now().toString() }];
    setRecipients(updated);
    saveRecipients(updated);
    setNewRecipient({ name: "", iban: "", country: "", swiftBic: "", bankName: "" });
  };

  const handleDeleteRecipient = (id: string) => {
    const updated = recipients.filter((r) => r.id !== id);
    setRecipients(updated);
    saveRecipients(updated);
  };

  return (
    <div className="min-h-screen bg-[hsl(210,20%,96%)]">
      {/* Top Bar */}
      <div className="bg-card border-b border-border px-6 py-3 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 bg-hsbc-red rounded flex items-center justify-center">
            <span className="text-[hsl(0,0%,100%)] font-bold text-xs">HSBC</span>
          </div>
          <span className="text-sm font-medium text-foreground font-semibold">Admin Panel</span>
        </div>
        <button
          onClick={() => navigate("/")}
          className="flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground transition-colors"
        >
          <ArrowLeft size={16} />
          Back to Dashboard
        </button>
      </div>

      {/* Header */}
      <div className="bg-hsbc-navy px-6 py-4 flex items-center gap-3">
        <Settings className="text-[hsl(0,0%,100%)]" size={20} />
        <h1 className="text-[hsl(0,0%,100%)] text-lg font-semibold">Admin Panel — Manage Data</h1>
      </div>

      <div className="max-w-5xl mx-auto p-6 space-y-6">
        {/* Account Settings */}
        <div className="bg-card rounded-lg shadow-sm border border-border overflow-hidden">
          <div className="p-5 border-b border-border">
            <h2 className="text-sm font-semibold text-foreground uppercase tracking-wide">Account Settings</h2>
          </div>
          <div className="p-5 space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <Label className="text-xs text-muted-foreground">Account Holder</Label>
                <Input
                  value={account.accountHolder}
                  onChange={(e) => setAccount({ ...account, accountHolder: e.target.value })}
                />
              </div>
              <div className="space-y-1.5">
                <Label className="text-xs text-muted-foreground">IBAN</Label>
                <Input
                  value={account.iban}
                  onChange={(e) => setAccount({ ...account, iban: e.target.value })}
                />
              </div>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <Label className="text-xs text-muted-foreground">Balance</Label>
                <Input
                  type="number"
                  step="0.01"
                  value={account.balance}
                  onChange={(e) => setAccount({ ...account, balance: parseFloat(e.target.value) || 0 })}
                />
              </div>
              <div className="space-y-1.5">
                <Label className="text-xs text-muted-foreground">Currency</Label>
                <Input
                  value={account.currency}
                  onChange={(e) => setAccount({ ...account, currency: e.target.value })}
                />
              </div>
            </div>
            <button
              onClick={handleSaveAccount}
              className="flex items-center gap-2 bg-hsbc-green text-[hsl(0,0%,100%)] px-5 py-2.5 rounded-lg font-medium text-sm hover:opacity-90 transition-opacity"
            >
              <Save size={16} />
              Save Account
            </button>
          </div>
        </div>

        {/* Recipients */}
        <div className="bg-card rounded-lg shadow-sm border border-border overflow-hidden">
          <div className="p-5 border-b border-border">
            <h2 className="text-sm font-semibold text-foreground uppercase tracking-wide">Recipients</h2>
          </div>

          {/* Existing recipients table */}
          {recipients.length > 0 && (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-border bg-[hsl(210,20%,96%)]">
                    <th className="text-left p-3 text-xs font-semibold text-muted-foreground uppercase">Name</th>
                    <th className="text-left p-3 text-xs font-semibold text-muted-foreground uppercase">IBAN</th>
                    <th className="text-left p-3 text-xs font-semibold text-muted-foreground uppercase">Country</th>
                    <th className="text-left p-3 text-xs font-semibold text-muted-foreground uppercase">SWIFT/BIC</th>
                    <th className="text-left p-3 text-xs font-semibold text-muted-foreground uppercase">Bank</th>
                    <th className="p-3 w-12"></th>
                  </tr>
                </thead>
                <tbody>
                  {recipients.map((r) => (
                    <tr key={r.id} className="border-b border-border">
                      <td className="p-3 font-medium text-foreground">{r.name}</td>
                      <td className="p-3 font-mono text-xs text-foreground">{r.iban}</td>
                      <td className="p-3 text-foreground">{r.country}</td>
                      <td className="p-3 font-mono text-xs text-foreground">{r.swiftBic}</td>
                      <td className="p-3 text-foreground">{r.bankName}</td>
                      <td className="p-3">
                        <button
                          onClick={() => handleDeleteRecipient(r.id)}
                          className="text-hsbc-red hover:opacity-70 transition-opacity"
                        >
                          <Trash2 size={16} />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {/* Add new recipient */}
          <div className="p-5 border-t border-border">
            <h3 className="text-sm font-semibold text-foreground mb-3">Add New Recipient</h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3 mb-3">
              <div className="space-y-1">
                <Label className="text-xs text-muted-foreground">Name *</Label>
                <Input
                  value={newRecipient.name}
                  onChange={(e) => setNewRecipient({ ...newRecipient, name: e.target.value })}
                  placeholder="Recipient name"
                />
              </div>
              <div className="space-y-1">
                <Label className="text-xs text-muted-foreground">IBAN *</Label>
                <Input
                  value={newRecipient.iban}
                  onChange={(e) => setNewRecipient({ ...newRecipient, iban: e.target.value })}
                  placeholder="IBAN"
                />
              </div>
              <div className="space-y-1">
                <Label className="text-xs text-muted-foreground">Country</Label>
                <Input
                  value={newRecipient.country}
                  onChange={(e) => setNewRecipient({ ...newRecipient, country: e.target.value })}
                  placeholder="Country"
                />
              </div>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3 mb-4">
              <div className="space-y-1">
                <Label className="text-xs text-muted-foreground">SWIFT/BIC</Label>
                <Input
                  value={newRecipient.swiftBic}
                  onChange={(e) => setNewRecipient({ ...newRecipient, swiftBic: e.target.value })}
                  placeholder="SWIFT/BIC"
                />
              </div>
              <div className="space-y-1">
                <Label className="text-xs text-muted-foreground">Bank Name</Label>
                <Input
                  value={newRecipient.bankName}
                  onChange={(e) => setNewRecipient({ ...newRecipient, bankName: e.target.value })}
                  placeholder="Bank name"
                />
              </div>
            </div>
            <button
              onClick={handleAddRecipient}
              className="flex items-center gap-2 bg-hsbc-navy text-[hsl(0,0%,100%)] px-5 py-2.5 rounded-lg font-medium text-sm hover:opacity-90 transition-opacity"
            >
              <Plus size={16} />
              Add Recipient
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Admin;
