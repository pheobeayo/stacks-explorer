"use client";

import { useAnalytics } from "@/hooks/use-analytics";
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  LineChart,
  Line,
} from "recharts";
import {
  TrendingUpIcon,
  UsersIcon,
  DollarSignIcon,
  ActivityIcon,
  RefreshCwIcon,
} from "lucide-react";
import type { FetchAddressTransactionsResponse } from "@/lib/fetch-address-transactions";

interface AnalyticsDashboardProps {
  address: string;
  transactions: FetchAddressTransactionsResponse;
}

const COLORS = ['#3B82F6', '#10B981', '#F59E0B', '#EF4444', '#8B5CF6'];

export function AnalyticsDashboard({ address, transactions }: AnalyticsDashboardProps) {
  const { analyticsData, contractData, loading, refresh } = useAnalytics(transactions);

  if (!analyticsData) {
    return (
      <div className="bg-gray-800 rounded-lg p-8 text-center">
        <div className="animate-pulse">Loading analytics...</div>
      </div>
    );
  }

  const statCards = [
    {
      title: "Total Transactions",
      value: analyticsData.totalTransactions.toString(),
      icon: ActivityIcon,
      color: "bg-blue-500",
    },
    {
      title: "Total Volume",
      value: `${analyticsData.totalVolume.toFixed(2)} STX`,
      icon: DollarSignIcon,
      color: "bg-green-500",
    },
    {
      title: "Unique Addresses",
      value: analyticsData.uniqueAddresses.toString(),
      icon: UsersIcon,
      color: "bg-purple-500",
    },
    {
      title: "Avg Fee",
      value: `${analyticsData.averageFee.toFixed(4)} STX`,
      icon: TrendingUpIcon,
      color: "bg-orange-500",
    },
  ];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold text-white">Transaction Analytics</h2>
        <button
          onClick={refresh}
          disabled={loading}
          className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50"
        >
          <RefreshCwIcon className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`} />
          Refresh
        </button>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {statCards.map((stat) => (
          <div key={stat.title} className="bg-gray-800 rounded-lg p-6 border border-gray-700">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-400 text-sm font-medium">{stat.title}</p>
                <p className="text-2xl font-bold text-white mt-1">{stat.value}</p>
              </div>
              <div className={`${stat.color} p-3 rounded-lg opacity-80`}>
                <stat.icon className="h-6 w-6 text-white" />
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Charts Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Daily Activity Chart */}
        <div className="bg-gray-800 rounded-lg p-6 border border-gray-700">
          <h3 className="text-lg font-semibold text-white mb-4">Daily Activity (Last 7 Days)</h3>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={analyticsData.dailyData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
              <XAxis 
                dataKey="date" 
                stroke="#9CA3AF" 
                angle={-45}
                textAnchor="end"
                height={60}
              />
              <YAxis stroke="#9CA3AF"  />
              <Tooltip 
                contentStyle={{ 
                  backgroundColor: '#1F2937', 
                  border: '1px solid #374151',
                  borderRadius: '0.5rem',
                  color: '#F9FAFB'
                }}
              />
              <Bar dataKey="transactions" fill="#3B82F6" radius={[2, 2, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Transaction Types Pie Chart */}
        <div className="bg-gray-800 rounded-lg p-6 border border-gray-700">
          <h3 className="text-lg font-semibold text-white mb-4">Transaction Types</h3>
          <ResponsiveContainer width="100%" height={300}>
            <PieChart>
              <Pie
                data={analyticsData.transactionTypes}
                cx="50%"
                cy="50%"
                labelLine={false}
                outerRadius={80}
                fill="#8884d8"
                dataKey="count"
              >
                {analyticsData.transactionTypes.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                ))}
              </Pie>
              <Tooltip 
                contentStyle={{ 
                  backgroundColor: '#1F2937', 
                  border: '1px solid #374151',
                  borderRadius: '0.5rem',
                  color: '#F9FAFB'
                }}
              />
            </PieChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Volume Trend Chart */}
      <div className="bg-gray-800 rounded-lg p-6 border border-gray-700">
        <h3 className="text-lg font-semibold text-white mb-4">Daily Volume Trend (STX)</h3>
        <ResponsiveContainer width="100%" height={300}>
          <LineChart data={analyticsData.dailyData}>
            <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
            <XAxis 
              dataKey="date" 
              stroke="#9CA3AF" 
              angle={-45}
              textAnchor="end"
              height={60}
            />
            <YAxis stroke="#9CA3AF"  />
            <Tooltip 
              contentStyle={{ 
                backgroundColor: '#1F2937', 
                border: '1px solid #374151',
                borderRadius: '0.5rem',
                color: '#F9FAFB'
              }}
            />
            <Line 
              type="monotone" 
              dataKey="volume" 
              stroke="#10B981" 
              strokeWidth={2}
              dot={{ fill: '#10B981', r: 4 }}
              activeDot={{ r: 6 }}
            />
          </LineChart>
        </ResponsiveContainer>
      </div>

      {/* Contract Data Section */}
      {contractData && (
        <div className="bg-gray-800 rounded-lg p-6 border border-gray-700">
          <h3 className="text-lg font-semibold text-white mb-4">On-Chain Contract Data</h3>
          <div className="bg-gray-700 rounded-lg p-4">
            <p className="text-sm text-gray-300 mb-2">Smart Contract Analytics:</p>
            <pre className="text-xs text-green-400 overflow-auto">
              {JSON.stringify(contractData, null, 2)}
            </pre>
          </div>
        </div>
      )}
    </div>
  );
}
