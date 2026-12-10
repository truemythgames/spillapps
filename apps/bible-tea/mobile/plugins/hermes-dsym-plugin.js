const { withXcodeProject } = require("expo/config-plugins");

// Hermes ships as a prebuilt binary. Its matching dSYM is published separately
// on Maven, and React Native's pod install never downloads it.
module.exports = function withHermesDsym(config) {
  return withXcodeProject(config, (config) => {
    const project = config.modResults;
    const targetKey = project.getFirstTarget().uuid;

    const shellScript = `
set -euo pipefail
[ "\${ACTION}" = "install" ] && [ "\${PLATFORM_NAME}" = "iphoneos" ] || exit 0

VERSION=$(grep -m1 '^  - hermes-engine (' "\${PODS_ROOT}/../Podfile.lock" | cut -d'(' -f2 | cut -d')' -f1)
BINARY="\${PODS_ROOT}/hermes-engine/destroot/Library/Frameworks/universal/hermesvm.xcframework/ios-arm64/hermesvm.framework/hermesvm"
if [ -z "$VERSION" ] || [ ! -f "$BINARY" ]; then
  echo "warning: [Hermes] prebuilt hermesvm not found; skipping dSYM"
  exit 0
fi

FLAVOR=release
[ "\${CONFIGURATION}" = "Debug" ] && FLAVOR=debug
NAME="hermes-ios-\${VERSION}-hermes-framework-dSYM-\${FLAVOR}"
CACHE="\${PODS_ROOT}/hermes-engine-artifacts"
mkdir -p "$CACHE"
if [ ! -d "$CACHE/$NAME" ]; then
  URL="https://repo1.maven.org/maven2/com/facebook/hermes/hermes-ios/\${VERSION}/\${NAME}.tar.gz"
  curl -sfL --max-time 120 -o "$CACHE/$NAME.tar.gz" "$URL" || {
    echo "warning: [Hermes] could not download \${NAME}.tar.gz"
    exit 0
  }
  mkdir -p "$CACHE/$NAME"
  tar -xzf "$CACHE/$NAME.tar.gz" -C "$CACHE/$NAME"
  rm -f "$CACHE/$NAME.tar.gz"
fi

DSYM="$CACHE/$NAME/iphoneos/hermesvm.framework.dSYM"
EXPECTED=$(dwarfdump --uuid "$BINARY" | awk '{print $2}' | sort)
ACTUAL=$(dwarfdump --uuid "$DSYM" | awk '{print $2}' | sort)
if [ "$EXPECTED" != "$ACTUAL" ]; then
  echo "warning: [Hermes] dSYM UUID $ACTUAL does not match hermesvm $EXPECTED"
  exit 0
fi

rsync -a --delete "$DSYM" "\${DWARF_DSYM_FOLDER_PATH}/"
echo "[Hermes] Added hermesvm.framework.dSYM ($EXPECTED)"
`.trim();

    project.addBuildPhase(
      [],
      "PBXShellScriptBuildPhase",
      "[Hermes] Copy dSYM to Archive",
      targetKey,
      { shellPath: "/bin/sh", shellScript }
    );

    return config;
  });
};
