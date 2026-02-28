# NeoBank — Frontend PRD + AI Agent Prompt (v2)
### React (JavaScript, no TypeScript) + Tailwind CSS + shadcn/ui

---

## PART 1 — Product Requirements Document

---

### 1. Vision & Aesthetic Philosophy

**App Name:** NeoBank  
**Tagline:** *Banking, Reimagined.*

**Core Aesthetic:** Refined dark-first fintech. Not cyberpunk — think Stripe meets Linear meets N26. Deep dark backgrounds (`#09090b`), glass morphism elements, `Instrument Serif` for display headings, `Geist` for all UI text, `Geist Mono` for numbers and account codes. Purposeful motion via Framer Motion. Glowing interactive card borders (GlowingEffect component).

**The one unforgettable thing:** This banking app feels like a real consumer product. The landing page converts. The cards look like physical bank cards. Every interaction has feedback.

---

### 2. Design Principles (Strictly Followed)

**From the UX guidelines provided:**

- **User Intent First** — Every screen funnels the user toward one primary action. No decorative chaos.
- **Map the Flow Early** — Every form has a skip/cancel path. No dead ends.
- **Adopt a Design System** — shadcn/ui as the component base. Custom tokens on top. One icon library (Lucide React) only.
- **Grid + Auto Layout** — 12-column grid. Generous vertical rhythm. Cards breathe.
- **Sidebar = Spine** — Navigation, profile, search all live in the sidebar. Main content = data.
- **Thumb Zone on Mobile** — Primary CTAs at bottom on mobile. Nav accessible with one hand.
- **Progressive Disclosure** — Show only what's needed. "Load more" not infinite scroll.
- **Standardized Components** — Identical corner radii (`14px` default), identical button heights (`40px`), identical input styles everywhere.
- **One Icon Library** — Lucide React only. Always include labels (not just icons) on navigation.
- **HSL/OKLCH Colors** — All color tokens in HSL for harmonious hover states.
- **Hierarchy: Size + Weight + Color** — Numbers (PKR 245,800) always bigger and bolder than their labels ("Total Balance").
- **Soft Tinted Shadows** — `box-shadow: 0 8px 32px hsl(245 60% 20% / 0.25)` — never harsh black.
- **Direct Content Exposure** — Show account balances on the dashboard directly. No "click to reveal."
- **Right Container Rule:**
  - Popover → simple non-blocking context (account lookup result)
  - Modal/Dialog → complex blocking tasks (apply for card, create account, confirm transfer)
  - Toast → non-intrusive feedback (success/error after actions)
  - Sheet/Drawer → forms that need more space (deposit, quick transfer on mobile)
- **Optimistic UI** — UI updates instantly. Rollback on error.
- **Simple Charts** — Clean line/bar graphs. Clear axes and grid lines. No over-styled rounded bars.
- **Empty States** — Illustrated with a clear CTA. Never blank white screens.
- **Production Libraries** — shadcn/ui for components. GlowingEffect for feature cards. CardStack for landing page feature showcase.

---

### 3. Tech Stack

| Layer | Choice |
|-------|--------|
| Framework | React 18 (JavaScript — NO TypeScript) |
| Styling | Tailwind CSS v3 |
| Component Library | shadcn/ui |
| Routing | React Router v6 |
| Data Fetching | TanStack React Query v5 |
| HTTP | Axios |
| Animation | Framer Motion |
| Charts | Recharts |
| Icons | Lucide React (only) |
| Toasts | react-hot-toast |
| Unique IDs | uuid |
| Fonts | Instrument Serif + Geist + Geist Mono (Google Fonts) |

**Full install command:**
```bash
npm install @tanstack/react-query axios recharts lucide-react react-hot-toast uuid react-router-dom framer-motion motion
npx shadcn@latest init
npx shadcn@latest add button input card badge dialog sheet table tabs select separator avatar dropdown-menu
```

---

### 4. Global CSS Tokens (`src/index.css`)

```css
@import url('https://fonts.googleapis.com/css2?family=Instrument+Serif:ital@0;1&family=Geist:wght@300;400;500;600;700&family=Geist+Mono:wght@400;500;600&display=swap');

:root {
  /* Backgrounds */
  --bg-0:   hsl(240 6% 4%);     /* #09090b — deepest */
  --bg-100: hsl(240 5% 7%);     /* sidebar */
  --bg-200: hsl(240 4% 11%);    /* cards */
  --bg-300: hsl(240 4% 16%);    /* elevated cards, inputs */
  --bg-400: hsl(240 4% 24%);    /* borders, dividers */

  /* Text */
  --text-100: hsl(0 0% 98%);    /* primary */
  --text-200: hsl(240 5% 90%);  /* secondary */
  --text-300: hsl(240 4% 63%);  /* muted */
  --text-400: hsl(240 4% 44%);  /* very muted */

  /* Accent */
  --accent:       hsl(245 58% 61%);   /* #6366f1 indigo */
  --accent-hover: hsl(245 60% 55%);
  --accent-muted: hsl(245 58% 61% / 0.12);
  --accent-glow:  hsl(245 58% 61% / 0.25);

  /* Semantic */
  --success:       hsl(142 71% 45%);
  --success-muted: hsl(142 71% 45% / 0.12);
  --warning:       hsl(38 92% 50%);
  --warning-muted: hsl(38 92% 50% / 0.12);
  --danger:        hsl(0 84% 60%);
  --danger-muted:  hsl(0 84% 60% / 0.12);

  /* Radii */
  --radius:    14px;
  --radius-sm: 8px;
  --radius-lg: 20px;
  --radius-xl: 28px;

  /* Shadows (tinted, never black) */
  --shadow-sm: 0 2px 8px hsl(245 58% 10% / 0.4);
  --shadow-md: 0 8px 32px hsl(245 58% 10% / 0.5);
  --shadow-lg: 0 20px 60px hsl(245 58% 10% / 0.6);
  --shadow-glow: 0 0 40px hsl(245 58% 61% / 0.2);
}

body {
  font-family: 'Geist', system-ui, sans-serif;
  background: var(--bg-0);
  color: var(--text-100);
}

.font-display { font-family: 'Instrument Serif', Georgia, serif; }
.font-mono    { font-family: 'Geist Mono', monospace; }

@keyframes fadeSlideIn {
  from { opacity: 0; transform: translateY(20px); }
  to   { opacity: 1; transform: translateY(0); }
}
.animate-fade-slide-in-1 { animation: fadeSlideIn 0.6s ease forwards; }
.animate-fade-slide-in-2 { animation: fadeSlideIn 0.6s 0.1s ease both; }
.animate-fade-slide-in-3 { animation: fadeSlideIn 0.6s 0.2s ease both; }
.animate-fade-slide-in-4 { animation: fadeSlideIn 0.6s 0.3s ease both; }
```

