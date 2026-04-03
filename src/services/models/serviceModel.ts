// ─── Service Search / Popular Services Models ────────────────────────────────

// ── Raw API shape ─────────────────────────────────────────────────────────────
// POST /popularservices
// Body    : { user_id: string, page_no: number, search: string }
// Response: { status, message, data: PopularServiceRaw[] }

export interface PopularServiceRaw {
  category_id   : number;
  category_name : string;
  category_image: string;
  overall_rating: number;
  total_reviews : number;
}

export interface PopularServicesRaw {
  status : number;
  message: string;
  data   : PopularServiceRaw[];
}

// ── Domain model ──────────────────────────────────────────────────────────────

export interface PopularServiceItem {
  categoryId   : number;
  categoryName : string;
  categoryImage: string;
  overallRating: number;
  totalReviews : number;
}

// ── Payload ───────────────────────────────────────────────────────────────────

export interface PopularServicesPayload {
  userId  : string;
  pageNo  : number;   // 0-based
  search  : string;
}

// ── Response model ────────────────────────────────────────────────────────────

export class PopularServicesResponseModel {
  status  : number;
  message : string;
  services: PopularServiceItem[];

  constructor(raw: PopularServicesRaw) {
    this.status   = raw?.status  ?? 0;
    this.message  = raw?.message ?? '';
    this.services = (raw?.data ?? []).map((s): PopularServiceItem => ({
      categoryId   : s.category_id,
      categoryName : s.category_name  ?? '',
      categoryImage: s.category_image ?? '',
      overallRating: s.overall_rating ?? 0,
      totalReviews : s.total_reviews  ?? 0,
    }));
  }

  get isSuccess(): boolean { return this.status === 1; }
}