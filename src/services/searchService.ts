import {
  PopularServicesResponseModel,
  type PopularServicesRaw,
  type PopularServicesPayload,
} from './models/serviceModel';

const BASE_URL = 'http://18.188.82.54/zolvo/api';

const getToken = (): string =>
  (typeof window !== 'undefined'
    ? localStorage.getItem('auth_token') || sessionStorage.getItem('auth_token')
    : '') ?? '';

// ── Search / fetch popular services ──────────────────────────────────────────
// Used by the Header search bar to power the live-search dropdown.
// Pass an empty string for `search` to fetch all popular services.
export const searchPopularServicesService = async (
  payload: PopularServicesPayload
): Promise<PopularServicesResponseModel> => {
  try {
    const response = await fetch(`${BASE_URL}/popularservices`, {
      method : 'POST',
      headers: {
        'Content-Type' : 'application/json',
        'Authorization': getToken(),
      },
      body: JSON.stringify({
        user_id: payload.userId,
        page_no: payload.pageNo,
        search : payload.search,
      }),
    });

    const ct = response.headers.get('content-type') ?? '';
    if (!ct.includes('application/json'))
      throw new Error(`Server returned ${response.status} at /popularservices — expected JSON`);

    const raw = (await response.json()) as PopularServicesRaw;
    return new PopularServicesResponseModel(raw);
  } catch (err) {
    console.error('searchPopularServicesService:', (err as Error).message);
    return new PopularServicesResponseModel({
      status : 0,
      message: 'Network error. Please try again.',
      data   : [],
    });
  }
};