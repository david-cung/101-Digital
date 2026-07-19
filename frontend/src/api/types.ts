export type UserProfile = {
  id: string;
  email: string;
  fullname: string;
};

export type LoginResponse = {
  accessToken: string;
  expiresIn: number;
  user: UserProfile;
};

export type InvoiceStatus = "Draft" | "Pending" | "Paid" | "Overdue";

export type InvoiceListItem = {
  invoiceId: string;
  invoiceNumber: string;
  customerName: string;
  invoiceDate: string;
  dueDate: string;
  currency: string;
  currencySymbol: string;
  totalAmount: number;
  status: InvoiceStatus;
};

export type InvoiceItem = {
  id: string;
  name: string;
  quantity: number;
  rate: number;
};

export type InvoiceDetail = InvoiceListItem & {
  invoiceReference?: string | null;
  description?: string | null;
  customer: {
    fullname: string;
    email: string;
    mobileNumber?: string | null;
    address?: string | null;
  };
  items: InvoiceItem[];
  invoiceSubTotal: number;
  taxPercent: number;
  totalTax: number;
  totalDiscount: number;
  totalPaid: number;
  balanceAmount: number;
  createdAt: string;
  createdBy: string;
};

export type InvoiceListResponse = {
  data: InvoiceListItem[];
  paging: {
    page: number;
    pageSize: number;
    total: number;
  };
};

export type InvoiceListParams = {
  page: number;
  pageSize: number;
  sortBy: "invoiceDate" | "dueDate" | "totalAmount";
  ordering: "ASC" | "DESC";
  status?: InvoiceStatus | "";
  keyword?: string;
  fromDate?: string;
  toDate?: string;
};

export type CreateInvoicePayload = {
  customerName: string;
  customerEmail: string;
  customerMobile?: string;
  customerAddress?: string;
  invoiceNumber: string;
  invoiceReference?: string;
  invoiceDate: string;
  dueDate: string;
  currency: string;
  description?: string;
  itemName: string;
  itemQuantity: number;
  itemRate: number;
  taxPercent?: number;
  discount?: number;
};
