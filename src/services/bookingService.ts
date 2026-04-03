import {
  CategoryDataResponseModel,
  AddressListResponseModel,
  SubmitRequestResponseModel,
  UpdatePickTimeResponseModel,
  TimeDataResponseModel,
  ServiceDetailResponseModel,
  ServiceListResponseModel,
  RatingResponseModel,
  type ServiceDetailRaw,
  type ServiceListRaw,
  type CategoryDataRaw,
  type AddressListRaw,
  type SubmitRequestRaw,
  type UpdatePickTimeRaw,
  type SubmitRequestPayload,
  type UpdatePickTimePayload,
  type TimeDataRaw,
  type RatingRaw,
  type RatingPayload,
} from './models/bookingModel';

const BASE_URL = 'http://18.188.82.54/zolvo/api';

// ── Helpers ───────────────────────────────────────────────────────────────────

const getToken = (): string =>
  (typeof window !== 'undefined'
    ? localStorage.getItem('auth_token') || sessionStorage.getItem('auth_token')
    : '') ?? '';

const authPostJson = async (
  endpoint: string,
  body    : Record<string, unknown>
): Promise<unknown> => {
  const response = await fetch(`${BASE_URL}${endpoint}`, {
    method : 'POST',
    headers: {
      'Content-Type' : 'application/json',
      'Authorization': getToken(),
    },
    body: JSON.stringify(body),
  });
  const ct = response.headers.get('content-type') ?? '';
  if (!ct.includes('application/json'))
    throw new Error(`Server returned ${response.status} at ${endpoint} — expected JSON`);
  return response.json();
};

// ── 1. Fetch category details ─────────────────────────────────────────────────
export const getCategoryDataService = async (
  userId    : string,
  categoryId: string
): Promise<CategoryDataResponseModel> => {
  try {
    const raw = (await authPostJson('/category-data', {
      user_id    : userId,
      category_id: categoryId,
    })) as CategoryDataRaw;
    return new CategoryDataResponseModel(raw);
  } catch (err) {
    console.error('getCategoryDataService:', (err as Error).message);
    return new CategoryDataResponseModel({
      status : 0,
      message: 'Network error. Please try again.',
      data   : { type_of_work: [], floor_sizing: [], property_types: [] },
    });
  }
};

// ── 2. Fetch user's saved addresses ───────────────────────────────────────────
export const getAddressListService = async (
  userId: string
): Promise<AddressListResponseModel> => {
  try {
    const raw = (await authPostJson('/address/list', { user_id: userId })) as AddressListRaw;
    return new AddressListResponseModel(raw);
  } catch (err) {
    console.error('getAddressListService:', (err as Error).message);
    return new AddressListResponseModel({ status: 0, message: 'Network error.', data: [] });
  }
};

// ── 3. Submit service request (JSON) ─────────────────────────────────────────
// API now accepts: category_id, user_id, type_of_works_id, property_type_id,
//                  floor_sizing_id, location, latitude, longitude, notes
// Reference images are sent as a separate multipart call if present, otherwise
// we fall back to a JSON-only request when there are no images.
export const submitRequestService = async (
  payload: SubmitRequestPayload
): Promise<SubmitRequestResponseModel> => {
  try {
    let response: Response;

    if (payload.referenceImages.length > 0) {
      // ── multipart/form-data (images present) ────────────────────────────
      const formData = new FormData();
      formData.append('category_id',      payload.categoryId);
      formData.append('user_id',          payload.userId);
      formData.append('type_of_works_id', payload.typeOfWorksId);
      formData.append('property_type_id', payload.propertyTypeId);
      formData.append('floor_sizing_id',  payload.floorSizingId);
      formData.append('location',         payload.location);
      formData.append('latitude',         payload.latitude);
      formData.append('longitude',        payload.longitude);
      formData.append('notes',            payload.notes);
      payload.referenceImages.forEach(img => formData.append('reference_image[]', img));

      response = await fetch(`${BASE_URL}/submit-request`, {
        method : 'POST',
        headers: { Authorization: getToken() }, // browser sets multipart boundary
        body   : formData,
      });
    } else {
      // ── application/json (no images) ────────────────────────────────────
      response = await fetch(`${BASE_URL}/submit-request`, {
        method : 'POST',
        headers: {
          'Content-Type' : 'application/json',
          'Authorization': getToken(),
        },
        body: JSON.stringify({
          category_id      : Number(payload.categoryId),
          user_id          : Number(payload.userId),
          type_of_works_id : Number(payload.typeOfWorksId) || 0,
          property_type_id : Number(payload.propertyTypeId) || 0,
          floor_sizing_id  : Number(payload.floorSizingId) || 0,
          location         : payload.location,
          latitude         : payload.latitude,
          longitude        : payload.longitude,
          notes            : payload.notes,
        }),
      });
    }

    const ct = response.headers.get('content-type') ?? '';
    if (!ct.includes('application/json'))
      throw new Error(`Server returned ${response.status} at /submit-request — expected JSON`);

    const raw = (await response.json()) as SubmitRequestRaw;
    return new SubmitRequestResponseModel(raw);
  } catch (err) {
    console.error('submitRequestService:', (err as Error).message);
    return new SubmitRequestResponseModel({
      status    : 0,
      message   : 'Network error. Please try again.',
      request_id: 0,
    });
  }
};

