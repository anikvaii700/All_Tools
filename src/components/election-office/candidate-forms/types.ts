export type Ka2Theme = 'green' | 'white';

export type CandidatePostType = 'chairman' | 'reserved_member' | 'general_member';

export const CANDIDATE_SHARED_STORAGE_KEY = 'mosafa_eo_candidate_shared_v1';
export const KA2_DRAFT_STORAGE_KEY = 'mosafa_eo_ka2_draft_v1';
export const FORM_DHA_DRAFT_STORAGE_KEY = 'mosafa_eo_form_dha_draft_v1';

/** Shared candidate identity reused across both Ka-2 and Form-Dha (localStorage only). */
export interface CandidateSharedData {
  unionName: string;
  wardNumber: string;
  reservedWardNumber: string;
  upazilaName: string;
  candidateName: string;
  candidateAddress: string;
  postType: CandidatePostType;
}

export interface PartyPersonInfo {
  name: string;
  nid: string;
  voterNo: string;
  serialNo: string;
  voterAreaName: string;
  voterWardNo: string;
  date: string; // YYYY-MM-DD
}

export interface Ka2ChildRow {
  id: string;
  name: string;
  dob: string; // YYYY-MM-DD or free text
  education: string;
  occupationAndAddress: string;
  maritalStatus: string;
}

export interface Ka2FormData {
  theme: Ka2Theme;
  formSerialNo: string;
  proposer: PartyPersonInfo;
  supporter: PartyPersonInfo;
  candidateNid: string;
  candidateVoterNo: string;
  candidateSerialNo: string;
  candidateVoterAreaName: string;
  candidateVoterWardNo: string;
  fatherOrHusbandName: string;
  fatherName: string;
  motherName: string;
  spouseName: string;
  isTaxpayer: '' | 'no' | 'yes';
  tinNumber: string;
  preferredSymbol: string;
  declarationDate: string; // YYYY-MM-DD
  dob: string; // YYYY-MM-DD
  filingDate: string; // YYYY-MM-DD (used to auto-calculate age on filing date)
  birthDistrict: string;
  permanentAddress: string;
  presentAddress: string;
  telephone: string;
  mobile: string;
  email: string;
  fax: string;
  gender: '' | 'male' | 'female' | 'hijra';
  maritalStatus: '' | 'unmarried' | 'married' | 'widower' | 'widow' | 'other';
  occupation: string;
  workplaceName: string;
  workplaceAddress: string;
  spouseOccupation: string;
  children: Ka2ChildRow[];
  part2Date: string; // YYYY-MM-DD
}

export interface IncomeOwnRow {
  id: string;
  amount: string;
  source: string;
}

export interface IncomeRelativeRow {
  id: string;
  amount: string;
  name: string;
  address: string;
  relation: string;
  incomeSource: string;
}

export interface IncomeOtherPersonRow {
  id: string;
  amount: string;
  name: string;
  address: string;
}

export interface IncomeMiscRow {
  id: string;
  amount: string;
  nameAndAddress: string;
  source: string;
}

export interface ExpenseSimpleRow {
  id: string;
  label: string;
  amount: string;
}

export interface FormDhaData {
  // Part 1: Probable Income Sources (ক–চ)
  incomeOwn: IncomeOwnRow[]; // ক
  incomeRelativeLoan: IncomeRelativeRow[]; // খ
  incomeRelativeGift: IncomeRelativeRow[]; // গ
  incomeOtherLoan: IncomeOtherPersonRow[]; // ঘ
  incomeOtherGift: IncomeOtherPersonRow[]; // ঙ
  incomeOtherSource: IncomeMiscRow[]; // চ

  // Part 2: Probable Expenditure Heads (ক–ণ)
  // ক. নির্বাচনি ক্যাম্প/অফিস খরচ — ৪=(২+৩)
  expCamp: { count: string; setupCost: string; workerCost: string };
  // খ. প্রার্থীর যাতায়াত খরচ — ৩=(১+২)
  expTransport: { selfOrAgentCost: string; workerCost: string };
  // গ. ঘরোয়া বৈঠক/সভা খরচ — ৪=(১+২+৩)
  expMeeting: { venueRent: string; laborWage: string; furnitureRent: string };
  // ঘ. লিফলেট খরচ — official PDF formula ৩=(১+২) is inconsistent (col 1 is press name, col 2 is count)
  expLeaflet: { pressName: string; count: string; estimatedCost: string };
  // ঙ. হ্যান্ডবিল খরচ — official PDF formula ৩=(১+২) is inconsistent (col 1 is press name, col 2 is count)
  expHandbill: { pressName: string; count: string; estimatedCost: string };
  // চ. ব্যানার খরচ — ৪=(২+৩)
  expBanner: { count: string; makingCost: string; hangingCost: string };
  // ছ. ডিজিটাল ব্যানার খরচ — ৪=(২+৩)
  expDigitalBanner: { count: string; makingCost: string; hangingCost: string };
  // জ. পথসভা খরচ — official PDF has no formula on col 3
  expStreetMeeting: { count: string; micCost: string };
  // ঝ. মাইকিং খরচ — ৪=(১+২+৩)
  expMiking: { vehicleRent: string; operatorWage: string; micRent: string };
  // ঞ. পোর্ট্রেট খরচ — official PDF formula ৪=(২+৩) is inconsistent (col 2 is institution name)
  expPortrait: { count: string; pressName: string; makingCost: string };
  // ট. প্রতিদ্বন্দ্বী প্রার্থীর নির্বাচনি প্রতীক খরচ
  expSymbol: { count: string; makingCost: string };
  // ঠ. প্রতিদ্বন্দ্বী প্রার্থীর অফিস আপ্যায়ন খরচ (প্রযোজ্য ক্ষেত্রে)
  expOfficeHospitality: { officeCount: string; dailyCost: string; daysNote: string; totalOverride: string };
  // ড. প্রতিদ্বন্দ্বী প্রার্থীর কর্মী বাবদ খরচ
  expWorkerHospitality: { workerCount: string; dailyPerPersonCost: string; daysNote: string; totalOverride: string };
  // (ঢ) সামাজিক যোগাযোগ মাধ্যমে নির্বাচনি প্রচারণা বাবদ খরচঃ
  expSocialMedia: ExpenseSimpleRow[];
  // ণ. বিবিধ খরচ
  expMisc: ExpenseSimpleRow[];

