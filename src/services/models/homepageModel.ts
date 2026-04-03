// ─── Homepage Response Models ─────────────────────────────────────────────────

// ── Raw API shapes ────────────────────────────────────────────────────────────
export interface SlideRaw {
  id         : number;
  title      : string;
  description: string;
  image      : string;
  position   : number;
}

export interface CategoryRaw {
  id   : number;
  name : string;
  image: string;
}

export interface PopularServiceRaw {
  category_id   : number;
  category_name : string;
  category_image: string;
  overall_rating: string;
  total_reviews : number;
}

// ── /webhomepage raw shape ────────────────────────────────────────────────────
export interface HomepageRaw {
  status : number;
  message: string;
  data   : {
    slides          : SlideRaw[];
    categories      : CategoryRaw[];
    popular_service ?: PopularServiceRaw[];
  };
}

// ── /searchcategory raw shape ─────────────────────────────────────────────────
export interface CategoryListRaw {
  status : number;
  message: string;
  data   : CategoryRaw[];
}

// ── /categorycheck raw shapes ─────────────────────────────────────────────────
export interface CategoryCheckPayload {
  user_id          : number | string;
  category_id      : number;
  type_of_works_id : number;
  property_type_id : number;
  floor_sizing_id  : number;
}

export interface CategoryCheckDataRaw {
  type_of_work : {
    id         : number;
    category_id: number;
    name       : string;
    position   : number;
    status     : string;
    created_at : string;
    updated_at : string;
  };
  property_type: {
    id         : number;
    category_id: number;
    name       : string;
    position   : number;
    status     : string;
    created_at : string;
    updated_at : string;
  };
  floor_sizing : {
    id         : number;
    category_id: number;
    sizings    : string;
    status     : string;
    created_at : string;
    updated_at : string;
  };
}

export interface CategoryCheckRaw {
  status : number;
  message: string;
  data  ?: CategoryCheckDataRaw;
}

// ── Bookings (kept for use elsewhere) ────────────────────────────────────────
export interface BookingRaw {
  id        : number;
  booking_id: string;
  date      : string | null;
  pick_time : string | null;
  status    : string;
}

export interface BookingListRaw {
  status : number;
  message: string;
  data   : BookingRaw[];
}

// ── Domain models ─────────────────────────────────────────────────────────────
export interface SlideItem {
  id         : number;
  title      : string;
  description: string;
  image      : string;
  position   : number;
}

export interface CategoryItem {
  id   : number;
  name : string;
  image: string;
}

export interface PopularServiceItem {
  categoryId   : number;
  categoryName : string;
  categoryImage: string;
  overallRating: number;
  totalReviews : number;
}

export interface BookingItem {
  id       : number;
  bookingId: string;
  date     : string | null;
  pickTime : string | null;
  status   : string;
}

export interface CategoryCheckDetailItem {
  id        : number;
  categoryId: number;
  name      : string;
  status    : string;
}

export interface CategoryCheckSizingItem {
  id        : number;
  categoryId: number;
  sizings   : string;
  status    : string;
}

// ── Response model classes ────────────────────────────────────────────────────
export class HomepageResponseModel {
  status         : number;
  message        : string;
  slides         : SlideItem[];
  categories     : CategoryItem[];
  popularServices: PopularServiceItem[];

  constructor(raw: HomepageRaw) {
    this.status  = raw?.status  ?? 0;
    this.message = raw?.message ?? '';

    this.slides = (raw?.data?.slides ?? []).map((s): SlideItem => ({
      id         : s.id,
      title      : s.title       ?? '',
      description: s.description ?? '',
      image      : s.image       ?? '',
      position   : s.position    ?? 0,
    }));

    this.categories = (raw?.data?.categories ?? []).map((c): CategoryItem => ({
      id   : c.id,
      name : c.name  ?? '',
      image: c.image ?? '',
    }));

    this.popularServices = (raw?.data?.popular_service ?? []).map((s): PopularServiceItem => ({
      categoryId   : s.category_id,
      categoryName : s.category_name  ?? '',
      categoryImage: s.category_image ?? '',
      overallRating: parseFloat(s.overall_rating) || 0,
      totalReviews : s.total_reviews  ?? 0,
    }));
  }
  get isSuccess(): boolean { return this.status === 1; }
}

