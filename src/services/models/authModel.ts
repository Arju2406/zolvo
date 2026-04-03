// ─── Auth Response Models ─────────────────────────────────────────────────────

// ── Login ─────────────────────────────────────────────────────────────────────
export interface LoginRaw {
  status: number;
  message: string;
  data?: { email?: string };
}

export class LoginResponseModel {
  status: number;
  message: string;
  email: string;

  constructor(raw: LoginRaw) {
    this.status  = raw?.status  ?? 0;
    this.message = raw?.message ?? '';
    this.email   = raw?.data?.email ?? '';
  }
  get isSuccess(): boolean { return this.status === 1; }
}

// ── Resend OTP ────────────────────────────────────────────────────────────────
export class ResendOtpResponseModel {
  status: number;
  message: string;
  email: string;

  constructor(raw: LoginRaw) {
    this.status  = raw?.status  ?? 0;
    this.message = raw?.message ?? '';
    this.email   = raw?.data?.email ?? '';
  }
  get isSuccess(): boolean { return this.status === 1; }
}

// ── OTP Verify ────────────────────────────────────────────────────────────────
export interface UserData {
  id: number | null;
  fullName: string;
  email: string;
  mobile: string;
  status: string;
  userType: string;
  step: number;
  userAuthToken: string;
  tokenExpiredAt: string;
  userImage: string | null;
  otpVerify: string;
  acceptTerms: number;
  lastLoginDate: string;
  createdAt: string;
}

export interface OtpVerifyRaw {
  status: number;
  message: string;
  data?: Record<string, unknown>;
}

export class OtpVerifyResponseModel {
  status: number;
  message: string;
  user: UserData;

  constructor(raw: OtpVerifyRaw) {
    this.status  = raw?.status  ?? 0;
    this.message = raw?.message ?? '';
    const d = (raw?.data ?? {}) as Record<string, unknown>;
    this.user = {
      id             : (d.id             as number)  ?? null,
      fullName       : (d.full_name      as string)  ?? '',
      email          : (d.email          as string)  ?? '',
      mobile         : (d.mobile         as string)  ?? '',
      status         : (d.status         as string)  ?? '',
      userType       : (d.user_type      as string)  ?? '',
      step           : (d.step           as number)  ?? 0,
      userAuthToken  : (d.user_auth_token as string) ?? '',
      tokenExpiredAt : (d.token_expired_at as string)?? '',
      userImage      : (d.user_image     as string)  ?? null,
      otpVerify      : (d.otp_verify     as string)  ?? '',
      acceptTerms    : (d.accept_terms_privacy as number) ?? 0,
      lastLoginDate  : (d.last_login_date as string) ?? '',
      createdAt      : (d.created_at     as string)  ?? '',
    };
  }
  get isSuccess(): boolean  { return this.status === 1; }
  get isVerified(): boolean { return this.user.otpVerify === 'VERIFIED'; }
  get isNewUser(): boolean  { return this.user.step === 0; }

  saveToStorage(): void {
    if (typeof window === 'undefined') return;
    // Always wipe first — ensures no stale data from a previous session mixes in
    localStorage.removeItem('auth_token');
    localStorage.removeItem('token_expiry');
    localStorage.removeItem('user');
    localStorage.removeItem('user_id');
    localStorage.setItem('auth_token',   this.user.userAuthToken);
    localStorage.setItem('token_expiry', this.user.tokenExpiredAt);
    localStorage.setItem('user',         JSON.stringify(this.user));
    localStorage.setItem('user_id',      String(this.user.id));
  }
}

// ── Update Profile ────────────────────────────────────────────────────────────
export interface UpdateProfileRaw {
  status: number;
  message: string;
  data?: Record<string, unknown>;
}

export class UpdateProfileResponseModel {
  status: number;
  message: string;
  user: Partial<UserData>;

  constructor(raw: UpdateProfileRaw) {
    this.status  = raw?.status  ?? 0;
    this.message = raw?.message ?? '';
    const d = (raw?.data ?? {}) as Record<string, unknown>;
    this.user = {
      id             : (d.id              as number) ?? null,
      fullName       : (d.full_name       as string) ?? '',
      email          : (d.email           as string) ?? '',
      mobile         : (d.mobile          as string) ?? '',
      status         : (d.status          as string) ?? '',
      userType       : (d.user_type       as string) ?? '',
      step           : (d.step            as number) ?? 1,
      userAuthToken  : (d.user_auth_token as string) ?? '',
      tokenExpiredAt : (d.token_expired_at as string)?? '',
      acceptTerms    : (d.accept_terms_privacy as number) ?? 0,
    };
  }
  get isSuccess(): boolean { return this.status === 1; }

  saveToStorage(): void {
    if (typeof window === 'undefined') return;
    // Only overwrite token if the response actually returned one — 
    // update-profile may not return user_auth_token, so keep the existing one.
    if (this.user.userAuthToken) {
      localStorage.setItem('auth_token',   this.user.userAuthToken);
    }
    if (this.user.tokenExpiredAt) {
      localStorage.setItem('token_expiry', this.user.tokenExpiredAt);
    }
    // Merge with existing user data so we don't lose the token fields
    const existing = JSON.parse(localStorage.getItem('user') ?? '{}');
    localStorage.setItem('user',    JSON.stringify({ ...existing, ...this.user }));
    localStorage.setItem('user_id', String(this.user.id));
  }
}