  submissionDate: string; // YYYY-MM-DD
}

export interface ValidationIssue {
  level: 'warning' | 'info';
  message: string;
}

export const makeRowId = () => `row_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;

export const createEmptySharedData = (): CandidateSharedData => ({
  unionName: '',
  wardNumber: '',
  reservedWardNumber: '',
  upazilaName: '',
  candidateName: '',
  candidateAddress: '',
  postType: 'general_member',
});

const createEmptyPartyPerson = (): PartyPersonInfo => ({
  name: '',
  nid: '',
  voterNo: '',
  serialNo: '',
  voterAreaName: '',
  voterWardNo: '',
  date: '',
});

export const createEmptyKa2Data = (): Ka2FormData => ({
  theme: 'green',
  formSerialNo: '',
  proposer: createEmptyPartyPerson(),
  supporter: createEmptyPartyPerson(),
  candidateNid: '',
  candidateVoterNo: '',
  candidateSerialNo: '',
  candidateVoterAreaName: '',
  candidateVoterWardNo: '',
  fatherOrHusbandName: '',
  fatherName: '',
  motherName: '',
  spouseName: '',
  isTaxpayer: '',
  tinNumber: '',
  preferredSymbol: '',
  declarationDate: '',
  dob: '',
  filingDate: '',
  birthDistrict: '',
  permanentAddress: '',
  presentAddress: '',
  telephone: '',
  mobile: '',
  email: '',
  fax: '',
  gender: '',
  maritalStatus: '',
  occupation: '',
  workplaceName: '',
  workplaceAddress: '',
  spouseOccupation: '',
  children: [{ id: makeRowId(), name: '', dob: '', education: '', occupationAndAddress: '', maritalStatus: '' }],
  part2Date: '',
});

export const createEmptyFormDhaData = (): FormDhaData => ({
  incomeOwn: [{ id: makeRowId(), amount: '', source: '' }],
  incomeRelativeLoan: [{ id: makeRowId(), amount: '', name: '', address: '', relation: '', incomeSource: '' }],
  incomeRelativeGift: [{ id: makeRowId(), amount: '', name: '', address: '', relation: '', incomeSource: '' }],
  incomeOtherLoan: [{ id: makeRowId(), amount: '', name: '', address: '' }],
  incomeOtherGift: [{ id: makeRowId(), amount: '', name: '', address: '' }],
  incomeOtherSource: [{ id: makeRowId(), amount: '', nameAndAddress: '', source: '' }],

  expCamp: { count: '', setupCost: '', workerCost: '' },
  expTransport: { selfOrAgentCost: '', workerCost: '' },
  expMeeting: { venueRent: '', laborWage: '', furnitureRent: '' },
  expLeaflet: { pressName: '', count: '', estimatedCost: '' },
  expHandbill: { pressName: '', count: '', estimatedCost: '' },
  expBanner: { count: '', makingCost: '', hangingCost: '' },
  expDigitalBanner: { count: '', makingCost: '', hangingCost: '' },
  expStreetMeeting: { count: '', micCost: '' },
  expMiking: { vehicleRent: '', operatorWage: '', micRent: '' },
  expPortrait: { count: '', pressName: '', makingCost: '' },
  expSymbol: { count: '', makingCost: '' },
  expOfficeHospitality: { officeCount: '', dailyCost: '', daysNote: '', totalOverride: '' },
  expWorkerHospitality: { workerCount: '', dailyPerPersonCost: '', daysNote: '', totalOverride: '' },
  expSocialMedia: [{ id: makeRowId(), label: '', amount: '' }],
  expMisc: [{ id: makeRowId(), label: '', amount: '' }],

  submissionDate: '',
});
