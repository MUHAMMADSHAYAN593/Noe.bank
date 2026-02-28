// Mock data for the NeoBank frontend demo

export interface Account {
  id: string;
  accountNumber: string;
  accountType: "SAVINGS" | "CURRENT";
  balance: number;
  status: "ACTIVE" | "INACTIVE";
  createdAt: string;
}

export interface Transaction {
  id: string;
  date: string;
  description: string;
  type: "DEPOSIT" | "TRANSFER" | "BILL_PAY" | "TOP_UP" | "WITHDRAWAL";
  amount: number;
  status: "COMPLETED" | "PENDING" | "FAILED";
  fromAccount?: string;
  toAccount?: string;
}

export interface Card {
  id: string;
  cardType: "DEBIT" | "CREDIT";
  accountType: "SAVINGS" | "CURRENT";
  accountId: string;
  holderName: string;
  cardNumber: string | null;
  expiryDate: string | null;
  status: "PENDING" | "APPROVED" | "ACTIVE" | "REJECTED" | "BLOCKED";
  appliedDate: string;
}

export interface MockUser {
  id: string;
  name: string;
  email: string;
  role: "USER" | "ADMIN";
  joinedDate: string;
  accounts: Account[];
  totalBalance: number;
}

export const mockAccounts: Account[] = [
  { id: "acc-1", accountNumber: "NB0012345678", accountType: "SAVINGS", balance: 185000, status: "ACTIVE", createdAt: "2024-11-15" },
  { id: "acc-2", accountNumber: "NB0098765432", accountType: "CURRENT", balance: 60800, status: "ACTIVE", createdAt: "2025-01-03" },
];

export const mockTransactions: Transaction[] = [
  { id: "tx-1", date: "2025-02-26T14:30:00", description: "Transfer to Ahmed Khan", type: "TRANSFER", amount: -5000, status: "COMPLETED", fromAccount: "NB0012345678", toAccount: "NB0056781234" },
  { id: "tx-2", date: "2025-02-25T09:00:00", description: "Salary Deposit", type: "DEPOSIT", amount: 125000, status: "COMPLETED", toAccount: "NB0012345678" },
  { id: "tx-3", date: "2025-02-24T16:45:00", description: "LESCO Bill Payment", type: "BILL_PAY", amount: -3200, status: "COMPLETED", fromAccount: "NB0012345678" },
  { id: "tx-4", date: "2025-02-23T11:20:00", description: "Jazz Top-Up", type: "TOP_UP", amount: -500, status: "COMPLETED", fromAccount: "NB0098765432" },
  { id: "tx-5", date: "2025-02-22T08:15:00", description: "Transfer from Sara Ali", type: "TRANSFER", amount: 15000, status: "COMPLETED", toAccount: "NB0012345678" },
  { id: "tx-6", date: "2025-02-21T19:00:00", description: "SSGC Gas Bill", type: "BILL_PAY", amount: -1800, status: "COMPLETED", fromAccount: "NB0012345678" },
  { id: "tx-7", date: "2025-02-20T13:30:00", description: "Freelance Payment", type: "DEPOSIT", amount: 45000, status: "COMPLETED", toAccount: "NB0098765432" },
  { id: "tx-8", date: "2025-02-19T10:00:00", description: "Transfer to Mom", type: "TRANSFER", amount: -20000, status: "COMPLETED", fromAccount: "NB0012345678", toAccount: "NB0034567890" },
  { id: "tx-9", date: "2025-02-18T15:45:00", description: "Telenor Top-Up", type: "TOP_UP", amount: -1000, status: "COMPLETED", fromAccount: "NB0012345678" },
  { id: "tx-10", date: "2025-02-17T12:00:00", description: "PTCL Internet Bill", type: "BILL_PAY", amount: -2500, status: "COMPLETED", fromAccount: "NB0098765432" },
  { id: "tx-11", date: "2025-02-16T09:30:00", description: "ATM Withdrawal", type: "WITHDRAWAL", amount: -10000, status: "COMPLETED", fromAccount: "NB0012345678" },
  { id: "tx-12", date: "2025-02-15T14:00:00", description: "Transfer from Ali Hassan", type: "TRANSFER", amount: 8000, status: "COMPLETED", toAccount: "NB0098765432" },
];

