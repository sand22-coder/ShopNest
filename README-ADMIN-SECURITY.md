# ShopNest Admin & Account Security Update

This source bundle includes the Admin/Super Admin and account-security improvements discussed.

## Roles

- `superadmin`: ShopNest owner. Can manage the store, orders, customers, team Admins and account settings.
- `admin`: product team member. Can create, update and delete products only.
- `user`: customer account.

The backend enforces the roles; hiding a frontend link is not the security boundary.

## One-time first Super Admin setup

1. Install dependencies as usual (`npm run install-all` from project root).
2. Copy `backend/.env.example` to `backend/.env`.
3. Set `MONGO_URI`, a strong `JWT_SECRET`, Gmail SMTP App Password values, `FRONTEND_URL=http://localhost:3000`, and a long random `SUPERADMIN_SETUP_KEY`.
4. Start backend and frontend.
5. Open `http://localhost:3000/admin-setup`.
6. Enter the setup key, your name, your email and a password (8+ characters).
   - If your email already has a ShopNest customer account, the one-time setup promotes that existing account and replaces its password, preserving its account record.
   - Setup is blocked after the first Super Admin is created.
7. After setup succeeds, remove `SUPERADMIN_SETUP_KEY` from your backend environment and restart/redeploy the backend. The setup endpoint will then be disabled.

Generate a random setup key on a machine with Node:
`node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"`

For production, set `FRONTEND_URL` to the exact deployed frontend origin (no trailing slash).

## Admin team

Sign in as Super Admin and open Admin Panel → Admin Management. Add up to 3 additional Admin accounts. Each Admin can manage Products (add/edit/delete and upload product images). Admins cannot access Orders, Customers, Admin Management, or Super Admin settings. Removing an Admin changes their role to `user`; it does not delete the customer account.

A team member can be created from an existing customer email too; the account is promoted and the supplied password is set. Share credentials privately and have the member change their password after first login.

## Account security

- All account types have Forgot Password on the Login page.
- Reset links expire after 30 minutes and are single-use; only a hash of the token is stored.
- Account Settings supports name change, password change and verified email change.
- Password/email changes increment the account token version, invalidating existing sessions.
- Email change verification is sent to the new address and expires after 30 minutes.\n- Password reset/setup endpoints have basic per-process IP throttling; multi-instance deployments should use a shared rate-limit store.

## Gmail email configuration

Use a Google App Password (not your normal Gmail password). Enable 2-Step Verification on the sender Gmail, create an App Password, then set:
- `GMAIL_USER`
- `GMAIL_PASS`

If email delivery fails, reset links and email verification will not arrive. Check the backend logs and Gmail settings.

## Notes

- Never commit or upload the real `backend/.env` file.
- Do not run `npm run seed` against your live database without reviewing it first: the existing `backend/seed.js` deletes all users and products before inserting demo data.
- The archive intentionally excludes `node_modules`, `.git`, and build output; run `npm install` in the root/backend/frontend as your existing setup requires.
- Existing MongoDB users keep their current roles. Create the first Super Admin through the one-time setup page; public registration always creates a `user`.
