const fs = require('fs');
const path = require('path');

const settingsGradlePath = path.join(__dirname, 'apps/mobile/android/settings.gradle');
const buildGradlePath = path.join(__dirname, 'apps/mobile/android/app/build.gradle');

try {
  // Patch settings.gradle
  let settingsGradle = fs.readFileSync(settingsGradlePath, 'utf8');
  settingsGradle = settingsGradle.replace(/includeBuild\('\.\.\/node_modules/g, "includeBuild('../../node_modules");
  fs.writeFileSync(settingsGradlePath, settingsGradle);
  console.log('✅ Patched settings.gradle');

  // Patch app/build.gradle
  let buildGradle = fs.readFileSync(buildGradlePath, 'utf8');
  buildGradle = buildGradle.replace(/\.\.\/node_modules/g, '../../node_modules');
  fs.writeFileSync(buildGradlePath, buildGradle);
  console.log('✅ Patched app/build.gradle');

} catch (error) {
  console.error('❌ Failed to patch Gradle files:', error);
}