export const mockCards: Card[] = [
  { id: "card-1", cardType: "DEBIT", accountType: "SAVINGS", accountId: "acc-1", holderName: "JOHN DOE", cardNumber: "•••• •••• •••• 4521", expiryDate: "02/29", status: "ACTIVE", appliedDate: "2024-12-01" },
  { id: "card-2", cardType: "CREDIT", accountType: "SAVINGS", accountId: "acc-1", holderName: "JOHN DOE", cardNumber: null, expiryDate: null, status: "PENDING", appliedDate: "2025-02-20" },
];

export const mockAdminUsers: MockUser[] = [
  { id: "user-1", name: "John Doe", email: "john@example.com", role: "USER", joinedDate: "2024-11-15", accounts: mockAccounts, totalBalance: 245800 },
  { id: "user-2", name: "Ahmed Khan", email: "ahmed@example.com", role: "USER", joinedDate: "2024-12-01", accounts: [
    { id: "acc-3", accountNumber: "NB0056781234", accountType: "SAVINGS", balance: 92000, status: "ACTIVE", createdAt: "2024-12-01" },
  ], totalBalance: 92000 },
  { id: "user-3", name: "Sara Ali", email: "sara@example.com", role: "USER", joinedDate: "2025-01-10", accounts: [
    { id: "acc-4", accountNumber: "NB0034567890", accountType: "CURRENT", balance: 310500, status: "ACTIVE", createdAt: "2025-01-10" },
    { id: "acc-5", accountNumber: "NB0045678901", accountType: "SAVINGS", balance: 45000, status: "ACTIVE", createdAt: "2025-01-20" },
  ], totalBalance: 355500 },
  { id: "user-4", name: "Fatima Noor", email: "fatima@example.com", role: "USER", joinedDate: "2025-02-01", accounts: [
    { id: "acc-6", accountNumber: "NB0067890123", accountType: "SAVINGS", balance: 15200, status: "ACTIVE", createdAt: "2025-02-01" },
  ], totalBalance: 15200 },
  { id: "user-5", name: "Admin User", email: "admin@neobank.com", role: "ADMIN", joinedDate: "2024-10-01", accounts: [], totalBalance: 0 },
];

export const mockAdminCards: Card[] = [
  ...mockCards,
  { id: "card-3", cardType: "DEBIT", accountType: "CURRENT", accountId: "acc-4", holderName: "SARA ALI", cardNumber: "•••• •••• •••• 8834", expiryDate: "11/28", status: "ACTIVE", appliedDate: "2025-01-15" },
  { id: "card-4", cardType: "CREDIT", accountType: "SAVINGS", accountId: "acc-3", holderName: "AHMED KHAN", cardNumber: null, expiryDate: null, status: "PENDING", appliedDate: "2025-02-22" },
  { id: "card-5", cardType: "DEBIT", accountType: "SAVINGS", accountId: "acc-6", holderName: "FATIMA NOOR", cardNumber: null, expiryDate: null, status: "REJECTED", appliedDate: "2025-02-10" },
];

export const mockAllTransactions: Transaction[] = [
  ...mockTransactions,
  { id: "tx-13", date: "2025-02-26T10:00:00", description: "Sara Ali → Ahmed Khan", type: "TRANSFER", amount: -25000, status: "COMPLETED", fromAccount: "NB0034567890", toAccount: "NB0056781234" },
  { id: "tx-14", date: "2025-02-25T14:00:00", description: "Deposit via Bank Transfer", type: "DEPOSIT", amount: 100000, status: "COMPLETED", toAccount: "NB0034567890" },
  { id: "tx-15", date: "2025-02-24T11:00:00", description: "KE Bill Payment", type: "BILL_PAY", amount: -4500, status: "COMPLETED", fromAccount: "NB0034567890" },
];
