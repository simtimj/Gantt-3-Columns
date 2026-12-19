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
        versionCode = 2
        versionName = "2.0"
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
