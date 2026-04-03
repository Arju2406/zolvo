import {
  LoginResponseModel,
  ResendOtpResponseModel,
  OtpVerifyResponseModel,
  UpdateProfileResponseModel,
  LogoutResponseModel,
  AddressTypesResponseModel,
  AddressListResponseModel,
  AddressMutateResponseModel,

  LanguagesResponseModel,
  LanguageDataResponseModel,

    AdminContactResponseModel,
  ComplaintTypesResponseModel,
  CreateComplaintResponseModel,

  type LoginRaw,
  type OtpVerifyRaw,
  type UpdateProfileRaw,
  type LogoutRaw,
  type AddressTypesRaw,
  type AddressListRaw,
  type AddressMutateRaw,

  type LanguageItem,
  type LanguagesRaw,
  type LanguageDataRaw,

    type AdminContactRaw,
  type ComplaintTypesRaw,
  type CreateComplaintRaw,

} from './models/authModel';

const BASE_URL = 'http://18.188.82.54/zolvo/api';

const postJson = async (endpoint: string, body: Record<string, unknown>) => {
  const response = await fetch(`${BASE_URL}${endpoint}`, {
    method : 'POST',
    headers: { 'Content-Type': 'application/json' },
    body   : JSON.stringify(body),
  });
  const contentType = response.headers.get('content-type') ?? '';
  if (!contentType.includes('application/json'))
    throw new Error(`Server returned ${response.status} at ${endpoint} — expected JSON`);
  return response.json();
};

const getJson = async (endpoint: string) => {
  const response = await fetch(`${BASE_URL}${endpoint}`, {
    method : 'GET',
    headers: { 'Content-Type': 'application/json' },
  });
  const contentType = response.headers.get('content-type') ?? '';
  if (!contentType.includes('application/json'))
    throw new Error(`Server returned ${response.status} at ${endpoint} — expected JSON`);
  return response.json();
};

const authPostJson = async (endpoint: string, body: Record<string, unknown>) => {
  const token = (typeof window !== 'undefined'
    ? (localStorage.getItem('auth_token') || sessionStorage.getItem('auth_token'))
    : '') ?? '';
  const response = await fetch(`${BASE_URL}${endpoint}`, {
    method : 'POST',
    headers: { 'Content-Type': 'application/json', 'Authorization': token },
    body   : JSON.stringify(body),
  });
  const contentType = response.headers.get('content-type') ?? '';
  if (!contentType.includes('application/json'))
    throw new Error(`Server returned ${response.status} at ${endpoint} — expected JSON`);
  return response.json();
};

// ── 1. Login ──────────────────────────────────────────────────────────────────
export const loginApi = async (email: string): Promise<LoginResponseModel> => {
  try {
    const raw: LoginRaw = await postJson('/user-login', { email });
    return new LoginResponseModel(raw);
  } catch (err) {
    console.error('loginApi:', (err as Error).message);
    return new LoginResponseModel({ status: 0, message: 'Network error. Please try again.' });
  }
};

// ── 2. Resend OTP ─────────────────────────────────────────────────────────────
export const resendOtpApi = async (email: string): Promise<ResendOtpResponseModel> => {
  try {
    const raw: LoginRaw = await postJson('/resend-otp', { email });
    return new ResendOtpResponseModel(raw);
  } catch (err) {
    console.error('resendOtpApi:', (err as Error).message);
    return new ResendOtpResponseModel({ status: 0, message: 'Failed to resend OTP.' });
  }
};

// ── 3. Verify OTP ─────────────────────────────────────────────────────────────
export const verifyOtpApi = async (email: string, otp: string): Promise<OtpVerifyResponseModel> => {
  try {
    const raw: OtpVerifyRaw = await postJson('/verify-otp', { email, otp });
    return new OtpVerifyResponseModel(raw);
  } catch (err) {
    console.error('verifyOtpApi:', (err as Error).message);
    return new OtpVerifyResponseModel({ status: 0, message: 'Network error. Please try again.' });
  }
};

// ── 4. Update Profile ─────────────────────────────────────────────────────────
export interface UpdateProfilePayload {
  user_id     : string;
  name        : string;
  email       : string;
  mobile      : string;
  country_code: string; // e.g. "+34"
  accept_term : number;
  latitude    : string;
  longitude   : string;
  zip_code    : string;
  address_type: string;
  location    : string;
  landmark    : string;
    door_no     : string; 
}

