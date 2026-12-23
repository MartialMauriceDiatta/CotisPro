const expoConfig = require("eslint-config-expo/flat");

module.exports = [
  ...expoConfig,
  {
    ignores: [".github/modernize/**", "node_modules/**", "dist/**", "build/**"],
  },
];