---

### 5. Folder Structure

```
src/
├── api/
│   └── axios.js                    # Axios instance + interceptors
├── components/
│   ├── layout/
│   │   ├── Sidebar.jsx             # Dark nav sidebar
│   │   ├── TopBar.jsx              # Top bar with greeting + avatar
│   │   └── Shell.jsx               # Protected page wrapper
│   ├── ui/                         # shadcn/ui + custom atoms
│   │   ├── glowing-effect.jsx      # GlowingEffect (from provided code, JS version)
│   │   ├── card-stack.jsx          # CardStack (from provided code, JS version)
│   │   ├── BankCardVisual.jsx      # ★ Physical bank card renderer
│   │   ├── StatCard.jsx
│   │   ├── Badge.jsx
│   │   ├── EmptyState.jsx
│   │   └── Spinner.jsx
│   ├── cards/
│   │   ├── CardApplyModal.jsx      # Apply for card modal with live card preview
│   │   └── CardPortfolio.jsx       # Grid of BankCardVisual components
│   ├── dashboard/
│   │   ├── BalanceChart.jsx
│   │   ├── TxTypeChart.jsx
│   │   └── RecentTxTable.jsx
│   └── admin/
│       └── CardApprovalRow.jsx
├── context/
│   └── AuthContext.jsx
├── hooks/
│   ├── useAuth.js
│   └── useIdempotencyKey.js        # Generates + resets UUID
├── pages/
│   ├── Landing.jsx                 # ★ Landing page (public)
│   ├── auth/
│   │   ├── Login.jsx
│   │   └── Register.jsx
│   ├── Dashboard.jsx
│   ├── Accounts.jsx
│   ├── AccountDetail.jsx
│   ├── Transfer.jsx
│   ├── Deposit.jsx
│   ├── BillPay.jsx
│   ├── TopUp.jsx
│   ├── Transactions.jsx
│   ├── Cards.jsx                   # ★ Card portfolio + apply
│   ├── Profile.jsx
│   └── admin/
│       ├── AdminDashboard.jsx
│       ├── AdminUsers.jsx
│       ├── AdminUserDetail.jsx
│       ├── AdminTransactions.jsx
│       └── AdminCards.jsx          # ★ Card approvals with card preview
├── routes/
│   ├── ProtectedRoute.jsx
│   └── AdminRoute.jsx
└── utils/
    ├── formatCurrency.js           # "PKR 1,234.00"
    ├── formatDate.js
    └── decodeJWT.js                # base64 decode without library
```

---

### 6. Page Map

```
/              → Landing (public)
/login         → Login (public)
/register      → Register (public)
/dashboard     → Dashboard (protected)
/accounts      → Accounts (protected)
/accounts/:id  → Account Detail (protected)
/transfer      → Transfer Wizard (protected)
/deposit       → Deposit (protected)
/bill-pay      → Bill Pay (protected)
/topup         → Mobile Top-Up (protected)
/transactions  → Transaction History (protected)
/cards         → Cards Portfolio (protected) ★
/profile       → Profile (protected)
/admin             → Admin Dashboard (admin)
/admin/users       → User List (admin)
/admin/users/:id   → User Detail (admin)
/admin/transactions→ All Transactions (admin)
/admin/cards       → Card Approvals (admin) ★
```

---

### 7. LANDING PAGE (`/`) — Full Spec

The landing page uses the **ResponsiveHeroBanner** pattern and **GlowingEffect** feature grid. It must feel like a Stripe-tier marketing page.

#### Section 1 — Navbar
- Floating pill: `bg-white/5 backdrop-blur-md border border-white/10 rounded-full`
- Left: NeoBank logo (lightning bolt ⚡ + wordmark in Instrument Serif italic)
- Center: Links — Home | Features | Security | Cards | About
- Right: "Sign In" ghost link + "Open Account →" filled white button (dark text)
- Mobile: hamburger → full screen menu

#### Section 2 — Hero (100vh)
- Background: `#09090b` with two large blurred radial gradients (indigo top-right, purple bottom-left), very low opacity, slowly drifting via CSS keyframe animation
- Badge pill: `✦ Trusted by 10,000+ users`
- H1 in **Instrument Serif** (italic second line):
  ```
  Banking That Moves
  As Fast As You Do
  ```
  — 80px desktop, 48px mobile, white
- Subtitle: 18px, `text-300`, max-width 540px
- CTAs:
  - Primary: `"Open Free Account"` — indigo filled, rounded-full, arrow icon
  - Secondary: `"See How It Works"` — ghost with play circle icon
- Trust signals row below CTAs: `🔒 256-bit SSL` · `🏦 PKR Insured` · `⚡ Instant Transfers`

#### Section 3 — Floating Bank Card Showcase
- Centered heading in Instrument Serif: `"Cards That Work For You"`
- Use the **CardStack component** (adapted from provided code, JS version, no TypeScript)
- Show 3 cards in the fan/stack:
  - Card 1: NeoBank SAVINGS Debit Card (indigo → violet gradient)
  - Card 2: NeoBank CURRENT Debit Card (emerald → teal gradient)
  - Card 3: NeoBank CREDIT Card (slate-800 → slate-900, gold accents)
- Each card in the stack renders a **BankCardVisual** component (detailed in Section 10)
- `autoAdvance={true}` `intervalMs={2500}` `pauseOnHover={true}`

#### Section 4 — Features Grid (GlowingEffect)
- Heading: `"Everything a Bank Should Be"`
- Use the **GlowingEffect grid** layout (adapted from provided code, JS version)
- 5 feature tiles in bento grid layout:
  ```
  [  Instant Transfers  ] [  Bill Payments  ]
  [     Smart Cards (tall)    ] [ Top-Up   ]
  [         Transaction History (wide)      ]
  ```
- Each tile: dark card bg, glowing border on hover, icon + title + description
- Icons: ArrowRightLeft, FileText, CreditCard, Smartphone, BarChart3

#### Section 5 — How It Works (3 Steps)
- Dark section, centered
- Step 1: "Create Account" — Register in 60 seconds, get your account number instantly
- Step 2: "Add Funds" — Deposit PKR from anywhere. Funds available immediately.
- Step 3: "Spend & Send" — Transfer to anyone, pay bills, top up mobile balances
- Each step: large number (01/02/03) in Instrument Serif, icon, title, description
- Connected by a subtle horizontal line on desktop