export const updateProfileApi = async (profileData: UpdateProfilePayload): Promise<UpdateProfileResponseModel> => {
  try {
    const raw: UpdateProfileRaw = await authPostJson('/update-profile', profileData as unknown as Record<string, unknown>);
    return new UpdateProfileResponseModel(raw);
  } catch (err) {
    console.error('updateProfileApi:', (err as Error).message);
    return new UpdateProfileResponseModel({ status: 0, message: 'Network error. Please try again.' });
  }
};

// ── 5. Logout ─────────────────────────────────────────────────────────────────
export const logoutApi = async (userId: string): Promise<LogoutResponseModel> => {
  try {
    const raw: LogoutRaw = await authPostJson('/logout', { user_id: userId });
    return new LogoutResponseModel(raw);
  } catch (err) {
    console.error('logoutApi:', (err as Error).message);
    return new LogoutResponseModel({ status: 0, message: 'Network error. Please try again.', data: null });
  }
};

// ── 6. Address List ───────────────────────────────────────────────────────────
export const addressListApi = async (userId: string): Promise<AddressListResponseModel> => {
  try {
    const raw: AddressListRaw = await authPostJson('/address/list', { user_id: userId });
    return new AddressListResponseModel(raw);
  } catch (err) {
    console.error('addressListApi:', (err as Error).message);
    return new AddressListResponseModel({ status: 0, message: 'Network error.', data: [] });
  }
};

// ── 7. Save Address ───────────────────────────────────────────────────────────
export interface SaveAddressPayload {
  user_id     : string;
  door_no     : string;
  location    : string;
  landmark    : string;
  latitude    : string;
  longitude   : string;
  address_type: string;
  zip_code    : string;
  is_default ?: number;
}

export const saveAddressApi = async (payload: SaveAddressPayload): Promise<AddressMutateResponseModel> => {
  try {
    const raw: AddressMutateRaw = await authPostJson('/address/save', payload as unknown as Record<string, unknown>);
    return new AddressMutateResponseModel(raw);
  } catch (err) {
    console.error('saveAddressApi:', (err as Error).message);
    return new AddressMutateResponseModel({ status: 0, message: 'Network error.', data: null as unknown as import('./models/authModel').AddressRaw });
  }
};

// ── 8. Update Address ─────────────────────────────────────────────────────────
export interface UpdateAddressPayload extends SaveAddressPayload {
  address_id: string;
}

export const updateAddressApi = async (payload: UpdateAddressPayload): Promise<AddressMutateResponseModel> => {
  try {
    const raw: AddressMutateRaw = await authPostJson('/address/update', payload as unknown as Record<string, unknown>);
    return new AddressMutateResponseModel(raw);
  } catch (err) {
    console.error('updateAddressApi:', (err as Error).message);
    return new AddressMutateResponseModel({ status: 0, message: 'Network error.', data: null as unknown as import('./models/authModel').AddressRaw });
  }
};

// ── 9. Set Default Address ────────────────────────────────────────────────────
export const setDefaultAddressApi = async (
  addr: import('./models/authModel').AddressItem
): Promise<AddressMutateResponseModel> => {
  try {
    const raw: AddressMutateRaw = await authPostJson('/default-address', {
      user_id   : String(addr.userId),
      address_id: String(addr.id),
    });
    return new AddressMutateResponseModel(raw);
  } catch (err) {
    console.error('setDefaultAddressApi:', (err as Error).message);
    return new AddressMutateResponseModel({ status: 0, message: 'Network error.', data: null as unknown as import('./models/authModel').AddressRaw });
  }
};

// ── 10. Address Types — POST (server only accepts POST despite docs) ──────────
export const addressTypesApi = async (): Promise<AddressTypesResponseModel> => {
  try {
    const raw: AddressTypesRaw = await postJson('/address-types', {});
    return new AddressTypesResponseModel(raw);
  } catch (err) {
    console.error('addressTypesApi:', (err as Error).message);
    return new AddressTypesResponseModel({ status: 0, message: 'Network error.', data: [] });
  }
};

// ── 11. Countries — GET ───────────────────────────────────────────────────────
export interface CountryItem {
  id          : number;
  code        : string;
  name        : string;
  phonecode   : string;
  country_flag: string;
}

export interface CountriesRaw {
  status : number;
  message: string;
  data   : CountryItem[];
}

export class CountriesResponseModel {
  status   : number;
  message  : string;
  countries: CountryItem[];