// ── Logout ────────────────────────────────────────────────────────────────────
export interface LogoutRaw {
  status: number;
  message: string;
  data: null;
}

export class LogoutResponseModel {
  status: number;
  message: string;

  constructor(raw: LogoutRaw) {
    this.status  = raw?.status  ?? 0;
    this.message = raw?.message ?? '';
  }
  get isSuccess(): boolean { return this.status === 1; }

static clearStorage(): void {
  if (typeof window === 'undefined') return;
  localStorage.removeItem('auth_token');
  localStorage.removeItem('token_expiry');
  localStorage.removeItem('user');
  localStorage.removeItem('user_id');
  // ── Clear language data on logout so next user starts fresh ──
  localStorage.removeItem('selected_language_id');
  localStorage.removeItem('selected_language_code');
  localStorage.removeItem('selected_language_name');
  localStorage.removeItem('language_data');
}
}

// ── Address ───────────────────────────────────────────────────────────────────
export interface AddressItem {
  id          : number;
  userId      : number;
  doorNo      : string;
  location    : string;
  landmark    : string;
  latitude    : string;
  longitude   : string;
  addressType : string;
  zipCode     : string;
  status      : string;
  isDefault   : boolean;
  createdAt   : string;
  updatedAt   : string;
}

export interface AddressRaw {
  id          : number;
  user_id     : number;
  door_no     : string;
  location    : string;
  landmark    : string;
  latitude    : string;
  longitude   : string;
  address_type: string;
  zip_code    : string;
  status      : string;
  is_default  : number;
  created_at  : string;
  updated_at  : string;
}

const mapAddressRaw = (d: AddressRaw): AddressItem => ({
  id         : d.id,
  userId     : d.user_id,
  doorNo     : d.door_no,
  location   : d.location,
  landmark   : d.landmark,
  latitude   : d.latitude,
  longitude  : d.longitude,
  addressType: d.address_type,
  zipCode    : d.zip_code,
  status     : d.status,
  isDefault  : d.is_default === 1,
  createdAt  : d.created_at,
  updatedAt  : d.updated_at,
});

export interface AddressListRaw {
  status : number;
  message: string;
  data   : AddressRaw[];
}

export class AddressListResponseModel {
  status   : number;
  message  : string;
  addresses: AddressItem[];

  constructor(raw: AddressListRaw) {
    this.status    = raw?.status  ?? 0;
    this.message   = raw?.message ?? '';
    this.addresses = (raw?.data ?? []).map(mapAddressRaw);
  }
  get isSuccess(): boolean { return this.status === 1; }
}

export interface AddressMutateRaw {
  status : number;
  message: string;
  data   : AddressRaw;
}

export class AddressMutateResponseModel {
  status : number;
  message: string;
  address: AddressItem | null;

  constructor(raw: AddressMutateRaw) {
    this.status  = raw?.status  ?? 0;
    this.message = raw?.message ?? '';
    this.address = raw?.data ? mapAddressRaw(raw.data) : null;
  }
  get isSuccess(): boolean { return this.status === 1; }
}

// ── Address Types ─────────────────────────────────────────────────────────────
export interface AddressTypeItem {
  id          : number;
  addressName : string;
  image       : string;
}

export interface AddressTypesRaw {
  status : number;
  message: string;
  data   : Array<{ id: number; address_name: string; image: string }>;
}

export class AddressTypesResponseModel {
  status : number;
  message: string;
  types  : AddressTypeItem[];

  constructor(raw: AddressTypesRaw) {
    this.status  = raw?.status  ?? 0;
    this.message = raw?.message ?? '';
    this.types   = (raw?.data ?? []).map(item => ({
      id         : item.id,
      addressName: item.address_name,
      image      : item.image,
    }));
  }
  get isSuccess(): boolean { return this.status === 1; }
}


// ── Language ──────────────────────────────────────────────────────────────────
export interface LanguageItem {
  id: number;
  code: string;
  language: string;
}

export interface LanguagesRaw {
  status: number;
  message: string;
  data: LanguageItem[];
}

export class LanguagesResponseModel {
  status: number;
  message: string;
  languages: LanguageItem[];

  constructor(raw: LanguagesRaw) {
    this.status = raw?.status ?? 0;
    this.message = raw?.message ?? '';
    this.languages = raw?.data ?? [];
  }
  get isSuccess(): boolean {
    return this.status === 1;
  }
}

export interface LanguageDataRaw {
  status: number;
  message: string;
  data: Record<string, string>;
}

export class LanguageDataResponseModel {
  status: number;
  message: string;
  data: Record<string, string>;

  constructor(raw: LanguageDataRaw) {
    this.status = raw?.status ?? 0;
    this.message = raw?.message ?? '';
    this.data = raw?.data ?? {};
  }
  get isSuccess(): boolean {
    return this.status === 1;
  }
}



