import request from 'supertest'
import { runTestsAndRecordResultsForFiles } from '../utils/recordResults.js'
import { debugLog } from '../utils/debugLogger.js'
import { validateExpectedSupplements } from '../utils/supplementsHelper.js'
import { mapSbiForEnvironment } from '../utils/sbiHelper.js'
import {
  API_KEY,
  BEARER_TOKEN,
  PARCEL_SUPPLEMENTS_ENDPOINT_V2,
  DAL_TEST_TOKEN
} from '../utils/apiEndpoints.js'

describe('Parcel supplements V2 endpoint', () => {
  it('should validate parcel supplements', async () => {
    const dataFiles = [
      './test/data/sfi/supplements/supplementsData_GRH7_26_v2.csv',
      './test/data/sfi/supplements/supplementsData_GRH8_26_v2.csv',
      // disabled due to known issue GSPS-798
      // './test/data/sfi/supplements/supplementsData_GRH10_26_v2.csv',
      './test/data/sfi/supplements/supplementsData_unhappy_happy_v2.csv',
      './test/data/sfi/supplements/supplementsData_available_area_v2.csv'
    ]

    const validateSupplement = async (testCase) => {
      const payload = {
        sbi: mapSbiForEnvironment(testCase.sbi),
        parcelId: testCase.parcelId,
        baseActionCode: testCase.baseActionCode,
        plannedActions: JSON.parse(testCase.plannedActions)
      }

      debugLog('Parcel supplements API request:', {
        method: 'POST',
        endpoint: PARCEL_SUPPLEMENTS_ENDPOINT_V2,
        payload
      })

      const response = await request(global.baseUrl)
        .post(PARCEL_SUPPLEMENTS_ENDPOINT_V2)
        .send(payload)
        .set('Accept', 'application/json')
        .set('Authorization', `Bearer ${BEARER_TOKEN || ''}`)
        .set('x-api-key', API_KEY || '')
        .set('Accept-Encoding', '*')
        .set('X-Forwarded-Authorization', `${DAL_TEST_TOKEN}`)

      debugLog('Parcel supplements API response:', {
        status: response.status,
        body: response.body
      })

      expect(response.status).toBe(Number(testCase.expectedStatusCode))
      expect(response.body.message).toBe(testCase.expectedMessage)

      if (response.status !== 200) {
        return
      }

      expect(response.body).toEqual(
        expect.objectContaining({
          parcelId: testCase.expectedParcelId,
          sheetId: testCase.expectedSheetId,
          baseActionCode: testCase.expectedBaseActionCode
        })
      )
      validateExpectedSupplements(response.body.supplements, testCase)
    }

    await runTestsAndRecordResultsForFiles(dataFiles, validateSupplement, {
      skipTestCase: (testCase) => testCase.TestDescription?.startsWith('SKIP:')
    })
  })
})
