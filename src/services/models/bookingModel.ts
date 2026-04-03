// ─── Booking Flow Response Models ────────────────────────────────────────────

// ── Raw API shapes ────────────────────────────────────────────────────────────

export interface TypeOfWorkRaw {
  id      : number;
  name    : string;
  position: number;
}

export interface FloorSizingRaw {
  id      : number;
  name   ?: string;
  sizings?: string;
}

export interface PropertyTypeRaw {
  id  : number;
  name: string;
}

export interface CategoryDataRaw {
  status : number;
  message: string;
  data   : {
    type_of_work  : TypeOfWorkRaw[];
    floor_sizing  : FloorSizingRaw[];
    property_types: PropertyTypeRaw[];
  };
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

export interface AddressListRaw {
  status : number;
  message: string;
  data   : AddressRaw[];
}

export interface SubmitRequestRaw {
  status    : number;
  message   : string;
  request_id: number;
}

export interface UpdatePickTimeRaw {
  status : number;
  message: string;
}

// ── Domain models ─────────────────────────────────────────────────────────────

export interface TypeOfWorkItem {
  id      : number;
  name    : string;
  position: number;
}

export interface FloorSizingItem {
  id  : number;
  name: string;
}

export interface PropertyTypeItem {
  id  : number;
  name: string;
}

export interface CategoryDataItem {
  typeOfWork   : TypeOfWorkItem[];
  floorSizing  : FloorSizingItem[];
  propertyTypes: PropertyTypeItem[];
}

export interface BookingAddressItem {
  id         : number;
  userId     : number;
  doorNo     : string;
  location   : string;
  landmark   : string;
  latitude   : string;
  longitude  : string;
  addressType: string;
  zipCode    : string;
  status     : string;
  isDefault  : boolean;
  createdAt  : string;
  updatedAt  : string;
}

// ── Response model classes ────────────────────────────────────────────────────

export class CategoryDataResponseModel {
  status : number;
  message: string;
  data   : CategoryDataItem;

  constructor(raw: CategoryDataRaw) {
    this.status  = raw?.status  ?? 0;
    this.message = raw?.message ?? '';
    const d      = raw?.data ?? { type_of_work: [], floor_sizing: [], property_types: [] };

    this.data = {
      typeOfWork: (d.type_of_work ?? []).map((t): TypeOfWorkItem => ({
        id      : t.id,
        name    : t.name     ?? '',
        position: t.position ?? 0,
      })),
      floorSizing: (d.floor_sizing ?? []).map((f): FloorSizingItem => ({
        id  : f.id,
        name: f.sizings ?? f.name ?? '',
      })),
      propertyTypes: (d.property_types ?? []).map((p): PropertyTypeItem => ({
        id  : p.id,
        name: p.name ?? '',
      })),
    };
  }
  get isSuccess(): boolean { return this.status === 1; }
}

export class AddressListResponseModel {
  status   : number;
  message  : string;
  addresses: BookingAddressItem[];

  constructor(raw: AddressListRaw) {
    this.status    = raw?.status  ?? 0;
    this.message   = raw?.message ?? '';
    this.addresses = (raw?.data ?? []).map((a): BookingAddressItem => ({
      id         : a.id,
      userId     : a.user_id,
      doorNo     : a.door_no      ?? '',
      location   : a.location     ?? '',
      landmark   : a.landmark     ?? '',
      latitude   : a.latitude     ?? '',
      longitude  : a.longitude    ?? '',
      addressType: a.address_type ?? '',
      zipCode    : a.zip_code     ?? '',
      status     : a.status       ?? '',
      isDefault  : a.is_default   === 1,
      createdAt  : a.created_at   ?? '',
      updatedAt  : a.updated_at   ?? '',
    }));
  }
  get isSuccess(): boolean { return this.status === 1; }
}

export class SubmitRequestResponseModel {
  status   : number;
  message  : string;
  requestId: number;

