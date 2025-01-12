import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import RootStackNavigator from './navigation/RootStackNavigator';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { OCRContextProvider } from './utils/OCRScanContext';
import { ServerContextProvider } from './utils/ServerContext';
import ContextStorage from './utils/ContextStorage';


function App(): React.JSX.Element {
  return (
    <GestureHandlerRootView>
      <NavigationContainer>
        <ServerContextProvider>
          <OCRContextProvider>
            <ContextStorage>
              <RootStackNavigator/>
            </ContextStorage>
          </OCRContextProvider>
        </ServerContextProvider>
      </NavigationContainer>
    </GestureHandlerRootView>
  );
}

export default App;