#### Section 6 — Security Section
- Split layout: left = text, right = animated security badge
- Headline: `"Bank-Grade Security,\nBuilt From Day One"`
- Bullets: Immutable ledger · JWT blacklisting · bcrypt password hashing · Idempotency protection
- Right side: animated shield icon with pulsing ring glow effect

#### Section 7 — CTA Banner
- Full-width dark card with indigo gradient edge glow
- Heading: `"Start Banking Smarter Today"`
- Large "Open Your Account →" button
- Sub-text: "Free to join. No hidden fees."

#### Section 8 — Footer
- Logo + tagline left
- Links: Features · Security · About · Login
- Bottom bar: `© 2025 NeoBank. All rights reserved.` · Privacy · Terms

---

### 8. AUTH PAGES

#### Login (`/login`)
- Full screen split: Left = dark brand panel (logo + tagline + animated indigo glow blob), Right = form
- Form: Email + Password (show/hide toggle, eye icon)
- "Forgot password?" link (placeholder)
- Submit button: indigo, full width, spinner on loading
- Link to Register below form
- On success: save token to localStorage, redirect to `/dashboard`

#### Register (`/register`)
- Same split layout
- Fields: Full Name, Email, Password, Confirm Password
- Real-time validation (inline under each field, not alert boxes)
- On success: show a **success modal** displaying the auto-generated `accountNumber` in Geist Mono, large, with copy-to-clipboard button. Then redirect to `/dashboard`.

---

### 9. SHELL LAYOUT (Protected Pages)

**Sidebar** (`w-64`, `bg-[var(--bg-100)]`, fixed left, full height):
- Top: NeoBank logo
- Nav section:
  ```
  ⊞ Dashboard
  💳 Accounts
  ↔ Transfer
  📄 Bill Pay
  📱 Top-Up
  📊 Transactions
  🃏 Cards
  ```
- Divider
- Admin section (only if `isAdmin`):
  ```
  🛡 Admin Dashboard
  👥 Users
  📊 All Transactions
  ✅ Card Approvals
  ```
- Bottom: Avatar circle (user initials), Name, Email, Logout button
- Active state: left-side 3px indigo border + `bg-[var(--accent-muted)]` + white text
- Inactive: `text-[var(--text-300)]` + `hover:bg-[var(--bg-300)]`
- Collapsed state on mobile → icon-only with tooltips

**Top Bar**:
- Page title (h1, 20px, font-semibold)
- Right: Greeting `"Good morning, {name} 👋"` + bell icon + avatar

---

### 10. ★ BANK CARD VISUAL COMPONENT — `BankCardVisual.jsx`