  constructor(raw: CountriesRaw) {
    this.status    = raw?.status  ?? 0;
    this.message   = raw?.message ?? '';
    this.countries = raw?.data    ?? [];
  }
  get isSuccess(): boolean { return this.status === 1; }
}

export const countriesApi = async (): Promise<CountriesResponseModel> => {
  try {
    const raw: CountriesRaw = await getJson('/countries');
    return new CountriesResponseModel(raw);
  } catch (err) {
    console.error('countriesApi:', (err as Error).message);
    return new CountriesResponseModel({ status: 0, message: 'Network error.', data: [] });
  }
};


// ── 12. Language List ─────────────────────────────────────────────────────────
export const languageListApi = async (): Promise<LanguagesResponseModel> => {
  try {
    const raw: LanguagesRaw = await getJson('/language-list'); // ← authPostJson → getJson (server only accepts GET)
    return new LanguagesResponseModel(raw);
  } catch (err) {
    console.error('languageListApi:', (err as Error).message);
    return new LanguagesResponseModel({ status: 0, message: 'Network error.', data: [] });
  }
};

// ── 13. Get Language Data ─────────────────────────────────────────────────────
export const languageDataApi = async (langId: number): Promise<LanguageDataResponseModel> => {
  try {
    const raw: LanguageDataRaw = await postJson('/language', { lang_id: langId }); // ← authPostJson → postJson (no auth needed, just lang_id)
    return new LanguageDataResponseModel(raw);
  } catch (err) {
    console.error('languageDataApi:', (err as Error).message);
    return new LanguageDataResponseModel({ status: 0, message: 'Network error.', data: {} });
  }
};




// ── 14. Admin Contact — POST ──────────────────────────────────────────────────
export const adminContactApi = async (): Promise<AdminContactResponseModel> => {
  try {
    const raw: AdminContactRaw = await postJson('/admin-contact', {});
    return new AdminContactResponseModel(raw);
  } catch (err) {
    console.error('adminContactApi:', (err as Error).message);
    return new AdminContactResponseModel({ status: 0, message: 'Network error.' });
  }
};
 
// ── 15. Complaint Types — POST ────────────────────────────────────────────────
export const complaintTypesApi = async (): Promise<ComplaintTypesResponseModel> => {
  try {
    const raw: ComplaintTypesRaw = await postJson('/complaint-types', {});
    return new ComplaintTypesResponseModel(raw);
  } catch (err) {
    console.error('complaintTypesApi:', (err as Error).message);
    return new ComplaintTypesResponseModel({ status: 0, message: 'Network error.', data: [] });
  }
};
 
// ── 16. Create Complaint — POST (auth) ────────────────────────────────────────
export interface CreateComplaintPayload {
  user_id     : string;
  complaint_id: string;
  description : string;
}
 
export const createComplaintApi = async (
  payload: CreateComplaintPayload
): Promise<CreateComplaintResponseModel> => {
  try {
    const raw: CreateComplaintRaw = await authPostJson(
      '/complaint/create',
      payload as unknown as Record<string, unknown>
    );
    return new CreateComplaintResponseModel(raw);
  } catch (err) {
    console.error('createComplaintApi:', (err as Error).message);
    return new CreateComplaintResponseModel({ status: 0, message: 'Network error.' });
  }
};


// ── User Info types (inline — not in authModel) ───────────────────────────────
interface UserInfoRaw {
  status : number;
  message: string;
  data  ?: {
    user   ?: Record<string, unknown>;
    address?: Record<string, unknown>;
  };
}

class UserInfoResponseModel {
  status : number;
  message: string;
  data   : { user: Record<string, unknown>; address: Record<string, unknown> };

  constructor(raw: UserInfoRaw) {
    this.status  = raw?.status  ?? 0;
    this.message = raw?.message ?? '';
    this.data    = {
      user   : (raw?.data?.user    ?? {}) as Record<string, unknown>,
      address: (raw?.data?.address ?? {}) as Record<string, unknown>,
    };
  }
  get isSuccess(): boolean { return this.status === 1; }
}

// ── 17. Get User Info ─────────────────────────────────────────────────────────
export const getUserInfoApi = async (userId: string): Promise<UserInfoResponseModel> => {
  try {
    const raw: UserInfoRaw = await authPostJson('/user-info', { user_id: userId }) as UserInfoRaw;
    return new UserInfoResponseModel(raw);
  } catch (err) {
    console.error('getUserInfoApi:', (err as Error).message);
    return new UserInfoResponseModel({ status: 0, message: 'Network error. Please try again.' });
  }
};