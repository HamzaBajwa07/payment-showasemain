export interface AccountData {
  accountHolder: string;
  companyAddress: string;
  representedBy: string;
  title: string;
  passportNo: string;
  issuedPlace: string;
  issueDate: string;
  expiryDate: string;
  bankName: string;
  bankAddress: string;
  accountNumber: string;
  swiftCode: string;
  iban: string;
  balance: number;
  currency: string;
}

export interface RecipientData {
  id: string;
  name: string;
  iban: string;
  country: string;
  swiftBic: string;
  bankName: string;
}

const DEFAULT_ACCOUNT: AccountData = {
  accountHolder: "Fourosix Trading LLC",
  companyAddress: "320 NORTH LAST CHANCE GULCH HELENA, MT 59601",
  representedBy: "SUGAM KUMAR BHUSAL",
  title: "DIRECTOR",
  passportNo: "B21443685",
  issuedPlace: "USA",
  issueDate: "27.09.2019",
  expiryDate: "28.03.2029",
  bankName: "HSBC TRINKAUS & BURKHARDT AG",
  bankAddress: "HANSAALLEE 3, 40549 DÜSSELDORF, GERMANY",
  accountNumber: "3654986546",
  swiftCode: "TUBDDEDDXXX",
  iban: "DE79 3000 3088 0365 4986 5546",
  balance: 284750.00,
  currency: "EUR",
};

const DEFAULT_RECIPIENTS: RecipientData[] = [
  {
    id: "1",
    name: "TechVision GmbH",
    iban: "DE44 5001 0517 5407 3249 31",
    country: "Germany",
    swiftBic: "COBADEFFXXX",
    bankName: "Commerzbank AG",
  },
  {
    id: "2",
    name: "Nordic Solutions AB",
    iban: "SE35 5000 0000 0549 1000 0003",
    country: "Sweden",
    swiftBic: "ESSESESSXXX",
    bankName: "SEB Bank",
  },
  {
    id: "3",
    name: "KUMAR ABHISHEK SHARMA MOHINDER",
    iban: "AE64 0200 0000 1313 1776 001",
    country: "United Arab Emirates",
    swiftBic: "BBMEAEAD",
    bankName: "HSBC Bank Middle East Limited",
  },
  {
    id: "4",
    name: "FTV PROCLAD LLC",
    iban: "AE65 0200 0000 91148 79071 02",
    country: "United Arab Emirates",
    swiftBic: "BBMEAEAD",
    bankName: "HSBC Bank Middle East Limited",
  },
];

export function getAccount(): AccountData {
  const stored = localStorage.getItem("hsbc_account");
  if (stored) {
    const parsed = JSON.parse(stored) as Partial<AccountData>;
    const merged = { ...DEFAULT_ACCOUNT, ...parsed };
    localStorage.setItem("hsbc_account", JSON.stringify(merged));
    return merged;
  }
  localStorage.setItem("hsbc_account", JSON.stringify(DEFAULT_ACCOUNT));
  return DEFAULT_ACCOUNT;
}

export function saveAccount(data: AccountData) {
  localStorage.setItem("hsbc_account", JSON.stringify(data));
}

export function getRecipients(): RecipientData[] {
  const stored = localStorage.getItem("hsbc_recipients");
  if (stored) return JSON.parse(stored);
  localStorage.setItem("hsbc_recipients", JSON.stringify(DEFAULT_RECIPIENTS));
  return DEFAULT_RECIPIENTS;
}

export function saveRecipients(data: RecipientData[]) {
  localStorage.setItem("hsbc_recipients", JSON.stringify(data));
}
