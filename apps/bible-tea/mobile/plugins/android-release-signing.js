const { withAppBuildGradle, createRunOncePlugin } = require("@expo/config-plugins");
const fs = require("fs");
const path = require("path");

/**
 * Signs release builds with the Play upload key.
 * Needs credentials/release.keystore and credentials/keystore.properties (both gitignored);
 * without them release keeps the template's debug signing.
 */
function withAndroidReleaseSigning(config) {
  return withAppBuildGradle(config, (config) => {
    const { projectRoot, platformProjectRoot } = config.modRequest;
    const storeSrc = path.join(projectRoot, "credentials", "release.keystore");
    const propsSrc = path.join(projectRoot, "credentials", "keystore.properties");

    if (!fs.existsSync(storeSrc) || !fs.existsSync(propsSrc)) {
      console.warn("[android-release-signing] credentials missing; release builds use debug signing");
      return config;
    }
    fs.copyFileSync(storeSrc, path.join(platformProjectRoot, "app", "release.keystore"));

    let gradle = config.modResults.contents;
    if (gradle.includes("keystoreProperties")) return config;

    gradle = gradle.replace(
      /\nandroid \{/,
      `
def keystorePropertiesFile = rootProject.file("../credentials/keystore.properties")
def keystoreProperties = new Properties()
keystoreProperties.load(new FileInputStream(keystorePropertiesFile))

android {`
    );

    gradle = gradle.replace(
      /(signingConfigs \{\n\s*debug \{[^}]*\})/,
      `$1
        release {
            storeFile file('release.keystore')
            storePassword keystoreProperties['storePassword']
            keyAlias keystoreProperties['keyAlias']
            keyPassword keystoreProperties['keyPassword']
        }`
    );

    const buildTypesAt = gradle.indexOf("buildTypes {");
    const releaseAt = gradle.indexOf("release {", buildTypesAt);
    const signingAt = gradle.indexOf("signingConfig signingConfigs.debug", releaseAt);
    if (buildTypesAt < 0 || releaseAt < 0 || signingAt < 0) {
      throw new Error("[android-release-signing] unexpected build.gradle layout");
    }
    gradle =
      gradle.slice(0, signingAt) +
      "signingConfig signingConfigs.release" +
      gradle.slice(signingAt + "signingConfig signingConfigs.debug".length);

    config.modResults.contents = gradle;
    return config;
  });
}

module.exports = createRunOncePlugin(withAndroidReleaseSigning, "android-release-signing", "1.0.0");
