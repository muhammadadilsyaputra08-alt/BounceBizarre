# Bounce Bizarre
## Rilis
1. `keytool -genkeypair -v -keystore release.jks -alias bounce -keyalg RSA -keysize 2048 -validity 10000`
2. GitHub → Settings → Secrets → Actions: `KEYSTORE_BASE64` (`base64 -w0 release.jks`), `KEYSTORE_PASSWORD`, `KEY_ALIAS`, `KEY_PASSWORD`.
3. Push; unduh artifact `release` (AAB untuk Play Console).

Jangan commit `release.jks`. Ubah `applicationId` sebelum publikasi pertama bila perlu.
