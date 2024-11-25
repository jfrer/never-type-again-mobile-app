import React from 'react';
import { NavigationContainer, ServerContainer } from '@react-navigation/native';
import RootStackNavigator from './navigation/RootStackNavigator';
import { ServerContextProvider } from './utils/ServerContext';

function App(): React.JSX.Element {
  return (
    <NavigationContainer>
      <ServerContextProvider>
        <RootStackNavigator/>
      </ServerContextProvider>
    </NavigationContainer>
  )
}

export default App;
