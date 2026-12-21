import { useCallback, useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import toast from "react-hot-toast";
import { PlusIcon } from "lucide-react";
import api from "../api/axios";
import { PLATFORMS } from "../assets/assets";
import AccountList from "../components/Home/AccountList";
import PlatformPickerModal from "../components/PlatformPicker";
import type { Account } from "../types";
import { getErrorMessage } from "../utils/errors";

function Accounts() {
  const [accounts, setAccounts] = useState<Account[]>([]);
  const [connecting, setConnecting] = useState<string | null>(null);
  const [showPlatformPicker, setShowPlatformPicker] = useState(false);
  const [searchParams, setSearchParams] = useSearchParams();

  // Pull the latest accounts from Zernio into our database, then show them
  const syncAccounts = useCallback(async (successMsg?: string) => {
    try {
      const { data } = await api.get<Account[]>("/api/social-auth/sync");
      setAccounts(data);
      if (successMsg) toast.success(successMsg);
    } catch (error) {
      toast.error(getErrorMessage(error, "Could not sync accounts"));
    }
  }, []);

  useEffect(() => {
    const load = async () => {
      // Show what we already have straight away
      try {
        const { data } = await api.get<Account[]>("/api/accounts");
        setAccounts(data);
      } catch (error) {
        toast.error(getErrorMessage(error, "Could not load accounts"));
      }

      // Returning from the platform's OAuth page: sync and clean the URL
      const returned = searchParams.size > 0;
      if (searchParams.get("error")) {
        toast.error("The platform could not connect your account");
      }
      await syncAccounts(returned && !searchParams.get("error") ? "Account connected" : undefined);
      if (returned) setSearchParams({}, { replace: true });
    };
    load();
    // Run once on mount
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleConnect = async (platformId: string) => {
    setConnecting(platformId);
    try {
      const { data } = await api.post<{ url: string }>(`/api/social-auth/${platformId}/url`);
      window.location.href = data.url;
    } catch (error) {
      toast.error(getErrorMessage(error, "Could not start connection"));
      setConnecting(null);
    }
  };

  const handleDisconnect = async (accountId: string) => {
    try {
      await api.delete(`/api/accounts/${accountId}`);
      setAccounts((prev) => prev.filter((a) => a._id !== accountId));
      toast.success("Account disconnected");
    } catch (error) {
      toast.error(getErrorMessage(error, "Could not disconnect"));
    }
  };

  const connectedIds = accounts.filter((a) => a.status === "connected").map((a) => a.platform);

  return (
    <div className="space-y-8 max-w-4xl">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-sm">
        <div>
          <h2 className="text-xl text-slate-900">Connected Accounts</h2>
          <p className="text-slate-500 text-sm mt-0.5">
            {connectedIds.length} of {PLATFORMS.length} platforms connected
          </p>
        </div>
        <button
          className="flex items-center gap-2 bg-red-500 hover:bg-red-600 text-white px-5 py-2.5 rounded-full font-medium transition-all w-full sm:w-auto justify-center"
          onClick={() => setShowPlatformPicker(true)}
        >
          <PlusIcon className="size-4" />
          Connect Account
        </button>
      </div>

      {showPlatformPicker && (
        <PlatformPickerModal
          connectedIds={connectedIds}
          connecting={connecting}
          onClose={() => setShowPlatformPicker(false)}
          onConnect={handleConnect}
        />
      )}

      <AccountList accounts={accounts} onDisconnect={handleDisconnect} />
    </div>
  );
}

export default Accounts;
