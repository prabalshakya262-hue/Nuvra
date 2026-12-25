# Nuvra v1.2.0 (Build 4)

**Target Launch Date:** January 1, 2027  
**Platforms:** Windows Desktop (x64) & Android Mobile

## What's New
- **Rebranded to Nuvra** across UI, deep links (`nuvra://login-callback`), installer, and documentation.
- **Real SQLCipher AES-256** local database encryption enabled on Windows and Android via official build hook, with safe automatic migration from legacy plaintext vaults (`.pre_sqlcipher.bak` safety snapshot).
- **Automatic Legacy Vault Copy** from `Documents/Finflow` to `Documents/Nuvra` on first launch (original folder kept untouched).
- **Smart Finance Tools:** Paste Alert parsing (100% local, raw text never stored), Bank Statement importer, Merchant Rules, Quick Templates, Subscription Radar, Budgets, Cash-Flow Forecast, Udhar/Social Ledger with `upi://pay` links, and Multi-Currency Converter.
- **DPDP Act 2023 Compliance:** Strict opt-in diagnostics (off by default), Email-OTP recovery escrow disclosure, breach notice (Sec. 8(6)), Right to Nominate (Sec. 14), 18+ age gate, 48h acknowledgement / 30d grievance SLA, New Delhi jurisdiction.
