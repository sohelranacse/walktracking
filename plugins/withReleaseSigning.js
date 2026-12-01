const { withAppBuildGradle } = require('@expo/config-plugins');

/**
 * Injects release signing config loading from ../../keystore/keystore.properties.
 * Falls back to debug signing with a loud Gradle warning if keystore.properties is missing.
 */
module.exports = function withReleaseSigning(config) {
  return withAppBuildGradle(config, (mod) => {
    let contents = mod.modResults.contents;

    const signingSnippet = `
def keystorePropsFile = rootProject.file("../keystore/keystore.properties")
def keystoreProps = new Properties()
def hasReleaseKeystore = keystorePropsFile.exists()
if (hasReleaseKeystore) {
    keystoreProps.load(new FileInputStream(keystorePropsFile))
} else {
    println("WARNING: mobile/keystore/keystore.properties not found; release build will use debug signing!")
}
`;

    if (!contents.includes('keystorePropsFile')) {
      contents = contents.replace('android {', `${signingSnippet}\nandroid {`);
    }

    if (!contents.includes('signingConfigs.release') && !contents.includes('release {\n            if (hasReleaseKeystore)')) {
      const releaseConfig = `
        release {
            if (hasReleaseKeystore) {
                storeFile file("../../keystore/" + keystoreProps['storeFile'])
                storePassword keystoreProps['storePassword']
                keyAlias keystoreProps['keyAlias']
                keyPassword keystoreProps['keyPassword']
            }
        }`;
      contents = contents.replace(/signingConfigs\s*\{/, `signingConfigs {${releaseConfig}`);
    }

    // Point buildTypes.release.signingConfig to release if keystore exists, else debug
    contents = contents.replace(
      /buildTypes\s*\{([\s\S]*?)release\s*\{([\s\S]*?)signingConfig\s+signingConfigs\.debug/,
      (match, before, inner) =>
        `buildTypes {${before}release {${inner}signingConfig hasReleaseKeystore ? signingConfigs.release : signingConfigs.debug`
    );

    mod.modResults.contents = contents;
    return mod;
  });
};
