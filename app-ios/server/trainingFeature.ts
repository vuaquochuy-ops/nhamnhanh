// Production enables the library explicitly. Fixture/reset permissions continue
// to depend on APP_ENV=staging and never follow this feature flag.
export const trainingEnabled=()=>process.env.APP_ENV==='staging'||process.env.TRAINING_LIBRARY_ENABLED==='1';
export const trainingEnvironment=()=>process.env.APP_ENV==='staging'?'staging':'production';
