"use client";

import { useState, useEffect } from "react";
import type { FetchAddressTransactionsResponse } from "@/lib/fetch-address-transactions";

// Your deployed contract details
const CONTRACT_ADDRESS = "ST2685JDP18T2355FS34JER4D8MG3Y74XKA7PDQHJ"; 
const CONTRACT_NAME = "transaction-analytics";

interface AnalyticsData {
  totalTransactions: number;
  totalVolume: number;
  averageFee: number;
  uniqueAddresses: number;
  dailyData: Array<{
    date: string;
    transactions: number;
    volume: number;
  }>;
  transactionTypes: Array<{
    type: string;
    count: number;
    percentage: number;
  }>;
}

export function useAnalytics(transactions: FetchAddressTransactionsResponse) {
  const [analyticsData, setAnalyticsData] = useState<AnalyticsData | null>(null);
  const [contractData, setContractData] = useState<any>(null);
  const [loading, setLoading] = useState(false);

  // Function to read from your contract
  async function getContractMetrics() {
    try {
      setLoading(true);
      const response = await fetch(
        `https://api.testnet.hiro.so/v2/contracts/call-read/${CONTRACT_ADDRESS}/${CONTRACT_NAME}/get-transaction-metrics`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            sender: CONTRACT_ADDRESS,
            arguments: ['"daily"'], // stringAsciiCV format
          }),
        }
      );
      
      if (response.ok) {
        const result = await response.json();
        setContractData(result);
      }
    } catch (error) {
      console.error("Error fetching contract data:", error);
    } finally {
      setLoading(false);
    }
  }

  // Calculate analytics from transaction data
  useEffect(() => {
    if (!transactions?.results) return;

    const txs = transactions.results;
    const totalTxs = txs.length;
    
    let totalVolume = 0;
    const uniqueAddresses = new Set<string>();
    const dailyData: { [key: string]: { count: number; volume: number } } = {};
    const typeCount: { [key: string]: number } = {};

    txs.forEach((tx) => {
      // Add sender address
      uniqueAddresses.add(tx.tx.sender_address);
      
      // Count transaction types
      typeCount[tx.tx.tx_type] = (typeCount[tx.tx.tx_type] || 0) + 1;
      
      // Calculate volume for token transfers
      if (tx.tx.tx_type === "token_transfer") {
        const amount = Number.parseFloat(tx.tx.token_transfer.amount) / 1_000_000;
        totalVolume += amount;
        uniqueAddresses.add(tx.tx.token_transfer.recipient_address);
      }

      // Group by day
      const date = new Date(tx.tx.block_time).toLocaleDateString();
      if (!dailyData[date]) {
        dailyData[date] = { count: 0, volume: 0 };
      }
      dailyData[date].count++;
      
      if (tx.tx.tx_type === "token_transfer") {
        dailyData[date].volume += Number.parseFloat(tx.tx.token_transfer.amount) / 1_000_000;
      }
    });

    // Calculate transaction type percentages
    const transactionTypes = Object.entries(typeCount).map(([type, count]) => ({
      type: type.replace('_', ' ').toUpperCase(),
      count,
      percentage: (count / totalTxs) * 100,
    }));

    const analytics: AnalyticsData = {
      totalTransactions: totalTxs,
      totalVolume,
      averageFee: 0, // Would need fee data from API
      uniqueAddresses: uniqueAddresses.size,
      dailyData: Object.entries(dailyData)
        .map(([date, data]) => ({
          date,
          transactions: data.count,
          volume: data.volume,
        }))
        .slice(-7), // Last 7 days
      transactionTypes,
    };

    setAnalyticsData(analytics);
  }, [transactions]);

  // Load contract data on mount
  useEffect(() => {
    getContractMetrics();
  }, []);

  return {
    analyticsData,
    contractData,
    loading,
    refresh: getContractMetrics,
  };
}