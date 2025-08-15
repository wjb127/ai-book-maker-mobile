const { getDefaultConfig } = require('expo/metro-config');

const config = getDefaultConfig(__dirname);

// 웹 성능 최적화
config.resolver.sourceExts = [...config.resolver.sourceExts, 'mjs'];

module.exports = config;