  constructor(raw: SubmitRequestRaw) {
    this.status    = raw?.status     ?? 0;
    this.message   = raw?.message    ?? '';
    this.requestId = raw?.request_id ?? 0;
  }
  get isSuccess(): boolean { return this.status === 1; }
}

export class UpdatePickTimeResponseModel {
  status : number;
  message: string;

  constructor(raw: UpdatePickTimeRaw) {
    this.status  = raw?.status  ?? 0;
    this.message = raw?.message ?? '';
  }
  get isSuccess(): boolean { return this.status === 1; }
}

// ── Payload types ─────────────────────────────────────────────────────────────

export interface SubmitRequestPayload {
  categoryId     : string;
  userId         : string;
  // Location fields — replaces addressId
  location       : string;
  latitude       : string;
  longitude      : string;
  typeOfWorksId  : string;
  propertyTypeId : string;
  floorSizingId  : string;
  notes          : string;
  referenceImages: File[];
}

export interface UpdatePickTimePayload {
  requestId : number;
  pickTimeId: number;
  userId    : string;
  date      : string;
}

// ── Pick Time ─────────────────────────────────────────────────────────────────

export interface PickTimeRaw {
  id  : number;
  time: string;
}

export interface TimeDataRaw {
  status : number;
  message: string;
  data   : {
    pick_times: PickTimeRaw[];
  };
}

export interface PickTimeItem {
  id  : number;
  time: string;
}

export class TimeDataResponseModel {
  status   : number;
  message  : string;
  pickTimes: PickTimeItem[];

  constructor(raw: TimeDataRaw) {
    this.status    = raw?.status  ?? 0;
    this.message   = raw?.message ?? '';
    this.pickTimes = (raw?.data?.pick_times ?? []).map((t): PickTimeItem => ({
      id  : t.id,
      time: t.time ?? '',
    }));
  }
  get isSuccess(): boolean { return this.status === 1; }
}

// ── Service Detail ────────────────────────────────────────────────────────────

export interface ServiceDetailRaw {
  status : number;
  message: string;
  data   : {
    id                  : number;
    booking_id          : string;
    user_id             : number;
    category_id         : number;
    category_name       : string;
    category_image      : string;
    type_of_works_id    : number;
    type_of_work        : string;
    property_type_id    : number;
    property_type       : string;
    floor_sizing_id     : number;
    floor_size          : string;
    pick_time_id        : number | null;
    pick_time           : string | null;
    notes               : string | null;
    status              : string;
    datetime            : string | null;
    review_status       : number;
    reference_image     : string[] | string | null;
    created_at          : string;
    service_provider_id?: number;
    provider_name      ?: string;
    provider_image     ?: string;
    provider_rating    ?: string;
    provider_reviews   ?: number;
    provider_mobile    ?: string;
    provider_email     ?: string;
    address_id         ?: number;
    door_no            ?: string;
    location           ?: string;
    landmark           ?: string;
    latitude           ?: string;
    longitude          ?: string;
    zip_code           ?: string;
    address_type       ?: string;
  };
}

export interface ServiceDetailItem {
  id                : number;
  bookingId         : string;
  userId            : number;
  categoryId        : number;
  categoryName      : string;
  categoryImage     : string;
  typeOfWorksId     : number;
  typeOfWork        : string;
  propertyTypeId    : number;
  propertyType      : string;
  floorSizingId     : number;
  floorSize         : string;
  pickTimeId        : number | null;
  pickTime          : string | null;
  notes             : string | null;
  status            : string;
  datetime          : string | null;
  reviewStatus      : number;
  referenceImages   : string[];
  createdAt         : string;
  providerName      : string | null;
  providerImage     : string | null;
  providerRating    : string | null;
  providerReviews   : number | null;
  providerMobile    : string | null;
  providerEmail     : string | null;
  addressId         : number | null;
  doorNo            : string | null;
  location          : string | null;
  landmark          : string | null;
  latitude          : string | null;
  longitude         : string | null;
  zipCode           : string | null;
  addressType       : string | null;
}

export class ServiceDetailResponseModel {
  status : number;
  message: string;
  data   : ServiceDetailItem | null;

