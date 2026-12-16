import request from 'supertest'
import { runTestsAndRecordResultsForFiles } from '../utils/recordResults.js'
import { debugLog } from '../utils/debugLogger.js'
import { mapSbiForEnvironment } from '../utils/sbiHelper.js'
import {
  PARCELS_ENDPOINT_V2,
  BEARER_TOKEN,
  API_KEY,
  DAL_TEST_TOKEN
} from '../utils/apiEndpoints.js'
import {
  validateStatusCode,
  validateSuccessMessage,
  validateParcelsStructure,
  validateActionCode,
  validateAvailability,
  validateSizeUnit,
  validateSizeValue,
  validateSSSIConsentRequired,
  validateHEFERRequired,
  validateHasSupplements,
  validateErrorMessage,
  validateActionGroups
} from '../utils/parcelsHelper.js'

describe('Parcels V2 endpoint', () => {
  it('Should validate version2 parcels size, actions, SSSI Consent Required and available area taking existing agreements and planned actions into account', async () => {
    const environmentName = `${process.env.ENVIRONMENT || ''}`
      .trim()
      .toLowerCase()
    const isDevOrLocalEnvironment =
      environmentName === 'dev' || environmentName === 'local'
    const isTestEnvironment = environmentName === 'test'
    const dataFiles = [
      './test/data/sfi/parcels/parcelsData_size.csv',
      './test/data/sfi/parcels/AAC_with_mock_agreements_from_postgres_data.csv',
      './test/data/sfi/parcels/parcelsData_groups.csv',
      './test/data/sfi/parcels/parcelsData_CMOR1_v2.csv',
      './test/data/sfi/parcels/parcelsData_UPL1_26_v2.csv',
      './test/data/sfi/parcels/parcelsData_UPL2_26_v2.csv',
      './test/data/sfi/parcels/parcelsData_UPL3_26_v2.csv',
      './test/data/sfi/parcels/parcelsData_UPL8_26_v2.csv',
      './test/data/sfi/parcels/parcelsData_UPL10_26_v2.csv',
      './test/data/sfi/parcels/parcelsData_CLIG3_26_v2.csv',
      './test/data/sfi/parcels/parcelsData_CSAM3_26_v2.csv',
      './test/data/sfi/parcels/parcelsData_SCR2_26_v2.csv',
      './test/data/sfi/parcels/parcelsData_CNUM2_26_v2.csv',
      './test/data/sfi/parcels/parcelsData_WBD1_26_v2.csv',
      './test/data/sfi/parcels/parcelsData_WBD2_26_v2.csv',
      './test/data/sfi/parcels/parcelsData_HEF1_26_v2.csv',
      './test/data/sfi/parcels/parcelsData_BND1_26_v2.csv',
      './test/data/sfi/parcels/parcelsData_BND2_26_v2.csv',
      './test/data/sfi/parcels/parcelsData_GRH12_26_v2.csv',
      './test/data/sfi/parcels/parcelsData_CHRW2_26_v2.csv',
      ...(isDevOrLocalEnvironment
        ? [
            './test/data/sfi/parcels/AAC_with_mock_agreements_from_DAL_data.csv',
            './test/data/sfi/parcels/ALC_LinearActions_with_mock_agreements_from_DAL_v2.csv'
          ]
        : []),
      ...(isTestEnvironment
        ? ['./test/data/sfi/parcels/AAC_with_real_agreements_from_DAL_data.csv']
        : [])
    ]
    // validating each test case
    const validateParcel = async (testCase, options = {}) => {
      const parcelIds = testCase.parcelIds.split(',')
      const fields = testCase.fields.split(',')
      const sbi = mapSbiForEnvironment(
        testCase.sbi && testCase.sbi.trim() !== '' ? testCase.sbi : '800000001'
      ) // Default SBI if not provided

      // Make the real API request
      const requestPayload = testCase.plannedActions
        ? {
            parcelIds,
            fields,
            plannedActions: JSON.parse(testCase.plannedActions),
            sbi
          }
        : { parcelIds, fields, sbi }

      debugLog('Parcels API request:', requestPayload)

      const response = await request(global.baseUrl)
        .post(PARCELS_ENDPOINT_V2)
        .send(requestPayload)
        .set('Accept', 'application/json')
        .set('Authorization', `Bearer ${BEARER_TOKEN}`)
        .set('x-api-key', API_KEY || '')
        .set('Accept-Encoding', '*')
        .set('X-Forwarded-Authorization', `${DAL_TEST_TOKEN}`)

      debugLog('Parcels API response:', {
        status: response.status,
        body: response.body
      })
      debugLog('Parcels API response Targeted  :', {
        status: response.status,
        parcels: response.body.parcels?.map((parcel) => ({
          sheetId: parcel.sheetId,
          parcelId: parcel.parcelId,
          actions: parcel.actions?.filter(
            (action) => action.code === testCase.expectedActionCode
          )
        }))
      })

      // Validate basic status code match before other validations
      validateStatusCode(response, testCase)

      // For 200 responses, perform detailed validations
      if (response.status === 200) {
        // Validate success message
        validateSuccessMessage(response, testCase)
        // Validate parcel structure
        validateParcelsStructure(response, testCase)
        // Validate size unit
        validateSizeUnit(response, testCase)
        // Validate size value
        validateSizeValue(response, testCase)
        // Validate action code
        validateActionCode(response, testCase)
        // Validate available area value
        validateAvailability(response, testCase)
        // Validate SSSI consent required
        validateSSSIConsentRequired(response, testCase)
        // Validate HEFER required
        validateHEFERRequired(response, testCase)
        // Validate hasSupplements
        validateHasSupplements(response, testCase)
        // validate action groups
        validateActionGroups(response, testCase)
      } else {
        // Validate error message for non-200 responses
        validateErrorMessage(response, testCase)
      }
    }

    // Run tests with our helper that handles test result tracking for each data file
    await runTestsAndRecordResultsForFiles(dataFiles, validateParcel)
  })
})
