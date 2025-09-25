import { describe, expect, it, beforeEach } from "vitest";
import { Cl } from "@stacks/transactions";
import { initSimnet } from "@hirosystems/clarinet-sdk";

const simnet = await initSimnet();

const accounts = simnet.getAccounts();
const address1 = accounts.get("wallet_1")!;
const address2 = accounts.get("wallet_2")!; 
const deployer = accounts.get("deployer")!;

describe("Transaction Analytics Contract", () => {
  it("should initialize with default daily metrics", () => {
    const result = simnet.callReadOnlyFn(
      "transaction-analytics",
      "get-transaction-metrics",
      [Cl.stringAscii("daily")],
      deployer
    );
    
    // Read-only functions return the value directly, not wrapped in ResponseOk
    expect(result.result).toEqual(
      Cl.some(
        Cl.tuple({
          "total-transactions": Cl.uint(0),
          "total-volume": Cl.uint(0),
          "average-fee": Cl.uint(0),
          "unique-addresses": Cl.uint(0),
          "last-updated": expect.any(Object) // Accept any block height
        })
      )
    );
  });

  it("should allow owner to update transaction metrics", () => {
    const result = simnet.callPublicFn(
      "transaction-analytics",
      "update-transaction-metrics",
      [
        Cl.stringAscii("weekly"),
        Cl.uint(100),
        Cl.uint(50000),
        Cl.uint(500),
        Cl.uint(75)
      ],
      deployer
    );
    
    expect(result.result).toBeOk(Cl.bool(true));
    
    // Verify the update
    const getResult = simnet.callReadOnlyFn(
      "transaction-analytics",
      "get-transaction-metrics",
      [Cl.stringAscii("weekly")],
      deployer
    );
    
    expect(getResult.result).toEqual(
      Cl.some(
        Cl.tuple({
          "total-transactions": Cl.uint(100),
          "total-volume": Cl.uint(50000),
          "average-fee": Cl.uint(500),
          "unique-addresses": Cl.uint(75),
          "last-updated": expect.any(Object) // Accept any block height
        })
      )
    );
  });

  it("should prevent non-owner from updating metrics", () => {
    const result = simnet.callPublicFn(
      "transaction-analytics",
      "update-transaction-metrics",
      [
        Cl.stringAscii("monthly"),
        Cl.uint(200),
        Cl.uint(100000),
        Cl.uint(600),
        Cl.uint(150)
      ],
      address1
    );
    
    expect(result.result).toBeErr(Cl.uint(401)); // ERR-UNAUTHORIZED
  });

  it("should update and retrieve address analytics", () => {
    const updateResult = simnet.callPublicFn(
      "transaction-analytics",
      "update-address-analytics",
      [
        Cl.principal(address1),
        Cl.uint(10),
        Cl.uint(1000),
        Cl.uint(500),
        Cl.uint(1000000),
        Cl.uint(1100000)
      ],
      deployer
    );
    
    expect(updateResult.result).toBeOk(Cl.bool(true));
    
    const getResult = simnet.callReadOnlyFn(
      "transaction-analytics",
      "get-address-analytics",
      [Cl.principal(address1)],
      deployer
    );
    
    expect(getResult.result).toEqual(
      Cl.some(
        Cl.tuple({
          "transaction-count": Cl.uint(10),
          "total-sent": Cl.uint(1000),
          "total-received": Cl.uint(500),
          "first-transaction": Cl.uint(1000000),
          "last-transaction": Cl.uint(1100000)
        })
      )
    );
  });

  it("should record and retrieve daily statistics", () => {
    const timestamp = 1640995200; // 2022-01-01 00:00:00 UTC
    
    const recordResult = simnet.callPublicFn(
      "transaction-analytics",
      "record-daily-stats",
      [
        Cl.uint(timestamp),
        Cl.uint(250),
        Cl.uint(125000),
        Cl.uint(2500),
        Cl.uint(180)
      ],
      deployer
    );
    
    expect(recordResult.result).toBeOk(Cl.bool(true));
    
    const getResult = simnet.callReadOnlyFn(
      "transaction-analytics",
      "get-daily-stats",
      [Cl.uint(timestamp)],
      deployer
    );
    
    expect(getResult.result).toEqual(
      Cl.some(
        Cl.tuple({
          "transactions": Cl.uint(250),
          "volume": Cl.uint(125000),
          "fees": Cl.uint(2500),
          "active-addresses": Cl.uint(180)
        })
      )
    );
  });

  it("should return none for non-existent data", () => {
    const result = simnet.callReadOnlyFn(
      "transaction-analytics",
      "get-transaction-metrics",
      [Cl.stringAscii("yearly")],
      deployer
    );
    
    expect(result.result).toEqual(Cl.none());
  });

  it("should handle multiple daily stats entries", () => {
    const timestamps = [1640995200, 1641081600, 1641168000]; // 3 consecutive days
    const expectedData = [
      { txs: 100, vol: 50000, fees: 1000, addrs: 80 },
      { txs: 150, vol: 75000, fees: 1500, addrs: 120 },
      { txs: 200, vol: 100000, fees: 2000, addrs: 160 }
    ];
    
    // Record data for multiple days
    timestamps.forEach((timestamp, index) => {
      const data = expectedData[index];
      const result = simnet.callPublicFn(
        "transaction-analytics",
        "record-daily-stats",
        [
          Cl.uint(timestamp),
          Cl.uint(data.txs),
          Cl.uint(data.vol),
          Cl.uint(data.fees),
          Cl.uint(data.addrs)
        ],
        deployer
      );
      expect(result.result).toBeOk(Cl.bool(true));
    });
    
    // Verify all entries
    timestamps.forEach((timestamp, index) => {
      const data = expectedData[index];
      const result = simnet.callReadOnlyFn(
        "transaction-analytics",
        "get-daily-stats",
        [Cl.uint(timestamp)],
        deployer
      );
      
      expect(result.result).toEqual(
        Cl.some(
          Cl.tuple({
            "transactions": Cl.uint(data.txs),
            "volume": Cl.uint(data.vol),
            "fees": Cl.uint(data.fees),
            "active-addresses": Cl.uint(data.addrs)
          })
        )
      );
    });
  });

  it("should get top addresses placeholder", () => {
    const result = simnet.callReadOnlyFn(
      "transaction-analytics",
      "get-top-addresses-by-volume",
      [],
      deployer
    );
    
    expect(result.result).toBeOk(
      Cl.stringAscii("Feature requires off-chain aggregation")
    );
  });

  it("should handle address analytics for non-existent address", () => {
    const result = simnet.callReadOnlyFn(
      "transaction-analytics",
      "get-address-analytics",
      [Cl.principal(address2)],
      deployer
    );
    
    expect(result.result).toEqual(Cl.none());
  });

  it("should handle daily stats for non-existent timestamp", () => {
    const result = simnet.callReadOnlyFn(
      "transaction-analytics",
      "get-daily-stats",
      [Cl.uint(999999999)],
      deployer
    );
    
    expect(result.result).toEqual(Cl.none());
  });
});