;; Transaction Analytics Contract
;; Stores and analyzes transaction patterns on Stacks

;; Define constants
(define-constant CONTRACT-OWNER tx-sender)
(define-constant ERR-UNAUTHORIZED (err u401))
(define-constant ERR-INVALID-INPUT (err u400))
(define-constant ERR-NOT-FOUND (err u404))

;; Data structures
(define-map transaction-metrics
  { period: (string-ascii 20) } ;; "daily", "weekly", "monthly"
  {
    total-transactions: uint,
    total-volume: uint,
    average-fee: uint,
    unique-addresses: uint,
    last-updated: uint
  }
)

(define-map address-analytics
  { address: principal }
  {
    transaction-count: uint,
    total-sent: uint,
    total-received: uint,
    first-transaction: uint,
    last-transaction: uint
  }
)

(define-map daily-stats
  { timestamp: uint } ;; Unix timestamp (day)
  {
    transactions: uint,
    volume: uint,
    fees: uint,
    active-addresses: uint
  }
)

;; Read-only functions
(define-read-only (get-transaction-metrics (period (string-ascii 20)))
  (map-get? transaction-metrics { period: period })
)

(define-read-only (get-address-analytics (address principal))
  (map-get? address-analytics { address: address })
)

(define-read-only (get-daily-stats (timestamp uint))
  (map-get? daily-stats { timestamp: timestamp })
)

(define-read-only (get-top-addresses-by-volume)
  ;; This would typically require iteration - simplified for demo
  (ok "Feature requires off-chain aggregation")
)

;; Public functions
(define-public (update-transaction-metrics 
  (period (string-ascii 20))
  (total-txs uint)
  (total-vol uint)
  (avg-fee uint)
  (unique-addrs uint))
  (begin
    (asserts! (is-eq tx-sender CONTRACT-OWNER) ERR-UNAUTHORIZED)
    (ok (map-set transaction-metrics
      { period: period }
      {
        total-transactions: total-txs,
        total-volume: total-vol,
        average-fee: avg-fee,
        unique-addresses: unique-addrs,
        last-updated: stacks-block-height
      }
    ))
  )
)

(define-public (update-address-analytics
  (address principal)
  (tx-count uint)
  (sent uint)
  (received uint)
  (first-tx uint)
  (last-tx uint))
  (begin
    (asserts! (is-eq tx-sender CONTRACT-OWNER) ERR-UNAUTHORIZED)
    (ok (map-set address-analytics
      { address: address }
      {
        transaction-count: tx-count,
        total-sent: sent,
        total-received: received,
        first-transaction: first-tx,
        last-transaction: last-tx
      }
    ))
  )
)

(define-public (record-daily-stats
  (timestamp uint)
  (transactions uint)
  (volume uint)
  (fees uint)
  (active-addresses uint))
  (begin
    (asserts! (is-eq tx-sender CONTRACT-OWNER) ERR-UNAUTHORIZED)
    (ok (map-set daily-stats
      { timestamp: timestamp }
      {
        transactions: transactions,
        volume: volume,
        fees: fees,
        active-addresses: active-addresses
      }
    ))
  )
)

;; Initialize contract with default data
(map-set transaction-metrics
  { period: "daily" }
  {
    total-transactions: u0,
    total-volume: u0,
    average-fee: u0,
    unique-addresses: u0,
    last-updated: stacks-block-height
  }
)