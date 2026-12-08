import 'dotenv/config'

export const PARCELS_ENDPOINT_V2 = '/api/v2/parcels'
export const PARCEL_SUPPLEMENTS_ENDPOINT_V2 = '/api/v2/parcels/supplements'
export const PAYMENTS_ENDPOINT_V2 = '/api/v2/payments/calculate'
export const APPLICATION_VALIDATIONS_ENDPOINT_V2 =
  '/api/v2/application/validate'
export const CM_APPLICATION_VALIDATION_RUN_ENDPOINT =
  '/case-management-adapter/application/validation-run'
export const CM_APPLICATION_VALIDATION_RERUN_ENDPOINT =
  '/case-management-adapter/application/validation-run/rerun'
export const WMP_VALIDATIONS_ENDPOINT = '/api/v1/wmp/validate'
export const WMP_PAYMENTS_ENDPOINT = '/api/v1/wmp/payments/calculate'
export const WMP_PAYMENTS_CALCULATE_BY_TOTAL_AREA_ENDPOINT =
  '/api/v1/wmp/payments/calculate-by-total-area'
export const PARCEL_TILES_ENDPOINT_V1 = (z, x, y) =>
  `/api/v1/parcel-tiles/${z}/${x}/${y}`
export const PARCEL_TILES_LOCATE_ENDPOINT_V1 = '/api/v1/parcel-tiles/locate'

const environment = `${process.env.ENVIRONMENT || ''}`
  .trim()
  .toLowerCase()
  .replace(/-/g, '_')

const environmentBearerToken =
  process.env[`${environment}_BEARER_TOKEN`] ||
  process.env[`BEARER_TOKEN_${environment.toUpperCase()}`]

const environmentApiKey =
  process.env[`${environment}_API_KEY`] ||
  process.env[`API_KEY_${environment.toUpperCase()}`]

export const BEARER_TOKEN = environmentBearerToken || process.env.BEARER_TOKEN
export const API_KEY = environmentApiKey || process.env.API_KEY
export const DAL_TEST_TOKEN = process.env.DAL_Test_Token || 'testToken'
export const DAL_TEST_USER = process.env.DAL_TEST_USER
