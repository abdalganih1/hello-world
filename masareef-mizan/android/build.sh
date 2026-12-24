#!/bin/sh
# بيبني public/masareef.apk بأدوات Android مباشرة (بلا Gradle ولا مكتبات).
# بدّه: ANDROID_BUILD_TOOLS (مجلد build-tools)، ANDROID_JAR (android.jar لـ API 34)،
# و SIGN_DIR فيه release.keystore و password.txt. مفتاح التوقيع مو بالمستودع: بدونه ما بينزل تحديث فوق النسخة المثبّتة.
set -e
cd "$(dirname "$0")"
B=$(mktemp -d); T=$ANDROID_BUILD_TOOLS
"$T/aapt2" compile --dir res -o "$B/res.zip"
mkdir -p "$B/assets/vendor"
(cd ../public && cp index.html manifest.webmanifest icon.svg icon-192.png icon-512.png "$B/assets/" && cp vendor/*.js "$B/assets/vendor/")
"$T/aapt2" link -A "$B/assets" -o "$B/base.apk" -I "$ANDROID_JAR" --manifest AndroidManifest.xml "$B/res.zip"
mkdir "$B/classes"
javac -nowarn --release 8 -classpath "$ANDROID_JAR" -d "$B/classes" src/com/abdalgani/masareef/*.java
"$T/d8" --release --min-api 21 --lib "$ANDROID_JAR" --output "$B" $(find "$B/classes" -name '*.class')
(cd "$B" && zip -q base.apk classes.dex)
"$T/zipalign" -f 4 "$B/base.apk" "$B/aligned.apk"
"$T/apksigner" sign --ks "$SIGN_DIR/release.keystore" --ks-pass "file:$SIGN_DIR/password.txt" --out ../public/masareef.apk "$B/aligned.apk"
rm -f ../public/masareef.apk.idsig; rm -r "$B"
"$T/apksigner" verify --print-certs ../public/masareef.apk | grep SHA-256
