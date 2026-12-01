const { withAppBuildGradle, withGradleProperties } = require('@expo/config-plugins');

module.exports = function withGradleTuning(config) {
  config = withGradleProperties(config, (mod) => {
    const overrides = {
      reactNativeArchitectures: 'armeabi-v7a,arm64-v8a',
      'org.gradle.jvmargs': '-Xmx4096m -XX:MaxMetaspaceSize=1024m',
      'android.enableMinifyInReleaseBuilds': 'false',
      'android.enableShrinkResourcesInReleaseBuilds': 'false',
    };

    const props = mod.modResults.filter(
      (item) => !(item.type === 'property' && Object.prototype.hasOwnProperty.call(overrides, item.key))
    );

    for (const [key, value] of Object.entries(overrides)) {
      props.push({ type: 'property', key, value });
    }

    mod.modResults = props;
    return mod;
  });

  // Shorten CMake .cxx staging path & object path max on Windows to avoid 260-char MAX_PATH errors
  config = withAppBuildGradle(config, (mod) => {
    let contents = mod.modResults.contents;
    if (!contents.includes('buildStagingDirectory')) {
      const cxxBlock = `
    externalNativeBuild {
        cmake {
            buildStagingDirectory file("C:/x")
        }
    }
`;
      contents = contents.replace('android {', `android {${cxxBlock}`);
    }
    if (!contents.includes('CMAKE_OBJECT_PATH_MAX')) {
      const cmakeArgsBlock = `
        externalNativeBuild {
            cmake {
                arguments "-DCMAKE_OBJECT_PATH_MAX=200"
            }
        }
`;
      contents = contents.replace('defaultConfig {', `defaultConfig {${cmakeArgsBlock}`);
    }
    mod.modResults.contents = contents;
    return mod;
  });

  return config;
};
