# Using Native Modules for Android (Expo Modules API)

This project is on **Expo SDK 57**, which uses the **Expo Modules API** (Kotlin/Swift) instead of the older bridge-based Native Modules API. This doc is a reference for writing your own native Android functionality and calling it from TypeScript in `src/app/`.

## 1. What "native module" means here

A native module is a small piece of Kotlin (Android) / Swift (iOS) code that exposes functions, constants, or events to JavaScript. Use it when you need something React Native / Expo packages don't already provide — e.g. a custom Android API, a vendor SDK, or low-level device access.

Before writing one, check if an existing `expo-*` package already does what you need (this project already has `expo-device`, `expo-constants`, `expo-font`, etc.) — writing a native module is a last resort, not a first step.

## 2. Scaffold a local module

Run this from the project root:

```sh
npx create-expo-module@latest --local
```

You'll be prompted for a module name (e.g. `my-module`). This creates:

```
modules/
  my-module/
    android/                 # Kotlin native implementation
    ios/                     # Swift native implementation
    src/
      index.ts               # JS/TS entry point
      MyModule.types.ts       # shared types
    expo-module.config.json
```

Note: this project's native `android/` and `ios/` folders are generated via `expo prebuild` (see [PROJECT_OVERVIEW.md](/PROJECT_OVERVIEW.md)) — you generally don't hand-edit `android/`. Local Expo modules under `modules/` are the supported way to add native code without touching the generated project directly.

## 3. Write the Android (Kotlin) side

Open `modules/my-module/android/src/main/java/expo/modules/mymodule/MyModule.kt`. A module is a class extending `Module`, describing itself declaratively inside `definition()`:

```kotlin
package expo.modules.mymodule

import expo.modules.kotlin.modules.Module
import expo.modules.kotlin.modules.ModuleDefinition

class MyModule : Module() {
  override fun definition() = ModuleDefinition {
    Name("MyModule")

    // A constant available as MyModule.PI in JS
    Constants(
      "PI" to Math.PI
    )

    // A synchronous function callable from JS
    Function("getTheme") {
      return@Function getPreferences().getString("theme", "system")
    }

    // A function with a typed parameter
    Function("setTheme") { theme: String ->
      getPreferences().edit().putString("theme", theme).apply()
      sendEvent("onChangeTheme", mapOf("theme" to theme))
    }

    // Declare an event this module can emit
    Events("onChangeTheme")
  }

  private fun getPreferences() =
    appContext.reactContext!!.getSharedPreferences("my_module_prefs", 0)
}
```

Key building blocks:

| Component                                | Purpose                                         |
| ---------------------------------------- | ----------------------------------------------- |
| `Name("...")`                            | The name JS uses to look up the module          |
| `Constants(...)`                         | Static values readable from JS                  |
| `Function("name") { ... }`               | Synchronous native function                     |
| `AsyncFunction("name") { ... }`          | Native function that returns a Promise in JS    |
| `Events("eventName")` + `sendEvent(...)` | Native → JS event emitter                       |
| `appContext.reactContext`                | Access to the Android `Context` for native APIs |

## 4. Expose it via TypeScript

In `modules/my-module/src/index.ts`:

```ts
import { requireNativeModule } from "expo-modules-core";

type MyModuleType = {
  PI: number;
  getTheme(): string;
  setTheme(theme: string): void;
};

export default requireNativeModule<MyModuleType>("MyModule");
```

## 5. Use it in the app

From any screen in `src/app/`, e.g. `src/app/index.tsx`:

```tsx
import MyModule from "../../modules/my-module/src";

MyModule.setTheme("dark");
console.log(MyModule.getTheme());
```

(Adjust the relative import path, or configure a `@/modules/*` alias in `tsconfig.json` if you prefer absolute imports.)

## 6. Rebuild the native app

JS-only changes hot reload as usual, but **any change to Kotlin code requires a native rebuild**:

```sh
npx expo run:android
```

If the module doesn't show up at all, regenerate native projects first:

```sh
npx expo prebuild --clean
npx expo run:android
```

## 7. Debugging tips

- Open `android/` in Android Studio to get Kotlin syntax checking, breakpoints, and Logcat.
- `Log.d("MyModule", "...")` in Kotlin shows up in `npx expo run:android` terminal output and Logcat.
- If JS can't find the module, double check `Name("MyModule")` matches the string passed to `requireNativeModule`.

## References

- [Expo Modules API — Get started](https://docs.expo.dev/modules/get-started/)
- [Tutorial: Create a native module](https://docs.expo.dev/modules/native-module-tutorial/)
- [Tutorial: Create an inline module](https://docs.expo.dev/modules/inline-modules-tutorial/) — a faster way to prototype without the full `modules/` scaffold
- [Expo Modules API — Overview](https://docs.expo.dev/modules/overview/)

As per this project's `AGENTS.md`, always cross-check against the versioned SDK 57 docs before writing new native code — the Modules API has changed across recent SDK versions.

## Worked example in this repo: `expo-settings` (network connectivity)

This project has a real local module at `modules/expo-settings/`, scaffolded with:

```sh
npx create-expo-module --local expo-settings
```

It exposes network connectivity status to JS:

- **`ExpoSettingsModule.isConnected(): boolean`** — synchronous one-shot check.
- **`onConnectivityChanged` event** — fires whenever the device goes online/offline, with payload `{ isConnected: boolean }`.

### Android implementation (`modules/expo-settings/android/src/main/java/expo/modules/settings/ExpoSettingsModule.kt`)

- Declares `Events("onConnectivityChanged")` and a `Function("isConnected")`.
- Registers an Android `ConnectivityManager.NetworkCallback` inside `OnStartObserving { ... }` (only while JS has an active listener — avoids leaking a callback when nobody's listening) and unregisters it in `OnStopObserving` / `OnDestroy`.
- Requires the `ACCESS_NETWORK_STATE` permission, declared in the module's own `AndroidManifest.xml` (merged automatically into the app manifest at build time — no manual edit needed in `android/`).

### Web fallback (`modules/expo-settings/src/ExpoSettingsModule.web.ts`)

Mirrors the same API using `navigator.onLine` and the browser's `online`/`offline` events, so the same JS call works across platforms.

### Usage (`src/app/index.tsx`)

```tsx
import ExpoSettingsModule from "../../modules/expo-settings/src/ExpoSettingsModule";

const [isConnected, setIsConnected] = useState(() =>
  ExpoSettingsModule.isConnected(),
);

useEffect(() => {
  const subscription = ExpoSettingsModule.addListener(
    "onConnectivityChanged",
    (event) => setIsConnected(event.isConnected),
  );
  return () => subscription.remove();
}, []);
```

Because this touches native Kotlin code, **JS Fast Refresh is not enough** — rebuild with:

```sh
npx expo run:android
```