// ── Help & Support ────────────────────────────────────────────────────────────

// ── Admin Contact ─────────────────────────────────────────────────────────────
export interface AdminContactRaw {
  status : number;
  message: string;
  data?: {
    contact_name   ?: string;
    contact_mobile ?: string;
    contact_email  ?: string;
    contact_watsapp?: string;
  };
}

export class AdminContactResponseModel {
  status         : number;
  message        : string;
  contactName    : string;
  contactMobile  : string;
  contactEmail   : string;
  contactWhatsapp: string;

  constructor(raw: AdminContactRaw) {
    this.status          = raw?.status  ?? 0;
    this.message         = raw?.message ?? '';
    const d              = raw?.data ?? {};
    this.contactName     = d.contact_name    ?? '';
    this.contactMobile   = d.contact_mobile  ?? '';
    this.contactEmail    = d.contact_email   ?? '';
    this.contactWhatsapp = d.contact_watsapp ?? '';
  }
  get isSuccess(): boolean { return this.status === 1; }
}

// ── Complaint Types ───────────────────────────────────────────────────────────
export interface ComplaintTypeItem {
  id  : number;
  name: string;
}

export interface ComplaintTypesRaw {
  status : number;
  message: string;
  data   : ComplaintTypeItem[];
}

export class ComplaintTypesResponseModel {
  status: number;
  message: string;
  types  : ComplaintTypeItem[];

  constructor(raw: ComplaintTypesRaw) {
    this.status  = raw?.status  ?? 0;
    this.message = raw?.message ?? '';
    this.types   = raw?.data    ?? [];
  }
  get isSuccess(): boolean { return this.status === 1; }
}

// ── Create Complaint ──────────────────────────────────────────────────────────
export interface CreateComplaintRaw {
  status : number;
  message: string;
  data?: {
    id          ?: number;
    complaint_id?: string;
    description ?: string;
    created_at  ?: string;
    updated_at  ?: string;
  };
}

export class CreateComplaintResponseModel {
  status     : number;
  message    : string;
  id         : number | null;
  complaintId: string;
  description: string;
  createdAt  : string;
  updatedAt  : string;

  constructor(raw: CreateComplaintRaw) {
    this.status      = raw?.status  ?? 0;
    this.message     = raw?.message ?? '';
    const d          = raw?.data ?? {};
    this.id          = d.id           ?? null;
    this.complaintId = d.complaint_id ?? '';
    this.description = d.description  ?? '';
    this.createdAt   = d.created_at   ?? '';
    this.updatedAt   = d.updated_at   ?? '';
  }
  get isSuccess(): boolean { return this.status === 1; }
}


// ─── Add these to the BOTTOM of authModel.ts ─────────────────────────────────

// ── User Info ─────────────────────────────────────────────────────────────────
export interface UserInfoAddressRaw {
  id          : number;
  door_no     : string | null;
  location    : string | null;
  landmark    : string;
  latitude    : string;
  longitude   : string;
  address_type: string;
  zip_code    : string;
  status      : string;
  is_default  : number;
}

export interface UserInfoUserRaw {
  id              : number;
  full_name       : string;
  email           : string;
  mobile          : string;
  user_type       : string;
  user_auth_token : string;
  user_image      : string | null;
}

export interface UserInfoRaw {
  status : number;
  message: string;
  data  ?: {
    balance: number;
    user   : UserInfoUserRaw;
    address: UserInfoAddressRaw;
  };
}

export interface UserInfoItem {
  balance     : number;
  id          : number;
  fullName    : string;
  email       : string;
  mobile      : string;
  userType    : string;
  userAuthToken: string;
  userImage   : string | null;
  address: {
    id         : number;
    doorNo     : string | null;
    location   : string | null;
    landmark   : string;
    latitude   : string;
    longitude  : string;
    addressType: string;
    zipCode    : string;
    status     : string;
    isDefault  : boolean;
  } | null;
}

export class UserInfoResponseModel {
  status : number;
  message: string;
  data   : UserInfoItem | null;

  constructor(raw: UserInfoRaw) {
    this.status  = raw?.status  ?? 0;
    this.message = raw?.message ?? '';
    const d = raw?.data;
    if (!d) { this.data = null; return; }
    const u = d.user;
    const a = d.address;
    this.data = {
      balance      : d.balance          ?? 0,
      id           : u.id,
      fullName     : u.full_name         ?? '',
      email        : u.email             ?? '',
      mobile       : u.mobile            ?? '',
      userType     : u.user_type         ?? '',
      userAuthToken: u.user_auth_token   ?? '',
      userImage    : u.user_image        ?? null,
      address: a ? {
        id         : a.id,
        doorNo     : a.door_no           ?? null,
        location   : a.location          ?? null,
        landmark   : a.landmark          ?? '',
        latitude   : a.latitude          ?? '',
        longitude  : a.longitude         ?? '',
        addressType: a.address_type      ?? '',
        zipCode    : a.zip_code          ?? '',
        status     : a.status            ?? '',
        isDefault  : a.is_default        === 1,
      } : null,
    };
  }
  get isSuccess(): boolean { return this.status === 1; }
}