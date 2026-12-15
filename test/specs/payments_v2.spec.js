import request from 'supertest'
import { debugLog } from '../utils/debugLogger.js'
import { runTestsAndRecordResultsForFiles } from '../utils/recordResults.js'
import {
  BEARER_TOKEN,
  PAYMENTS_ENDPOINT_V2,
  API_KEY,
  DAL_TEST_TOKEN
} from '../utils/apiEndpoints.js'
import {
  validateStatusCode,
  validateSuccessMessage,
  validatePayment,
  validateParcelItems,
  validateAgreementLevelItems,
  validatePaymentAmountsAndDates,
  validateErrorMessage
} from '../utils/paymentsHelper.js'

describe('Payments endpoint v2.0.0', () => {
  it('should validate version2 payment amounts and dates', async () => {
    const dataFiles = [
      './test/data/sfi/payments/paymentsData_CMOR1,UPL1_26,UPL2_26andUPL3_26_v2.csv',
      './test/data/sfi/payments/paymentsData_UPL8_26andUPL10_26_v2.csv',
      './test/data/sfi/payments/paymentsData_CLIG3_26_v2.csv',
      './test/data/sfi/payments/paymentsData_CLIG3_26_with_supplements_GRH_7_8_10_26_v2.csv',
      './test/data/sfi/payments/paymentsData_CSAM3_26_v2.csv',
      './test/data/sfi/payments/paymentsData_SCR2_26_v2.csv',
      './test/data/sfi/payments/paymentsData_CNUM2_26_v2.csv',
      './test/data/sfi/payments/paymentsData_WBD1_26_v2.csv',
      './test/data/sfi/payments/paymentsData_WBD2_26_v2.csv',
      './test/data/sfi/payments/paymentsData_HEF1_26_v2.csv',
      './test/data/sfi/payments/paymentsData_BND1_26_v2.csv',
      './test/data/sfi/payments/paymentsData_BND2_26_v2.csv',
      './test/data/sfi/payments/paymentsData_GRH12_26_v2.csv',
      './test/data/sfi/payments/paymentsData_CHRW2_26_v2.csv'
    ]

    const validatePayments = async (testCase, options = {}) => {
      const startDate = testCase.startDate
      const parcel = JSON.parse(testCase.parcel)

      const applicationId =
        testCase.applicationId !== '' ? testCase.applicationId : null

      // Build the payload conditionally
      const payload = { startDate, parcel }
      if (applicationId !== null) {
        payload.applicationId = applicationId
      }

      debugLog('Payments API request:', payload)

      // Make the real API request
      const response = await request(global.baseUrl)
        .post(PAYMENTS_ENDPOINT_V2)
        .send(payload)
        .set('Accept', 'application/json')
        .set('Authorization', `Bearer ${BEARER_TOKEN}`)
        .set('x-api-key', API_KEY || '')
        .set('Accept-Encoding', '*')
        .set('X-Forwarded-Authorization', `${DAL_TEST_TOKEN}`)

      debugLog('Payments API response:', {
        status: response.status,
        body: response.body
      })

      // Validate basic status code match before other validations
      validateStatusCode(response, testCase)

      // For 200 responses, perform detailed validations
      if (response.status === 200) {
        // Validate success message
        validateSuccessMessage(response, testCase)

        // Validate agreement start date, end date, frequency, agreement total amount and annual amount
        validatePayment(response, testCase, 'sfi')

        // Validate parcel items
        validateParcelItems(response, testCase)

        // Validate agreement level items
        validateAgreementLevelItems(response, testCase, 'sfi')

        // Validate payment amounts and dates
        validatePaymentAmountsAndDates(response, testCase, 'sfi')
      } else {
        // Validate error message for non-200 responses
        validateErrorMessage(response, testCase)
      }
    }
    // Run tests with our helper that handles test result tracking
    await runTestsAndRecordResultsForFiles(dataFiles, validatePayments)
  })
})
