const createExpoWebpackConfigAsync = require('@expo/webpack-config');

module.exports = async function (env, argv) {
  const config = await createExpoWebpackConfigAsync(env, argv);
  
  // 프로덕션 빌드 최적화
  if (config.mode === 'production') {
    config.optimization.minimize = true;
  }
  
  return config;
};