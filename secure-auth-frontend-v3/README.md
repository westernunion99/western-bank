SecureAuth Frontend Demo (v3) - 3-Factor included
===============================================
Files:
- index.html (user login)
- register.html (signup + TOTP QR)
- dashboard.html (user dashboard + MFA flow)
- admin-login.html (admin login)
- admin-dashboard.html (approve/deny attempts, export logs)
- css/styles.css
- js/utils.js (storage, TOTP helpers)
- js/auth.js (signup/login)
- js/user.js (MFA flow: TOTP, Challenge Q, Biometric simulated)
- js/admin.js (admin actions)
- assets/logo.svg

Quick test steps:
1. Open register.html -> create user (or use Admin -> Seed Demo on admin-dashboard)
2. Scan the QR with Google Authenticator or Authy (or copy secret into app)
3. Go to index.html and login (creates an attempt pending admin approval)
4. Open admin-dashboard.html (admin/admin123) -> Approve the attempt
5. Back on dashboard: verify TOTP code from your authenticator, answer challenge question, then run biometric (simulated). All three must pass.
6. Export logs in admin dashboard to verify events.

Demo credentials:
- Admin: admin / admin123
- Demo user: test / 1234 (use Admin -> Seed Demo to add user if not present)

Notes:
- This is frontend-only. Data is stored in browser localStorage.
- Biometric is simulated if WebAuthn is unavailable.