export class CategoryListResponseModel {
  status    : number;
  message   : string;
  categories: CategoryItem[];

  constructor(raw: CategoryListRaw) {
    this.status  = raw?.status  ?? 0;
    this.message = raw?.message ?? '';
    this.categories = (raw?.data ?? []).map((c): CategoryItem => ({
      id   : c.id,
      name : c.name  ?? '',
      image: c.image ?? '',
    }));
  }
  get isSuccess(): boolean { return this.status === 1; }
}

export class PopularServiceListResponseModel {
  status  : number;
  message : string;
  services: PopularServiceItem[];

  constructor(services: PopularServiceItem[], status = 1, message = 'OK') {
    this.status   = status;
    this.message  = message;
    this.services = services;
  }
  get isSuccess(): boolean { return this.status === 1; }
}

export class BookingListResponseModel {
  status  : number;
  message : string;
  bookings: BookingItem[];

  constructor(raw: BookingListRaw) {
    this.status   = raw?.status  ?? 0;
    this.message  = raw?.message ?? '';
    this.bookings = (raw?.data ?? []).map((b): BookingItem => ({
      id       : b.id,
      bookingId: b.booking_id ?? '',
      date     : b.date      ?? null,
      pickTime : b.pick_time ?? null,
      status   : b.status    ?? '',
    }));
  }
  get isSuccess(): boolean { return this.status === 1; }
}

export class CategoryCheckResponseModel {
  status      : number;
  message     : string;
  isAvailable : boolean;
  typeOfWork  ?: CategoryCheckDetailItem;
  propertyType?: CategoryCheckDetailItem;
  floorSizing ?: CategoryCheckSizingItem;

  constructor(raw: CategoryCheckRaw) {
    this.status      = raw?.status  ?? 0;
    this.message     = raw?.message ?? '';
    this.isAvailable = raw?.status  === 1;

    if (raw?.data) {
      this.typeOfWork = {
        id        : raw.data.type_of_work.id,
        categoryId: raw.data.type_of_work.category_id,
        name      : raw.data.type_of_work.name   ?? '',
        status    : raw.data.type_of_work.status  ?? '',
      };
      this.propertyType = {
        id        : raw.data.property_type.id,
        categoryId: raw.data.property_type.category_id,
        name      : raw.data.property_type.name   ?? '',
        status    : raw.data.property_type.status  ?? '',
      };
      this.floorSizing = {
        id        : raw.data.floor_sizing.id,
        categoryId: raw.data.floor_sizing.category_id,
        sizings   : raw.data.floor_sizing.sizings ?? '',
        status    : raw.data.floor_sizing.status  ?? '',
      };
    }
  }
  get isSuccess(): boolean { return this.status === 1; }
}

// ── Notification ──────────────────────────────────────────────────────────────
export interface NotificationItemRaw {
  id        : number;
  title     : string;
  message   : string;
  type      : string;
  is_read   : number;
  created_at: string;
}

export interface NotificationListRaw {
  status     : number;
  message    : string;
  total_count: number;
  data       : NotificationItemRaw[];
}

export interface NotificationItem {
  id       : number;
  title    : string;
  message  : string;
  type     : string;
  isRead   : boolean;
  createdAt: string;
}

export class NotificationListResponseModel {
  status       : number;
  message      : string;
  totalCount   : number;
  notifications: NotificationItem[];

  constructor(raw: NotificationListRaw) {
    this.status      = raw?.status      ?? 0;
    this.message     = raw?.message     ?? '';
    this.totalCount  = raw?.total_count ?? 0;
    this.notifications = (raw?.data ?? []).map((n): NotificationItem => ({
      id       : n.id,
      title    : n.title      ?? '',
      message  : n.message    ?? '',
      type     : n.type       ?? '',
      isRead   : n.is_read    === 1,
      createdAt: n.created_at ?? '',
    }));
  }
  get isSuccess(): boolean  { return this.status === 1; }
  get unreadCount(): number { return this.notifications.filter(n => !n.isRead).length; }
}