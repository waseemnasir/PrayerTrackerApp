import React from 'react';
import { Platform } from 'react-native';
import { Provider } from 'react-redux';
import store from './src/app/store';
import AppNavigator from './src/navigation/AppNavigator';

// Register the headless widget handler at module-load time so Android can
// dispatch widget events to it even when the app UI is not running.
if (Platform.OS === 'android') {
  // Imported lazily so iOS/web bundles don't reach into the native module.
  const {
    registerWidgetTaskHandler,
  } = require('react-native-android-widget');
  const { widgetTaskHandler } = require('./src/widgets/widgetTaskHandler');
  registerWidgetTaskHandler(widgetTaskHandler);
}

/**
 * App Entry Point
 * Single Responsibility: Bootstraps providers and root navigator
 */
const App = () => {
  return (
    <Provider store={store}>
      <AppNavigator />
    </Provider>
  );
};

export default App;
