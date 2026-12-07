export const mapSbiForEnvironment = (sbi) => {
  const environment = (process.env.ENVIRONMENT || '').trim().toLowerCase()

  if (environment !== 'test' || !sbi) {
    return sbi
  }

  return process.env[`test_SBI_MAPPING_${sbi}`] || sbi
}
