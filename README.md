This is a new [**React Native**](https://reactnative.dev) project, bootstrapped using [`@react-native-community/cli`](https://github.com/react-native-community/cli).

# Setting up the working environment

> **Note**: Make sure you have completed the [Set Up Your Environment](https://reactnative.dev/docs/set-up-your-environment) guide before proceeding.

## Installing pnpm

If you don't have pnpm installed, you can install it using npm:

```sh
npm install -g pnpm
```

Or using Homebrew (macOS):

```sh
brew install pnpm
```

For more installation options, visit [pnpm installation guide](https://pnpm.io/installation).

## Step 1: Install Dependencies & Start Metro

Run `pnpm i` to install the dependencies.

After it, you will need to run **Metro**, the JavaScript build tool for React Native.

To start the Metro dev server, run the following command from the root of your React Native project:

```sh
pnpm start
```

## Step 2: Build and run your app

With Metro running, open a new terminal window/pane from the root of your React Native project, and use one of the following commands to build and run your Android or iOS app:

### Android

```sh
# Using pnpm
pnpm android
```

### iOS

For iOS, remember to install CocoaPods dependencies (this only needs to be run on first clone or after updating native deps).

The first time you create a new project, run the Ruby bundler to install CocoaPods itself:

```sh
bundle install
```

Then, and every time you update your native dependencies, run:

```sh
bundle exec pod install
```

For more information, please visit [CocoaPods Getting Started guide](https://guides.cocoapods.org/using/getting-started.html).

```sh
pnpm ios
```

If everything is set up correctly, you should see your new app running in the Android Emulator, iOS Simulator, or your connected device.

This is one way to run your app — you can also build it directly from Android Studio or Xcode.

## Step 3: Modify your app

Now that you have successfully run the app, let's make changes!

Open `App.tsx` in your text editor of choice and make some changes. When you save, your app will automatically update and reflect these changes — this is powered by [Fast Refresh](https://reactnative.dev/docs/fast-refresh).

When you want to forcefully reload, for example to reset the state of your app, you can perform a full reload:

- **Android**: Press the <kbd>R</kbd> key twice or select **"Reload"** from the **Dev Menu**, accessed via <kbd>Ctrl</kbd> + <kbd>M</kbd> (Windows/Linux) or <kbd>Cmd ⌘</kbd> + <kbd>M</kbd> (macOS).
- **iOS**: Press <kbd>R</kbd> in iOS Simulator.

## Congratulations! :tada:

You've successfully run and modified your React Native App. :partying_face:

# Integration with Tracky

### Step 1: Incorporating Tracky Code
Firstly, add the `tracky.ts` file to your project, which can be found in the project root `./tracky.ts`.

Please, check the `./App.tsx` in the project root to see a working example of how to use `Tracky` instance.

The `Tracky` class expects the next configuration object:
```ts
const CONFIG = {
  appsFlyerDevKey: '<YOUR_DEV_KEY>',
  appleAppID: '<APPLE_APP_ID>',
  websiteID: '<TRACKY_WEBSITE_ID>',
};
```

### Step 2: Updating AppsFlyer SDK Configuration 
Before usage, update the `<YOUR_DEV_KEY>`, `<APPLE_APP_ID>` and `<TRACKY_WEBSITE_ID>` parameters of the `Tracky` initializer:
```swift
    let tracky = Tracky(
        appsFlyerDevKey: "<YOUR_DEV_KEY>",
        appleAppID: "<APPLE_APP_ID>",
        websiteID: "<TRACKY_WEBSITE_ID>"
    )
```
- Acquire `<YOUR_DEV_KEY>` from the AppsFlyer dashboard. Refer to [Adding an app to AppsFlyer](https://support.appsflyer.com/hc/en-us/articles/207377436-Adding-an-app-to-AppsFlyer) if needed.
- `<APPLE_APP_ID>` is your app's identifier in the AppStore.
- `<TRACKY_WEBSITE_ID>` is your Account ID which will be provided by the Tracky team during technical integration.


Find more details in the [React Native  SDK Integration guide](https://dev.appsflyer.com/hc/docs/rn_integration).

Here's how it can be created in your App.tsx:
```ts
  const trackyRef = useRef<Tracky>();

  // Initialize Tracky
  useEffect(() => {
    const tracky = new Tracky(
      CONFIG.appsFlyerDevKey,
      CONFIG.appleAppID,
      CONFIG.websiteID
    );
    
    trackyRef.current = tracky;
    
    // Start Tracky with logging
    tracky.start((message) => {
      if (__DEV__) {
        addLine(message);
      }
    });
  }, []);
```

### Step 3: Event Handling
- Refer to `Tracky.swift` for event sending examples. You can trigger events once a deepLink is received. `Tracky.swift` handles this automatically. 
Some examples:
- `StartTrial`:  To track trials, use the `trackStartTrial()` method in `Tracky.swift`. Refer to `Tracky.swift` for more details.
- `Purchase`: To track purchases, use the `trackPurchase(currency:value:)` method in `Tracky.swift`. Currency and value parameters are mandatory. Example: `trackPurchase(currency: "USD",value: "9,99")`
Refer to `tracky.ts` for more details. 

## Testing Your Integration

### 1. Facebook Configuration
Please, check our guide on how to create a test link in [this document](https://github.com/tracky-ai/tracky-demo-iOS/blob/main/Doc/Tracky.AI%20-%20Creating%20a%20test%20Facebook%20Ads%20link.pdf).
- Your App's landing page will be located at `https://tracky.ai/lp/<YOUR_APP>`.
- `<YOUR_APP>` url will be provided by the Tracky team during technical integration.

### 2. Preparing Your Device
Follow the comprehensive guide on [Registering test devices](https://support.appsflyer.com/hc/en-us/articles/207031996) for device preparation.

We tested the AppsFlyer integration using the IDFV (Identifier for Vendor) method:
1. [Install the IDFV test tool app](https://dev.appsflyer.com/hc/docs/install-the-idfv-test-tool-app#how-to-install-the-idfv-testing-tool-app).
2. [Register your test device](https://support.appsflyer.com/hc/en-us/articles/207031996#add-a-device-manually-via-the-user-interface).

Keep the IDFV test tool app installed until all testing is complete. Note that Apple assigns a unique IDFV upon the installation of the first app from a vendor and removes it when the last app from that vendor is uninstalled. If you uninstall the test tool app, you might have to re-register your test device.

### 3. Running Local Tests on Your Device
1. Uninstall your app from the device.
2. Use the test link generated via `Facebook Configuration` instructions to navigate to `https://tracky.ai/lp/<YOUR_APP>?fbclid=...` in a browser.
3. On the landing page, click the "Download on the AppStore" button to be redirected to the AppStore. If your app isn't available on the AppStore yet, a message stating "The app you are looking for is unavailable" will appear. This is expected.
4. Compile and launch the app on your device using Xcode.
5. Integration is successful if you receive deepLink data, including a `deepLinkValue` parameter. If you use `tracky.ts`, this value is handled automatically and can be accessed via the `Tracky.deepLinkValue` property.

### 4. Running Production Test via App Store.
1. Uninstall your app from the device.
2. Use the test link generated via `Facebook Configuration` instructions to navigate to the landing page `https://tracky.ai/lp/<YOUR_APP>?fbclid=...` in a browser.
3. On the landing page, click the "Download on the AppStore" button to be redirected to the AppStore.
4. Install and open the App from the App Store.
5. Trigger conversion events that you have set up in `Step 4: Event Handling` while using the app (install, sign up, start trial, purchase, etc).
6. Integration is successful if you receive the conversion events in your Tracky Dashboard. Events should be received in real-time.

### 5. Verify Events Reception in Facebook Events Manager
1. Send test events from your App, for example `StartTrial` or `Purchase` .
2. You can verify that the test events are being received correctly in your [Facebook Events Manger](https://business.facebook.com/events_manager2/). Test events typically appear in Events Manager within 30 minutes.