  constructor(raw: ServiceDetailRaw) {
    this.status  = raw?.status  ?? 0;
    this.message = raw?.message ?? '';
    const d      = raw?.data;

    const normaliseImages = (ref: string[] | string | null | undefined): string[] => {
      if (!ref) return [];
      if (Array.isArray(ref)) return ref.filter(Boolean);
      return [ref];
    };

    this.data = d ? {
      id             : d.id,
      bookingId      : d.booking_id          ?? '',
      userId         : d.user_id,
      categoryId     : d.category_id,
      categoryName   : d.category_name       ?? '',
      categoryImage  : d.category_image      ?? '',
      typeOfWorksId  : d.type_of_works_id,
      typeOfWork     : d.type_of_work        ?? '',
      propertyTypeId : d.property_type_id,
      propertyType   : d.property_type       ?? '',
      floorSizingId  : d.floor_sizing_id,
      floorSize      : d.floor_size          ?? '',
      pickTimeId     : d.pick_time_id        ?? null,
      pickTime       : d.pick_time           ?? null,
      notes          : d.notes              ?? null,
      status         : d.status             ?? '',
      datetime       : d.datetime           ?? null,
      reviewStatus   : d.review_status      ?? 0,
      referenceImages: normaliseImages(d.reference_image),
      createdAt      : d.created_at         ?? '',
      providerName   : d.provider_name      ?? null,
      providerImage  : d.provider_image     ?? null,
      providerRating : d.provider_rating    ?? null,
      providerReviews: d.provider_reviews   ?? null,
      providerMobile : d.provider_mobile    ?? null,
      providerEmail  : d.provider_email     ?? null,
      addressId      : d.address_id         ?? null,
      doorNo         : d.door_no            ?? null,
      location       : d.location           ?? null,
      landmark       : d.landmark           ?? null,
      latitude       : d.latitude           ?? null,
      longitude      : d.longitude          ?? null,
      zipCode        : d.zip_code           ?? null,
      addressType    : d.address_type       ?? null,
    } : null;
  }
  get isSuccess(): boolean { return this.status === 1; }
}

// ── Service List ──────────────────────────────────────────────────────────────

export interface ServiceListItemRaw {
  id        : number;
  booking_id: string;
  date      : string | null;
  pick_time : string | null;
  status    : string;
}

export interface ServiceListRaw {
  status : number;
  message: string;
  data   : ServiceListItemRaw[];
}

export interface ServiceListItem {
  id       : number;
  bookingId: string;
  date     : string | null;
  pickTime : string | null;
  status   : string;
}

export class ServiceListResponseModel {
  status  : number;
  message : string;
  services: ServiceListItem[];

  constructor(raw: ServiceListRaw) {
    this.status   = raw?.status  ?? 0;
    this.message  = raw?.message ?? '';
    this.services = (raw?.data ?? []).map((s): ServiceListItem => ({
      id       : s.id,
      bookingId: s.booking_id ?? '',
      date     : s.date       ?? null,
      pickTime : s.pick_time  ?? null,
      status   : s.status     ?? '',
    }));
  }
  get isSuccess(): boolean { return this.status === 1; }
}

// ── Rating ────────────────────────────────────────────────────────────────────

export interface RatingRaw {
  status : number;
  message: string;
  data  ?: {
    user_id     : number;
    service_id  : number;
    stars       : number;
    description : string;
    is_submitted: number;
  };
}

export interface RatingPayload {
  userId     : string;
  serviceId  : number;
  stars      : number;
  description: string;
}

export class RatingResponseModel {
  status     : number;
  message    : string;
  isSubmitted: boolean;

  constructor(raw: RatingRaw) {
    this.status      = raw?.status              ?? 0;
    this.message     = raw?.message             ?? '';
    this.isSubmitted = (raw?.data?.is_submitted ?? 0) === 1;
  }
  get isSuccess(): boolean { return this.status === 1; }
}