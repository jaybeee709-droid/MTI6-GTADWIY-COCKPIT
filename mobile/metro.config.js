const { getDefaultConfig } = require('expo/metro-config');
const path = require('path');

const config = getDefaultConfig(__dirname);
// Shared canonical data lives outside the mobile root; watch it so
// Metro bundles the single home instead of a copy.
config.watchFolders = [path.resolve(__dirname, '../packages/knowledge-data')];
module.exports = config;
