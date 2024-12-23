import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import RootStackNavigator from './navigation/RootStackNavigator';
import { ServerContextProvider } from './utils/ServerContext';
import { GestureHandlerRootView } from 'react-native-gesture-handler';

function App(): React.JSX.Element {
  return (
    <GestureHandlerRootView>
      <NavigationContainer>
        <ServerContextProvider>
          <RootStackNavigator/>
        </ServerContextProvider>
      </NavigationContainer>
    </GestureHandlerRootView>
  );
}

export default App;
