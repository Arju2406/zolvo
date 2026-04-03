import {
  HomepageResponseModel,
  CategoryListResponseModel,
  PopularServiceListResponseModel,
  CategoryCheckResponseModel,
  NotificationListResponseModel,
  type HomepageRaw,
  type CategoryListRaw,
  type CategoryCheckRaw,
  type CategoryCheckPayload,
  type NotificationListRaw,
} from './models/homepageModel';

const BASE_URL = 'http://18.188.82.54/zolvo/api';

// ── Authenticated POST (includes Authorization header) ────────────────────────
const authPostJson = async (
  endpoint: string,
  body: Record<string, unknown>
): Promise<unknown> => {
  const token =
    (typeof window !== 'undefined'
      ? localStorage.getItem('auth_token') || sessionStorage.getItem('auth_token')
      : '') ?? '';

  const response = await fetch(`${BASE_URL}${endpoint}`, {
    method : 'POST',
    headers: {
      'Content-Type' : 'application/json',
      'Authorization': token,
    },
    body: JSON.stringify(body),
  });

  const contentType = response.headers.get('content-type') ?? '';
  if (!contentType.includes('application/json'))
    throw new Error(`Server returned ${response.status} at ${endpoint} — expected JSON`);
  return response.json();
};

// ── Unauthenticated POST (public endpoints) ───────────────────────────────────
const postJson = async (
  endpoint: string,
  body: Record<string, unknown>
): Promise<unknown> => {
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

// ── 1. Homepage — /webhomepage (public) ───────────────────────────────────────
export const getHomepageService = async (
  userId?: string
): Promise<HomepageResponseModel> => {
  try {
    const raw = (await postJson('/webhomepage', {
      user_id: userId ?? '',
    })) as HomepageRaw;
    return new HomepageResponseModel(raw);
  } catch (err) {
    console.error('getHomepageService:', (err as Error).message);
    return new HomepageResponseModel({
      status : 0,
      message: 'Network error. Please try again.',
      data   : { slides: [], categories: [], popular_service: [] },
    });
  }
};

// ── 2. Category list — /searchcategory (auth) ─────────────────────────────────
export const getCategoriesService = async (
  userId?: string,
  search = '',
  pagNo  = '0'
): Promise<CategoryListResponseModel> => {
  try {
    const raw = (await authPostJson('/searchcategory', {
      user_id: userId ?? '',
      search,
      pag_no : pagNo,
    })) as CategoryListRaw;
    return new CategoryListResponseModel(raw);
  } catch (err) {
    console.error('getCategoriesService:', (err as Error).message);
    return new CategoryListResponseModel({
      status : 0,
      message: 'Network error.',
      data   : [],
    });
  }
};

// ── 3. Popular services (extracted from homepage data) ────────────────────────
export const getPopularServicesService = async (
  userId?: string
): Promise<PopularServiceListResponseModel> => {
  try {
    const homepage = await getHomepageService(userId);
    if (!homepage.isSuccess) {
      return new PopularServiceListResponseModel([], homepage.status, homepage.message);
    }
    return new PopularServiceListResponseModel(homepage.popularServices, 1, 'OK');
  } catch (err) {
    console.error('getPopularServicesService:', (err as Error).message);
    return new PopularServiceListResponseModel([], 0, 'Network error.');
  }
};

// ── 4. Category availability check — /categorycheck (auth) ────────────────────
// Called in booking-page on Next button click, passing the user's selections.
// Payload: { user_id, category_id, type_of_works_id, property_type_id, floor_sizing_id }
export const categoryCheckService = async (
  payload: CategoryCheckPayload
): Promise<CategoryCheckResponseModel> => {
  try {
    const raw = (await authPostJson('/categorycheck', {
      user_id          : payload.user_id,
      category_id      : payload.category_id,
      type_of_works_id : payload.type_of_works_id,
      property_type_id : payload.property_type_id,
      floor_sizing_id  : payload.floor_sizing_id,
    })) as CategoryCheckRaw;
    return new CategoryCheckResponseModel(raw);
  } catch (err) {
    console.error('categoryCheckService:', (err as Error).message);
    return new CategoryCheckResponseModel({
      status : 0,
      message: 'Network error. Please try again.',
    });
  }
};

// ── 5. Notification list — /notificationList (auth) ───────────────────────────
export const notificationListApi = async (
  userId: string
): Promise<NotificationListResponseModel> => {
  try {
    const raw = (await authPostJson('/notificationList', {
      user_id: userId,
    })) as NotificationListRaw;
    return new NotificationListResponseModel(raw);
  } catch (err) {
    console.error('notificationListApi:', (err as Error).message);
    return new NotificationListResponseModel({
      status     : 0,
      message    : 'Network error.',
      total_count: 0,
      data       : [],
    });
  }
};