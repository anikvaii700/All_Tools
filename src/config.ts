// ============================================================
//  MASTER SWITCH — LOGIN_ENABLED
// ============================================================
//  LOGIN_ENABLED = false  →  The whole site runs 100% FREE with
//  no account system: no welcome/login screen, no login popups,
//  no login buttons, no Daily Spin, no coin wallet prompts, and
//  all downloads are free (the download paywall is bypassed).
//
//  LOGIN_ENABLED = true   →  Everything comes back EXACTLY as it
//  was before: login, spin, wallet, coins and the download
//  paywall all work again. No other change is needed — just
//  flip this one word and redeploy.
//
//  The auth code itself (Firebase, AuthContext, user accounts
//  and balances) is never deleted — it only stays hidden while
//  this switch is off.
// ============================================================
export const LOGIN_ENABLED = false;
