// Gaunt watch quick-add (2026-12-08, docs/notes/2026-12.md "Watch app"). Plain Java + Android framework only: no
// libraries (12/19: + Wear Tiles for the timer Tile), so the build stays small and the APK installs over adb on Wear OS 3+ (Galaxy Watch).
plugins { id("com.android.application") }
android {
    namespace = "io.github.simtimj.gauntwatch"
    compileSdk = 34
    defaultConfig {
        applicationId = "io.github.simtimj.gauntwatch"
        minSdk = 30
        targetSdk = 34
        versionCode = 11
        versionName = "2.9"
    }
    /* One fixed signing key (12/20: Julius got "failed to install" on an update — each CI runner made its own debug key,
       and Android refuses an update signed with a different key). A debug-only key for a sideloaded personal app. */
    signingConfigs {
        getByName("debug") {
            storeFile = file("gaunt-debug.keystore")
            storePassword = "android"
            keyAlias = "androiddebugkey"
            keyPassword = "android"
        }
    }
    buildTypes { release { isMinifyEnabled = false; signingConfig = signingConfigs.getByName("debug") } }
    compileOptions { sourceCompatibility = JavaVersion.VERSION_17; targetCompatibility = JavaVersion.VERSION_17 }
}

// Timer Tile (12/19): the Wear Tiles library (+ the future type it answers with).
dependencies {
    implementation("androidx.wear.tiles:tiles:1.4.1")
    implementation("androidx.wear.protolayout:protolayout:1.2.1")
    implementation("androidx.concurrent:concurrent-futures:1.2.0")
    implementation("com.google.guava:listenablefuture:1.0")
}