This is the most important custom component. It renders a realistic-looking physical bank card. Used in:
- `/cards` page (user's card portfolio)
- `CardApplyModal` (live preview while selecting card type)
- `/admin/cards` (admin sees card before approving)

#### Card Design Spec

```
┌─────────────────────────────────────────┐
│  ⚡ NeoBank          [VISA/MASTERCARD]  │
│                                          │
│   [■■ CHIP]                              │
│                                          │
│   •••• ••••  ••••  4521                  │  ← Geist Mono
│                                          │
│   JOHN DOE              02/29            │
│   SAVINGS ACCOUNT      [DEBIT/CREDIT]    │
└─────────────────────────────────────────┘
```

#### Card Variants (gradient backgrounds):

| Variant | Gradient | Use Case |
|---------|----------|----------|
| `savings-debit` | `from-indigo-600 via-violet-600 to-purple-700` | SAVINGS + DEBIT |
| `current-debit` | `from-emerald-500 via-teal-600 to-cyan-700` | CURRENT + DEBIT |
| `credit` | `from-slate-800 via-slate-900 to-zinc-900` + gold shimmer | Any + CREDIT |
| `pending` | Greyscale desaturated version of above | PENDING status |
| `blocked` | Dark red overlay on top of base | BLOCKED status |

#### Card Component Props:
```js
// BankCardVisual.jsx props:
{
  cardType,        // "DEBIT" | "CREDIT"
  accountType,     // "SAVINGS" | "CURRENT"
  holderName,      // "JOHN DOE"
  cardNumber,      // "•••• •••• •••• 4521" or null if pending
  expiryDate,      // "02/29" or "PENDING" if not approved
  status,          // "PENDING" | "APPROVED" | "ACTIVE" | "REJECTED" | "BLOCKED"
  size,            // "sm" | "md" | "lg" (default "md")
  interactive,     // bool — 3D tilt on mouse hover (Framer Motion)
}
```

#### Card Details:
- Aspect ratio: 1.586 (standard credit card ratio 85.6mm × 53.98mm)
- `md` size: `width: 380px, height: 240px`
- `lg` size (landing page): `width: 520px, height: 328px`
- `sm` size (list items): `width: 260px, height: 164px`
- Corner radius: `rounded-2xl`
- **Chip**: small golden rectangle (`12px × 9px`, `bg-gradient-to-br from-yellow-300 to-yellow-500`, `rounded-[2px]`) positioned top-left after logo row
- **Card number**: Geist Mono, letter-spacing wider, masked if `status === "PENDING"`
- **Holder name**: uppercase, Geist 500 weight
- **Network logo**: right-aligned, top row — show "VISA" text in italic for CREDIT, "DEBIT" badge for DEBIT
- **Shine overlay**: subtle linear gradient `rgba(255,255,255,0.08)` at 135deg creates a light reflection
- **Status overlay**: if `PENDING` → semi-transparent grey overlay with centered "PENDING APPROVAL" text badge. If `BLOCKED` → red tinted overlay.
- **Interactive prop = true**: on mouse hover, 3D tilt using Framer Motion `useMotionValue` + `useTransform` for rotateX/rotateY (max ±10deg). This makes the card feel physical.
- **CREDIT cards only**: add a subtle horizontal gold shimmer stripe across the middle at 10% opacity

#### Card in `CardApplyModal`:
- When user selects DEBIT → show savings-debit or current-debit preview based on their selected account type
- When user selects CREDIT → show credit card preview
- Card animates in with `AnimatePresence` (scale + fade) when type changes
- Card is `interactive={false}` in the modal (static preview)
- Below the card: "Your card will be reviewed within 24 hours"

---

### 11. DASHBOARD (`/dashboard`)

**Data fetched:**
- `GET /api/accounts` → total balance (sum all), account count
- `GET /api/transactions/history/:firstAccountId` → recent 10 + type breakdown

**Layout:**

Row 1 — Greeting banner:
- `"Good afternoon, John 👋"` in Instrument Serif, 28px
- Subtitle: `"Here's what's happening with your money today."`

Row 2 — 4 Stat Cards (white text on dark cards, glowing indigo icon circles):
```
[ Total Balance PKR 245,800 ] [ Accounts: 2 Active ] [ This Month: 34 Txns ] [ Cards: 1 Pending ⚠ ]
```
- Numbers: 32px Geist 700
- Labels: 12px Geist 400, text-300
- Trend tag (green/red): "+2.4% ↑" or "-1.2% ↓" (calculated from last month if data available)
- Icon: Lucide icon in a `40px × 40px` circle with `bg-[var(--accent-muted)]`

Row 3 — Two charts:
- Left (60%): **Balance Overview** line chart — Recharts `AreaChart`, indigo stroke, subtle indigo/10 fill, clean grid, no over-styling
- Right (40%): **Spending Breakdown** donut chart — Recharts `PieChart`, 4 segments with legend below

Row 4 — Two columns:
- Left (65%): **Recent Transactions** table — last 10 across all accounts
  - Columns: Date | Description | Type badge | Amount | Status badge
  - Green `+PKR` for DEPOSIT/TRANSFER-IN, red `-PKR` for everything outgoing
  - Amounts in Geist Mono
- Right (35%): **Quick Actions** — 2×3 grid of dark rounded-xl buttons, icon + label, hover = indigo glow shadow
  - Send Money (ArrowRightLeft), Deposit (PlusCircle), Pay Bill (FileText), Top-Up (Smartphone), Apply Card (CreditCard), History (Clock)

---

### 12. ACCOUNTS (`/accounts`)

- Grid of account cards — NOT standard UI cards. These are styled like **physical bank cards** using a simplified `BankCardVisual` (size="md", interactive=true, no card number shown — just account number, type, and live balance)
- Balance displayed prominently on the card itself
- "New Account" button (top right) → Modal with SAVINGS/CURRENT radio toggle → `POST /api/accounts`
- Empty state: illustration (bank building icon, large) + "You have no accounts yet" + "Create Account" CTA
- Click card → `/accounts/:accountId`

---

### 13. ACCOUNT DETAIL (`/accounts/:accountId`)

- Hero row: account card visual (BankCardVisual size="lg") on left, account stats on right:
  - Account Number (Geist Mono, copyable)
  - Account Type badge
  - Status badge
  - Live Balance (large, green)
  - "Deposit Funds" button → Sheet/drawer opens from right
- Mini statement section: "Last 10 Transactions"
  - Clean table, same styling as dashboard recent transactions
  - Empty state if no transactions

---

### 14. TRANSFER (`/transfer`)

Multi-step wizard — progress bar at top (3 steps):

**Step 1 — Select Source Account**
- Dropdown of user's accounts showing: account type + masked number + balance
- "Next →" button

**Step 2 — Find Recipient**
- 10-digit account number input
- "Find Account" button → `GET /api/accounts/lookup/:accountNumber`
- Result shown as a green confirmation pill: `✓ Ahmed Khan · SAVINGS · ••••0023`
- If not found: red inline error "No account found with this number"
- "Next →" button

**Step 3 — Amount & Confirm**
- Amount input with PKR prefix
- Review card (dark box):
  ```
  FROM: Your Savings •••• 4521   PKR 12,500.00 available
  TO:   Ahmed Khan •••• 0023
  AMOUNT: PKR 1,000.00
  ```
- "Confirm Transfer" button → loading state → success toast → redirect to dashboard

---

### 15. BILL PAY (`/bill-pay`)

Single page form — dark card, full-width inputs:
- Account selector (dropdown)
- Biller Name (text input with common billers as suggested chips: LESCO, SSGC, PTCL, KE, Sui Gas)
- Reference Number (Geist Mono input)
- Amount
- "Pay Bill" primary button
- Idempotency key auto-generated on mount

---

### 16. MOBILE TOP-UP (`/topup`)

- Account selector
- Mobile number input (validates `/^03[0-9]{9}$/` — inline error if invalid)
- Network selector — 5 pill buttons with network colors:
  - Jazz (red), Telenor (blue), Ufone (green), Zong (dark blue), Warid (magenta)
  - Selected: filled background, white text
  - Unselected: outlined
- Amount field
- "Top Up Now" button

---

### 17. TRANSACTION HISTORY (`/transactions`)

- Filter row: Account dropdown · Type dropdown · Date range (two date inputs)
- Paginated table with columns:
  - Date/Time | Type (badge) | Description | From | To | Amount | Status
- Amount: Geist Mono, green for incoming, red for outgoing
- Pagination: "← Previous / Next →" — no infinite scroll
- "Export CSV" button top-right (client-side generation)
- Empty state: "No transactions found for the selected filters" + "Clear Filters" button

---

### 18. ★ CARDS PAGE (`/cards`)

**Layout:**
- Page title "My Cards" + "Apply for a Card →" button (top right)
- If no cards: full centered empty state — large CreditCard icon, "No cards yet. Apply for your first card.", "Apply Now" CTA button

**Card Grid:**
- Each card renders as `BankCardVisual` component (size="md", interactive=true)
- Below each card visual: status badge + account number + applied date
- Status badge styling:
  - PENDING: amber pill `⏳ Pending Approval`
  - APPROVED: blue pill `✓ Approved`
  - ACTIVE: green pill `● Active`
  - REJECTED: slate pill `✗ Rejected`
  - BLOCKED: red pill `⊘ Blocked`

**Apply for Card Modal (`CardApplyModal`):**
- Full dialog (shadcn Dialog)
- Step 1: Select account from dropdown
- Step 2: Card type selector — two large toggle tiles:
  ```
  ┌─────────────────┐  ┌─────────────────┐
  │  💳 DEBIT CARD  │  │  💰 CREDIT CARD │
  │  Spend what     │  │  Buy now, pay   │
  │  you have       │  │  later          │
  └─────────────────┘  └─────────────────┘
  ```
  - Selected tile: indigo border + indigo background tint
- Live card preview section: shows `BankCardVisual` updating in real-time as user selects type/account. Uses `AnimatePresence` — card flips/scales when switching between DEBIT and CREDIT.
- Card preview shows: user's name, account type, card type label, `PENDING` number placeholder (`•••• •••• •••• ••••`), `PENDING` expiry
- "Submit Application" button
- On success: toast "Card application submitted! You'll be notified once approved."

---

### 19. ADMIN DASHBOARD (`/admin`)

Stats grid (4 cards): Total Users · Total Accounts · Total Transactions · Pending Cards (highlighted amber if > 0)

Charts row:
- Bar chart: Transactions per day last 7 days (Recharts BarChart)
- Pie chart: Transaction type split

Quick links: "Review Pending Cards →" (shown prominently if pendingCards > 0)

---

### 20. ADMIN USERS (`/admin/users`)

- Search input + paginated table
- Columns: Avatar (initials) + Name | Email | Accounts | Total Balance | Joined | Actions (View →)
- Click row or "View →" → `/admin/users/:userId`

---

### 21. ADMIN USER DETAIL (`/admin/users/:userId`)

- User info header: avatar, name, email, role badge, joined date
- Accounts section: mini `BankCardVisual` (size="sm") for each account
- Last 20 transactions table

---

### 22. ★ ADMIN CARD APPROVALS (`/admin/cards`)

This page is critical — admin needs full context to approve/reject.

**Layout:**
- Page title "Card Applications" + count badge "3 Pending"
- Filter: All | Pending | Approved | Rejected

**Table rows:**
Each row expands on click to show a preview panel:
```
[User] [Email] [Account] [Card Type] [Applied] [Status] [Actions]
 ↓ Expanded:
┌────────────────────────────────────────────────────┐
│  [ BankCardVisual size="md" ]    User: John Doe    │
│  Card Type: DEBIT                Account: SAVINGS  │
│  Applied: 15 Feb 2025            Status: PENDING   │
│                                                    │
│  [ ✓ Approve Card ]  [ ✗ Reject ]                 │
└────────────────────────────────────────────────────┘
```

- The `BankCardVisual` in expanded row renders with `status="PENDING"` (greyed, masked number)
- After admin clicks "Approve Card" → `PATCH /api/admin/cards/:cardId/approve`
- Card in the preview instantly updates to `status="APPROVED"` (full color, still shows generated number if returned by API)
- Success toast: "Card approved! Card number: 4521 •••• •••• 9876 · Expires: 02/30"
- After "Reject" → card goes grey/rejected state, toast "Application rejected."

---

### 23. API Integration

**`src/api/axios.js`:**
```js
import axios from 'axios'

const api = axios.create({
  baseURL: 'http://localhost:3000/api',
  withCredentials: true,
})

api.interceptors.request.use(config => {
  const token = localStorage.getItem('neobank_token')
  if (token) config.headers.Authorization = `Bearer ${token}`
  return config
})

api.interceptors.response.use(
  res => res,
  err => {
    if (err.response?.status === 401) {
      localStorage.removeItem('neobank_token')
      localStorage.removeItem('neobank_user')
      window.location.href = '/login'
    }
    return Promise.reject(err)
  }
)

export default api
```

**`src/utils/decodeJWT.js`:**
```js
export function decodeJWT(token) {
  try {
    const payload = token.split('.')[1]
    return JSON.parse(atob(payload))
  } catch {
    return null
  }
}
```

**`src/hooks/useIdempotencyKey.js`:**
```js
import { useState, useCallback } from 'react'
import { v4 as uuidv4 } from 'uuid'

export function useIdempotencyKey() {
  const [key, setKey] = useState(() => uuidv4())
  const regenerate = useCallback(() => setKey(uuidv4()), [])
  return [key, regenerate]
}
```

---

### 24. State Management

- **AuthContext** (`src/context/AuthContext.jsx`): `user`, `token`, `isAdmin`, `login(token, user)`, `logout()`
- **React Query**: all server state. `queryClient.invalidateQueries` after mutations.
- **Local state**: form values, modal open/close, step wizards

---

### 25. UX Standards (applied globally)

- Every submit button: shows `<Spinner />` + "Processing..." while loading. Disabled during loading.
- Every destructive action (reject card, etc.): confirmation dialog before executing
- All amounts: `formatCurrency(amount)` → `"PKR 1,234.00"` using `toLocaleString('en-PK')`
- All dates: `"15 Feb 2025, 2:34 PM"` format
- Account numbers: always shown in Geist Mono
- Card numbers: always masked in Geist Mono (`•••• •••• •••• 4521`)
- Error from API: show as red toast with backend's `message` field
- 409 idempotency conflict: show as amber toast "This transaction was already submitted."
- All tables: hover row highlight (`hover:bg-[var(--bg-300)]`), sticky header

---

## PART 2 — Complete AI Agent Prompt

Paste this entire prompt into Cursor, Claude Code, or any AI coding agent:

---

```
You are building NeoBank — a complete banking simulation frontend. React (JavaScript only, NO TypeScript), Tailwind CSS, shadcn/ui. Backend is a REST API at http://localhost:3000/api (documented separately). Build everything as described below with pixel-perfect attention to detail.

══════════════════════════════════════
AESTHETIC DIRECTION
══════════════════════════════════════
Dark-first. Deep `#09090b` backgrounds. Typography: Instrument Serif (display) + Geist (UI) + Geist Mono (numbers/codes). Accent: indigo-600 `hsl(245 58% 61%)`. All shadows are soft and tinted indigo, never black. Corner radius 14px everywhere. Think Linear.app meets Stripe meets N26. The UI feels premium, purposeful, and real.

══════════════════════════════════════
INSTALL FIRST
══════════════════════════════════════
npm install @tanstack/react-query axios recharts lucide-react react-hot-toast uuid react-router-dom framer-motion motion
npx shadcn@latest init (choose dark theme, CSS variables)
npx shadcn@latest add button input card badge dialog sheet table tabs select separator avatar dropdown-menu

══════════════════════════════════════
GLOBAL CSS (src/index.css)
══════════════════════════════════════
Add CSS custom properties for all colors in HSL (see PRD Section 4). Import Instrument Serif + Geist + Geist Mono from Google Fonts. Define fadeSlideIn animation. Set body background to var(--bg-0) and font to Geist.

══════════════════════════════════════
CORE SETUP FILES
══════════════════════════════════════

1. src/api/axios.js
   - baseURL: http://localhost:3000/api
   - withCredentials: true
   - Request interceptor: attach token from localStorage key "neobank_token" as Bearer
   - Response interceptor: on 401, clear localStorage and redirect to /login

2. src/utils/decodeJWT.js
   - base64 decode middle segment of JWT, return parsed object (no library)

3. src/context/AuthContext.jsx
   - State: user, token, isAdmin
   - Actions: login(token, userData) → saves to localStorage + state, logout() → clears all + redirects /login
   - On mount: read from localStorage to rehydrate auth state

4. src/hooks/useIdempotencyKey.js
   - Returns [key, regenerate]. key is a UUID v4 generated on hook init. regenerate() creates new UUID. Use in all write forms.

5. src/routes/ProtectedRoute.jsx
   - If not authenticated → redirect /login
   
6. src/routes/AdminRoute.jsx
   - If not authenticated → /login. If not admin → /dashboard with toast "Access denied."

══════════════════════════════════════
★ BANK CARD VISUAL COMPONENT (CRITICAL)
══════════════════════════════════════

Create src/components/ui/BankCardVisual.jsx

This renders a realistic physical bank card. It is used on:
- /cards page (user's portfolio)
- CardApplyModal (live preview)
- /admin/cards (approval preview)

PROPS:
  cardType       - "DEBIT" | "CREDIT"
  accountType    - "SAVINGS" | "CURRENT"
  holderName     - string (e.g. "JOHN DOE")
  cardNumber     - string | null (if null, show "•••• •••• •••• ••••")
  expiryDate     - string | null (if null, show "MM/YY")
  status         - "PENDING" | "APPROVED" | "ACTIVE" | "REJECTED" | "BLOCKED"
  size           - "sm" | "md" | "lg"
  interactive    - boolean (3D tilt on hover when true)

SIZE MAP:
  sm: w-[260px] h-[164px]
  md: w-[380px] h-[240px]  
  lg: w-[520px] h-[328px]

GRADIENT BACKGROUNDS:
  SAVINGS + DEBIT:  "from-indigo-600 via-violet-600 to-purple-700"
  CURRENT + DEBIT:  "from-emerald-500 via-teal-600 to-cyan-700"
  Any + CREDIT:     "from-slate-800 via-slate-900 to-zinc-900" + subtle gold shimmer stripe at 10% opacity
  PENDING status:   Apply grayscale filter + reduce saturation
  BLOCKED status:   Add red/20 overlay on top

CARD LAYOUT (inside card):
  Row 1: "⚡ NeoBank" text left + "VISA"(italic) or "DEBIT" badge right
  Row 2: Chip (golden 12×9px rectangle, rounded-sm, bg-gradient yellow-300→yellow-500)
  Row 3: Card number in Geist Mono (wide letter-spacing, 16-18px)
  Row 4: Holder name (uppercase, Geist 500) left + expiry date right
  Row 5: Account type badge bottom-left + CREDIT/DEBIT label bottom-right

SHINE EFFECT:
  Pseudo/div overlay: linear-gradient(135deg, rgba(255,255,255,0.10) 0%, transparent 50%, rgba(255,255,255,0.04) 100%)
  This creates a light reflection feel.

STATUS OVERLAY:
  PENDING: dark/50 overlay + centered "PENDING APPROVAL" badge in amber
  BLOCKED: red/10 overlay + centered "BLOCKED" badge in red

INTERACTIVE MODE (interactive=true):
  Use Framer Motion useMotionValue for mouseX, mouseY
  On mouse move: calculate card-relative position, apply rotateX/rotateY (max ±8deg)
  On mouse leave: spring back to 0,0
  Add perspective-1000 to wrapper
  This makes the card feel physical and premium

══════════════════════════════════════
LANDING PAGE (src/pages/Landing.jsx)
══════════════════════════════════════

Build a full marketing page with 8 sections:

SECTION 1 — NAVBAR
  Floating pill navbar: bg-white/5 backdrop-blur border-white/10 rounded-full
  Logo: "⚡ NeoBank" (Instrument Serif italic)
  Links: Features | Security | Cards | About
  CTA: "Sign In" ghost + "Open Account →" white filled button
  Mobile: hamburger → fullscreen menu overlay

SECTION 2 — HERO (100vh)
  Background: #09090b with two CSS-animated radial gradient blobs (indigo top-right + purple bottom-left, opacity 15%, blur 120px, drift via keyframes)
  Badge: "✦ Trusted by 10,000+ users" — white/10 pill, backdrop-blur
  H1 (Instrument Serif, 80px desktop, 48px mobile):
    Line 1: "Banking That Moves"
    Line 2: italic "As Fast As You Do"
  Subtitle: 18px, text-300, max 540px centered
  CTAs (staggered fade-slide-in animation):
    Primary: "Open Free Account →" — indigo bg, rounded-full
    Secondary: "See How It Works" — ghost + PlayCircle icon
  Trust row: 🔒 256-bit SSL · 🏦 PKR Insured · ⚡ Instant Transfers (small, text-400)

SECTION 3 — CARD SHOWCASE
  Centered heading: "Cards That Work For You" (Instrument Serif, 48px)
  Subtitle: "Debit and credit cards designed for modern banking"
  
  Use the CardStack component (convert the provided TypeScript code to JavaScript, remove all TS types):
    - Import CardStack from src/components/ui/card-stack.jsx
    - Show 3 items, each rendered as BankCardVisual (size="lg", interactive=false)
    - Item 1: SAVINGS DEBIT card, holder="JOHN DOE", cardNumber="•••• •••• •••• 4521", expiry="02/29"
    - Item 2: CURRENT DEBIT card, holder="JANE SMITH", cardNumber="•••• •••• •••• 8834", expiry="11/28"
    - Item 3: CREDIT card, holder="ALEX KHAN", cardNumber="•••• •••• •••• 7700", expiry="06/30"
    - autoAdvance={true} intervalMs={2500} pauseOnHover={true}

SECTION 4 — FEATURES GRID (GlowingEffect)
  Heading: "Everything a Bank Should Be" (Instrument Serif, 48px)
  
  Convert the provided glowing-effect TypeScript component to JavaScript (remove all TS types/interfaces)
  Save as src/components/ui/glowing-effect.jsx
  
  Use the GlowingEffect bento grid from the demo:
  5 tiles in bento layout (md:grid-cols-12):
    [1/1/2/7]:  "Instant Transfers"     icon=ArrowRightLeft  desc="Send money to anyone by account number. Real-time."
    [1/7/2/13]: "Bill Payments"          icon=FileText        desc="LESCO, SSGC, PTCL — pay all your bills in one place."
    [2/1/3/7]:  "Smart Cards" (tall)     icon=CreditCard      desc="Apply for debit or credit cards. Admin-approved in 24hrs."
    [2/7/3/10]: "Mobile Top-Up"          icon=Smartphone      desc="Top up Jazz, Telenor, Ufone, Zong, Warid instantly."
    [2/10/3/13]:"Transaction History"    icon=BarChart3       desc="Full immutable ledger. Every PKR accounted for."
  
  Each GridItem: dark bg-[--bg-200] card, GlowingEffect border on hover, icon in muted square, title + desc

SECTION 5 — HOW IT WORKS
  Dark section, centered, 3 numbered steps:
  01 "Create Account" — Register in 60 seconds, auto-generated account number
  02 "Add Funds" — Self-service deposit, available immediately
  03 "Spend & Send" — Transfer, pay bills, top up — all from one dashboard
  Horizontal connector line between steps on desktop

SECTION 6 — SECURITY
  Split layout:
  Left: "Bank-Grade Security Built From Day One" + 4 feature bullets with CheckCircle icons
  Right: Large animated shield icon, pulsing indigo ring glow (CSS keyframes)

SECTION 7 — CTA BANNER
  Dark card with subtle indigo gradient border glow
  "Start Banking Smarter Today" (Instrument Serif 48px)
  "Open Your Account →" large indigo button
  Sub: "Free to join. No hidden fees. No minimum balance."

SECTION 8 — FOOTER
  Logo + tagline | Features · Security · Login links
  Bottom bar: copyright + Privacy + Terms

PAGE ANIMATION: all sections use Framer Motion whileInView with opacity/y transition, triggerOnce

══════════════════════════════════════
SHELL LAYOUT
══════════════════════════════════════

Sidebar (w-64, bg-[--bg-100], fixed, full height):
  Top: ⚡ NeoBank logo
  Nav items (icon + label, ALWAYS show label):
    Dashboard (LayoutDashboard), Accounts (CreditCard), Transfer (ArrowRightLeft),
    Bill Pay (FileText), Top-Up (Smartphone), Transactions (BarChart2), Cards (Wallet)
  Divider
  Admin section (isAdmin only):
    Admin Dashboard (ShieldCheck), Users (Users), All Transactions (List), Card Approvals (CheckSquare)
  Bottom: Avatar (initials circle, bg-accent) + name + email + LogOut button
  Active: 3px left indigo border + bg-[--accent-muted] + text-white
  Inactive: text-[--text-300] hover:bg-[--bg-300]
  Mobile: icon-only (w-16) with Tooltip on hover

TopBar:
  Left: Page title (dynamic, 20px semibold)
  Right: "Good {timeOfDay}, {name} 👋" + Bell (LucideIcon) + Avatar (dropdown: Profile, Logout)

══════════════════════════════════════
AUTH PAGES
══════════════════════════════════════

Login (/login):
  Split: Left dark brand panel (logo + tagline + indigo glow blob animation)
  Right: form with email + password (eye toggle), submit button, link to register
  On success: localStorage.setItem('neobank_token', token), set auth context, → /dashboard

Register (/register):
  Same split layout
  Fields: Full Name, Email, Password, Confirm Password
  Real-time validation: inline error under each field (not alert())
  On success: show shadcn Dialog with the accountNumber in large Geist Mono + copy button
  Then: → /dashboard

══════════════════════════════════════
DASHBOARD
══════════════════════════════════════

Fetch:
  GET /api/accounts → sum balances, count accounts
  GET /api/transactions/history/:firstAccountId → last 10 + type breakdown

Layout:
  Row 0: "Good {timeOfDay}, {name} 👋" heading (Instrument Serif 28px) + subtitle
  Row 1: 4 StatCards (Total Balance, Accounts, Transactions this month, Cards)
    - Numbers: Geist 700, 32px. Labels: 12px text-300. Icon in 40px accent-muted circle
  Row 2: AreaChart (balance over time, 60% width) + PieChart (spending types, 40%)
  Row 3: RecentTransactions table (65%) + QuickActions grid (35%)

══════════════════════════════════════
ACCOUNTS PAGE
══════════════════════════════════════

  GET /api/accounts
  Show accounts as BankCardVisual (size="md", interactive=true) in a responsive grid
  Below each card: account number (Geist Mono) + live balance
  "New Account" → Dialog (SAVINGS/CURRENT radio) → POST /api/accounts
  Empty state: large icon + message + CTA
  Click card → /accounts/:id

══════════════════════════════════════
ACCOUNT DETAIL
══════════════════════════════════════

  BankCardVisual (size="lg", interactive=false) + stats panel beside it
  Mini statement table below
  "Deposit Funds" → Sheet from right → form → POST /api/accounts/deposit

══════════════════════════════════════
TRANSFER (3-step wizard)
══════════════════════════════════════

  Progress indicator (3 steps)
  Step 1: Select from account
  Step 2: Enter 10-digit account number → "Find" button → GET /api/accounts/lookup/:num → show green result pill
  Step 3: Amount + review card (dark box showing FROM/TO/AMOUNT) → Confirm
  POST /api/transactions/ with idempotencyKey

══════════════════════════════════════
BILL PAY
══════════════════════════════════════

  Account dropdown + biller name (with suggested chips) + reference + amount
  POST /api/transactions/bill-pay

══════════════════════════════════════
MOBILE TOP-UP
══════════════════════════════════════

  Account dropdown + mobile input (validate /^03[0-9]{9}$/) + network pill selector (Jazz/Telenor/Ufone/Zong/Warid, each different color) + amount
  POST /api/transactions/mobile-topup

══════════════════════════════════════
TRANSACTIONS
══════════════════════════════════════

  Filter row: account selector + type dropdown + date range
  Paginated table: Date | Type badge | Description | From | To | Amount (Geist Mono, colored) | Status
  "Load More" button — NOT infinite scroll
  Export CSV client-side
  Empty state with filter reset CTA

══════════════════════════════════════
★ CARDS PAGE (CRITICAL)
══════════════════════════════════════

  GET /api/cards/
  
  If empty: full centered empty state — large CreditCard icon (64px, indigo) + "No cards yet" + "Apply for Card" CTA
  
  Card grid: each card renders BankCardVisual (size="md", interactive=true)
    Below each: status badge + "Applied {date}" + account type
  
  "Apply for Card" button (top right, indigo) → opens CardApplyModal:
    Dialog with two sections:
    
    LEFT (form):
      - Account selector dropdown
      - Card type tiles (2 large tiles: DEBIT / CREDIT, each with icon + label + description)
      - Selected tile: indigo border + bg-accent/10
      - "Submit Application" button
    
    RIGHT (live preview):
      - BankCardVisual (size="md", interactive=false)
      - Updates in real-time as user selects account and card type
      - Uses AnimatePresence — when card type changes, old card exits (scale down, fade) and new card enters (scale up, fade)
      - Below card: "Your card will be reviewed within 24 hours" in text-300
    
    On submit: POST /api/cards/apply + regenerate idempotency key + close modal + refetch + success toast

══════════════════════════════════════
ADMIN DASHBOARD
══════════════════════════════════════

  GET /api/admin/stats
  4 stat cards + bar chart (tx per day) + pie chart (type split)
  If pendingCards > 0: amber alert banner "X card applications awaiting review →" links to /admin/cards

══════════════════════════════════════
ADMIN USERS
══════════════════════════════════════

  GET /api/admin/users?page=&limit=&search=
  Search input + paginated table
  Columns: Avatar+Name | Email | Accounts | Balance | Joined | → View button
  Click → /admin/users/:userId

══════════════════════════════════════
ADMIN USER DETAIL
══════════════════════════════════════

  GET /api/admin/users/:userId
  User header (avatar, name, email, role badge)
  Accounts: row of BankCardVisual (size="sm") for each account
  Last 20 transactions table

══════════════════════════════════════
★ ADMIN CARD APPROVALS (CRITICAL)
══════════════════════════════════════

  GET /api/admin/cards/pending
  
  Filter tabs: All | Pending | Approved | Rejected
  
  Table with expandable rows:
  Collapsed: User name | Email | Card type badge | Applied date | Status badge | "Review →" button
  
  Expanded (click row or "Review →"):
    Shows a panel below the row with:
    - BankCardVisual (size="md", status=row.status, cardType=row.cardType, holderName=user.name, interactive=false)
    - Details: User email, Account number, Card type, Applied date, Current status
    - Action buttons:
        "✓ Approve" (green, CheckCircle icon) → PATCH /api/admin/cards/:id/approve → card preview updates to APPROVED state
        "✗ Reject" (red, XCircle icon) → confirmation popover "Are you sure?" → PATCH /api/admin/cards/:id/reject
    
    After approval success:
      - Card preview in row instantly updates to full-color approved state (optimistic)
      - Toast: "Card approved! Expires: {expiryDate}"
      - If API returns card number, show it in toast (masked last 4)
    
    After rejection:
      - Card goes greyscale/rejected
      - Toast: "Card application rejected."

══════════════════════════════════════
GLOBAL UX RULES (apply everywhere)
══════════════════════════════════════

- Every form submit: button shows <Loader2 className="animate-spin" /> + "Processing..." while loading
- All amounts: Geist Mono font, green for incoming (+), red for outgoing (-)
- formatCurrency: "PKR 1,234.00" via (amount).toLocaleString('en-PK', {minimumFractionDigits: 2})
- Dates: "15 Feb 2025, 2:34 PM" 
- Account numbers: Geist Mono
- Card numbers: always masked "•••• •••• •••• 4521"
- All API errors: red toast with err.response.data.message
- 409 conflicts: amber toast "This transaction already exists."
- Empty states: always have an illustration (large Lucide icon, 64px, text-400) + message + CTA button
- Idempotency key: auto-generated UUID on page/modal open, regenerated after successful submit
- All destructive actions: shadcn AlertDialog confirmation
- Responsive: sidebar collapses to icon-only on tablet, bottom nav on mobile

══════════════════════════════════════
BUILD ORDER
══════════════════════════════════════

1.  index.css (fonts, CSS variables, animations)
2.  src/api/axios.js
3.  src/utils/decodeJWT.js + formatCurrency.js
4.  src/context/AuthContext.jsx
5.  src/hooks/useIdempotencyKey.js
6.  src/components/ui/glowing-effect.jsx (convert from TS)
7.  src/components/ui/card-stack.jsx (convert from TS, remove next/link → use react-router Link)
8.  src/components/ui/BankCardVisual.jsx ★
9.  src/components/layout/Sidebar.jsx + TopBar.jsx + Shell.jsx
10. src/routes/ProtectedRoute.jsx + AdminRoute.jsx
11. src/pages/Landing.jsx ★
12. src/pages/auth/Login.jsx + Register.jsx
13. src/pages/Dashboard.jsx
14. src/pages/Accounts.jsx + AccountDetail.jsx
15. src/pages/Transfer.jsx + Deposit.jsx + BillPay.jsx + TopUp.jsx
16. src/pages/Transactions.jsx
17. src/pages/Cards.jsx + CardApplyModal component ★
18. src/pages/admin/AdminDashboard.jsx
19. src/pages/admin/AdminUsers.jsx + AdminUserDetail.jsx
20. src/pages/admin/AdminTransactions.jsx
21. src/pages/admin/AdminCards.jsx ★
22. src/pages/Profile.jsx
23. src/App.jsx — wire all routes + QueryClientProvider + AuthProvider + Toaster

Build it to look like a real fintech product. Every page polished. Every interaction with feedback. The bank card visuals are the star of the show — make them gorgeous.
```

---

## PART 3 — npm Install Reference

```bash
# Step 1: Install all dependencies
npm install @tanstack/react-query axios recharts lucide-react react-hot-toast uuid react-router-dom framer-motion motion

# Step 2: Init shadcn (choose dark theme + CSS variables when prompted)
npx shadcn@latest init

# Step 3: Add shadcn components
npx shadcn@latest add button input card badge dialog sheet table tabs select separator avatar dropdown-menu alert-dialog popover tooltip
```

---

## PART 4 — API Quick Reference

| Action | Method | Endpoint | Body Fields |
|--------|--------|----------|-------------|
| Register | POST | `/auth/register` | name, email, password |
| Login | POST | `/auth/login` | email, password |
| Logout | POST | `/auth/logout` | — |
| List accounts | GET | `/accounts` | — |
| Create account | POST | `/accounts` | accountType |
| Get balance | GET | `/accounts/balance/:id` | — |
| Deposit | POST | `/accounts/deposit` | accountId, amount, idempotencyKey |
| Lookup account | GET | `/accounts/lookup/:accountNumber` | — |
| Mini statement | GET | `/accounts/statement/:id` | — |
| Transfer | POST | `/transactions/` | fromAccountId, toAccountNumber, amount, idempotencyKey |
| Bill pay | POST | `/transactions/bill-pay` | accountId, billerName, referenceNumber, amount, idempotencyKey |
| Mobile top-up | POST | `/transactions/mobile-topup` | accountId, mobileNumber, network, amount, idempotencyKey |
| Tx history | GET | `/transactions/history/:accountId` | ?page, ?limit, ?type |
| Apply for card | POST | `/cards/apply` | accountId, cardType |
| List my cards | GET | `/cards/` | — |
| Admin stats | GET | `/admin/stats` | — |
| Admin users | GET | `/admin/users` | ?page, ?limit, ?search |
| Admin user detail | GET | `/admin/users/:userId` | — |
| Admin all tx | GET | `/admin/transactions` | ?page, ?limit, ?type, ?status |
| Admin pending cards | GET | `/admin/cards/pending` | — |
| Approve card | PATCH | `/admin/cards/:cardId/approve` | — |
| Reject card | PATCH | `/admin/cards/:cardId/reject` | — |
| Health check | GET | `/health` | — |