// ── 4. Update pick time ───────────────────────────────────────────────────────
export const updatePickTimeService = async (
  payload: UpdatePickTimePayload
): Promise<UpdatePickTimeResponseModel> => {
  try {
    const raw = (await authPostJson('/update-pick-time', {
      request_id  : payload.requestId,
      pick_time_id: payload.pickTimeId,
      user_id     : payload.userId,
      date        : payload.date,
    })) as UpdatePickTimeRaw;
    return new UpdatePickTimeResponseModel(raw);
  } catch (err) {
    console.error('updatePickTimeService:', (err as Error).message);
    return new UpdatePickTimeResponseModel({
      status : 0,
      message: 'Network error. Please try again.',
    });
  }
};

// ── 5. Fetch pick times ───────────────────────────────────────────────────────
export const getTimeDataService = async (userId: string): Promise<TimeDataResponseModel> => {
  try {
    const raw = (await authPostJson('/timedata', { user_id: userId })) as TimeDataRaw;
    return new TimeDataResponseModel(raw);
  } catch (err) {
    console.error('getTimeDataService:', (err as Error).message);
    return new TimeDataResponseModel({ status: 0, message: 'Network error.', data: { pick_times: [] } });
  }
};

// ── 6. Fetch service list ─────────────────────────────────────────────────────
export const getServiceListService = async (
  userId: string,
  type  : '1' | '2'
): Promise<ServiceListResponseModel> => {
  try {
    const raw = (await authPostJson('/servicelist', {
      user_id: userId,
      type,
      pag_no : '0',
    })) as ServiceListRaw;
    return new ServiceListResponseModel(raw);
  } catch (err) {
    console.error('getServiceListService:', (err as Error).message);
    return new ServiceListResponseModel({ status: 0, message: 'Network error.', data: [] });
  }
};

// ── 7. Fetch service detail ───────────────────────────────────────────────────
export const getServiceDetailService = async (
  userId   : string,
  requestId: string
): Promise<ServiceDetailResponseModel> => {
  try {
    const raw = (await authPostJson('/service-detail', {
      user_id   : userId,
      request_id: requestId,
    })) as ServiceDetailRaw;
    return new ServiceDetailResponseModel(raw);
  } catch (err) {
    console.error('getServiceDetailService:', (err as Error).message);
    return new ServiceDetailResponseModel({
      status : 0,
      message: 'Network error. Please try again.',
      data   : null as unknown as ServiceDetailRaw['data'],
    });
  }
};

// ── 8. Submit rating ──────────────────────────────────────────────────────────
export const submitRatingService = async (
  payload: RatingPayload
): Promise<RatingResponseModel> => {
  try {
    const raw = (await authPostJson('/rating', {
      user_id    : Number(payload.userId),
      service_id : payload.serviceId,
      stars      : payload.stars,
      description: payload.description,
    })) as RatingRaw;
    return new RatingResponseModel(raw);
  } catch (err) {
    console.error('submitRatingService:', (err as Error).message);
    return new RatingResponseModel({
      status : 0,
      message: 'Network error. Please try again.',
    });
  }
};