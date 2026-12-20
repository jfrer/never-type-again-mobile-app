# Never Type Again

React Native App, that digitizes text using the smartphone camera and a local OCR model. Users can directly copy the text to their PCs clipboard via the desktop counterpart within the same network. To connect to the desktop app, users can scan the QR-Code that is displayed there. 

## Getting Started

>**Note**: Make sure you have completed the [React Native - Environment Setup](https://reactnative.dev/docs/environment-setup) instructions till "Creating a new application" step, before proceeding.

### Step 1: Start the Metro Server

First, you will need to start **Metro**, the JavaScript _bundler_ that ships _with_ React Native.

To start Metro, run the following command from the _root_ of your React Native project:

```bash
# using npm
npm start

# OR using Yarn
yarn start
```

### Step 2: Start your Application

Let Metro Bundler run in its _own_ terminal. Open a _new_ terminal from the _root_ of your React Native project. Run the following command to start your _Android_ or _iOS_ app:

#### For Android

```bash
# using npm
npm run android

# OR using Yarn
yarn android
```

#### For iOS

```bash
# using npm
npm run ios

# OR using Yarn
yarn ios
```

If everything is set up _correctly_, you should see your new app running in your _Android Emulator_ or _iOS Simulator_ shortly provided you have set up your emulator/simulator correctly.

This is one way to run your app — you can also run it directly from within Android Studio and Xcode respectively.

### Step 3: Modifying your App

Now that you have successfully run the app, let's modify it.

1. Open `App.tsx` in your text editor of choice and edit some lines.
2. For **Android**: Press the <kbd>R</kbd> key twice or select **"Reload"** from the **Developer Menu** (<kbd>Ctrl</kbd> + <kbd>M</kbd> (on Window and Linux) or <kbd>Cmd ⌘</kbd> + <kbd>M</kbd> (on macOS)) to see your changes!

   For **iOS**: Hit <kbd>Cmd ⌘</kbd> + <kbd>R</kbd> in your iOS Simulator to reload the app and see your changes!

## Local variables: Android - release & building
Add a local.properties file under android/app and replace the following values with your own values.
The first four values are used to generate a [release](https://reactnative.dev/docs/signed-apk-android), the last is to [circumvent the path limit of windows](https://github.com/th3rdwave/react-native-safe-area-context/issues/424#issuecomment-2454869033). The path needs to be added even if you don't follow these steps.
```
DOCLENS_UPLOAD_STORE_FILE=my-upload-key.keystore
DOCLENS_UPLOAD_KEY_ALIAS=my-key-alias
DOCLENS_UPLOAD_STORE_PASSWORD=******
DOCLENS_UPLOAD_KEY_PASSWORD=******
DOCLENS_NINJA_PATH=C:\\Users\\username\\AppData\\Local\\Android\\Sdk\\cmake\\3.22.1\\bin\\ninja.exe
```
