export type AccountType = "SAVINGS" | "CURRENT";

export interface ApiUser {
  id: string;
  name: string;
  email: string;
  role?: string;
}

export interface ApiAccount {
  id: string;
  accountNumber: string;
  accountType: AccountType;
  balance: number;
  status: "ACTIVE" | "FROZEN" | "CLOSED";
  currency?: string;
  createdAt?: string;
}

export interface ApiCard {
  id: string;
  cardType: "DEBIT" | "CREDIT";
  status: "PENDING" | "APPROVED" | "ACTIVE" | "REJECTED" | "BLOCKED";
  expiryDate?: string | null;
  accountNumber?: string;
  accountType?: AccountType;
  appliedAt?: string;
}

export interface ApiTransaction {
  _id: string;
  type: "TRANSFER" | "DEPOSIT" | "BILL_PAYMENT" | "MOBILE_TOPUP";
  status: "PENDING" | "COMPLETED" | "FAILED" | "REVERSED";
  amount: number;
  description: string;
  createdAt: string;
  fromAccount?: { accountNumber?: string } | string | null;
  toAccount?: { accountNumber?: string } | string | null;
}

interface ApiRequestOptions extends RequestInit {
  token?: string | null;
}

const API_BASE_URL = (import.meta.env.VITE_API_BASE_URL as string | undefined) || "/api";

class ApiError extends Error {
  status: number;
  details: unknown;

  constructor(message: string, status: number, details: unknown) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.details = details;
  }
}

function getStoredToken() {
  return localStorage.getItem("neobank_token");
}

function resolveUrl(path: string) {
  if (/^https?:\/\//i.test(path)) return path;
  const base = API_BASE_URL.endsWith("/") ? API_BASE_URL.slice(0, -1) : API_BASE_URL;
  const normalizedPath = path.startsWith("/") ? path : `/${path}`;
  return `${base}${normalizedPath}`;
}

async function request<T>(path: string, options: ApiRequestOptions = {}): Promise<T> {
  const { token, ...fetchOptions } = options;
  const authToken = token ?? getStoredToken();
  const headers = new Headers(fetchOptions.headers || {});

  if (fetchOptions.body && !(fetchOptions.body instanceof FormData) && !headers.has("Content-Type")) {
    headers.set("Content-Type", "application/json");
  }

  if (authToken) {
    headers.set("Authorization", `Bearer ${authToken}`);
  }

  const response = await fetch(resolveUrl(path), {
    credentials: "include",
    ...fetchOptions,
    headers,
  });

  const raw = await response.text();
  let data: unknown = null;

  if (raw) {
    try {
      data = JSON.parse(raw);
    } catch {
      data = raw;
    }
  }

  if (!response.ok) {
    const message =
      typeof data === "object" && data && "message" in data
        ? String((data as { message?: string }).message || "Request failed")
        : `Request failed with status ${response.status}`;
    throw new ApiError(message, response.status, data);
  }

  return data as T;
}

export function generateIdempotencyKey(prefix = "txn") {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
    return `${prefix}-${crypto.randomUUID()}`;
  }
  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
}

export function getAccountNumber(value?: { accountNumber?: string } | string | null) {
  if (!value) return "";
  if (typeof value === "string") return value;
  return value.accountNumber || "";
}

export const neobankApi = {
  login(payload: { email: string; password: string }) {
    return request<{ message: string; user: ApiUser; token: string; account?: ApiAccount | null }>("/auth/login", {
      method: "POST",
      body: JSON.stringify(payload),
    });
  },

  register(payload: { name: string; email: string; password: string }) {
    return request<{ message: string; user: ApiUser; token: string; account?: ApiAccount | null }>("/auth/register", {
      method: "POST",
      body: JSON.stringify(payload),
    });
  },

  logout(token?: string | null) {
    return request<{ message: string }>("/auth/logout", {
      method: "POST",
      token,
    });
  },

  getAccounts() {
    return request<{ accounts: ApiAccount[] }>("/accounts").then((res) => res.accounts || []);
  },

  createAccount(accountType: AccountType) {
    return request<{ message: string; account: ApiAccount }>("/accounts", {
      method: "POST",
      body: JSON.stringify({ accountType }),
    }).then((res) => res.account);
  },

  deposit(accountId: string, amount: number, idempotencyKey: string) {
    return request<{ message: string; newBalance: number }>("/accounts/deposit", {
      method: "POST",
      body: JSON.stringify({ accountId, amount, idempotencyKey }),
    });
  },

  lookupAccount(accountNumber: string) {
    return request<{
      account: {
        accountNumber: string;
        accountType: AccountType;
        holderName: string;
        status: string;
      };
    }>(`/accounts/lookup/${accountNumber}`).then((res) => res.account);
  },

  getMiniStatement(accountId: string) {
    return request<{
      accountNumber: string;
      balance: number;
      currency: string;
      statement: Array<{
        type: "DEBIT" | "CREDIT";
        amount: number;
        transactionType?: string;
        description?: string;
        status?: string;
        date: string;
      }>;
    }>(`/accounts/statement/${accountId}`);
  },

  transfer(payload: { fromAccountId: string; toAccountNumber: string; amount: number; idempotencyKey: string }) {
    return request<{ message: string; newBalance: number }>("/transactions", {
      method: "POST",
      body: JSON.stringify(payload),
    });
  },

  payBill(payload: {
    accountId: string;
    billerName: string;
    referenceNumber: string;
    amount: number;
    idempotencyKey: string;
  }) {
    return request<{ message: string; newBalance: number }>("/transactions/bill-pay", {
      method: "POST",
      body: JSON.stringify(payload),
    });
  },

  mobileTopup(payload: {
    accountId: string;
    mobileNumber: string;
    network: string;
    amount: number;
    idempotencyKey: string;
  }) {
    return request<{ message: string; newBalance: number }>("/transactions/mobile-topup", {
      method: "POST",
      body: JSON.stringify(payload),
    });
  },

  getTransactionHistory(accountId: string, params?: { page?: number; limit?: number; type?: string }) {
    const search = new URLSearchParams();
    if (params?.page) search.set("page", String(params.page));
    if (params?.limit) search.set("limit", String(params.limit));
    if (params?.type) search.set("type", params.type);
    const suffix = search.toString() ? `?${search.toString()}` : "";

    return request<{ total: number; page: number; limit: number; transactions: ApiTransaction[] }>(
      `/transactions/history/${accountId}${suffix}`
    );
  },

  getMyCards() {
    return request<{ cards: ApiCard[] }>("/cards").then((res) => res.cards || []);
  },

  applyForCard(payload: { accountId: string; cardType: "DEBIT" | "CREDIT" }) {
    return request<{ message: string; card: ApiCard }>("/cards/apply", {
      method: "POST",
      body: JSON.stringify(payload),
    });
  },
};

