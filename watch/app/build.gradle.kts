// Gaunt watch quick-add (2026-12-08, docs/notes/2026-12.md "Watch app"). Plain Java + Android framework only: no
// libraries, so the build stays small and the APK installs over adb on Wear OS 3+ (Galaxy Watch).
plugins { id("com.android.application") }
android {
    namespace = "io.github.simtimj.gauntwatch"
    compileSdk = 34
    defaultConfig {
        applicationId = "io.github.simtimj.gauntwatch"
        minSdk = 30
        targetSdk = 34
        versionCode = 1
        versionName = "1.0"
    }
    buildTypes { release { isMinifyEnabled = false; signingConfig = signingConfigs.getByName("debug") } }
    compileOptions { sourceCompatibility = JavaVersion.VERSION_17; targetCompatibility = JavaVersion.VERSION_17 }
}
