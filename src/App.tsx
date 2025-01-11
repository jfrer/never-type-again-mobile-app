import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import RootStackNavigator from './navigation/RootStackNavigator';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { OCRContextProvider } from './utils/OCRScanContext';
import { ServerContextProvider } from './utils/ServerContext';

function App(): React.JSX.Element {
  return (
    <GestureHandlerRootView>
      <NavigationContainer>
        <ServerContextProvider>
          <OCRContextProvider>
            <RootStackNavigator/>
          </OCRContextProvider>
        </ServerContextProvider>
      </NavigationContainer>
    </GestureHandlerRootView>
  );
}

export default App;
