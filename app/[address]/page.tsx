import { TransactionsList } from "@/components/txns-list";
import { AnalyticsDashboard } from "@/components/analytics-dashboard";
import { fetchAddressTransactions } from "@/lib/fetch-address-transactions";
import { ExternalLinkIcon } from "lucide-react";
import Link from "next/link";

export default async function Activity({
  params,
}: {
  params: Promise<{ address: string }>;
}) {
  const { address } = await params;
  const initialTransactions = await fetchAddressTransactions({ address });

  return (
    <main className="flex flex-col p-8 gap-8 min-h-screen bg-gray-900">
      <div className="flex items-center gap-4">
        <h1 className="text-3xl font-bold text-white">{address}</h1>
        <Link
          href={`https://explorer.hiro.so/address/${address}`}
          target="_blank"
          className="rounded-lg flex gap-1 bg-blue-500 px-4 py-2 text-sm font-medium text-white hover:bg-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 transition-colors"
        >
          <ExternalLinkIcon className="h-4 w-4" />
          View on Hiro
        </Link>
      </div>

      {/* Analytics Dashboard */}
      <AnalyticsDashboard address={address} transactions={initialTransactions} />

      {/* Transaction List Section */}
      <div className="mt-8">
        <div className="flex items-center gap-4 mb-4">
          <h2 className="text-2xl font-bold text-white">Recent Transactions</h2>
          <div className="h-px bg-gray-700 flex-1"></div>
        </div>
        <TransactionsList address={address} transactions={initialTransactions} />
      </div>
    </main>
  );
}