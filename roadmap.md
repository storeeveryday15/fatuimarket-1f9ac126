# Roadmap

- [x] Remove Razorpay and stale screenshot-verification surfaces without altering Fatui Pay
- [x] Migrate wallet top-ups to Fatui Pay with atomic shared RRN consumption
- [x] Auto-publish secure reviews and add customer/store replies
- [x] Make the privacy-safe leaderboard reliable for guests and show review counts
- [x] Run payment, wallet, review, reply, leaderboard, privacy, and responsive tests
- [x] Repair and safely verify the production Fatui Pay UTR submission contract
- [x] Enable and validate the production Fatui Pay verified-payment webhook
- [x] Generalize supplier fulfillment for multiple providers without changing payments
  - [x] Add provider identity and provider-scoped webhook idempotency
  - [x] Route fulfilment and polling through provider adapters
  - [x] Generalize supplier catalog ownership display
  - [x] Complete mock regressions and service-sync diagnosis
- [x] FlashTopup services parser fixed (live envelope data.service); temporary diagnostic removed
- [ ] Run a catalog sync to import services — waiting on user go-ahead

## FlashTopup storefront migration
- [x] Replace legacy browsing with eligible supplier catalog and approved INR prices only
- [x] Add exact-package checkout and supplier metadata validation
- [x] Secure payment-gated, idempotent fulfillment and confirmed voucher delivery
- [x] Run automated security/policy tests and mobile/desktop catalog checks
- [ ] Signed-in checkout, payment and webhook lifecycle tests — blocked until first prices are approved; real payments need user approval
- [ ] Production launch and real transaction verification — waiting on separate user approval

## Supplier delivery and customer wallet
- [ ] Correct FlashTopup status polling and webhook matching; preserve provider/payment safety gates
- [ ] Add integer-paise ledger-backed wallet checkout and partial wallet + UPI payment
- [ ] Add admin-confirmed, idempotent wallet refunds with order-linked audit records
- [ ] Add status, ledger, refund, and checkout regression tests
- [ ] No real supplier orders, real refunds, new wallet deposits, or publishing
