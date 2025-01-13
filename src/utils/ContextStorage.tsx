import React, { createContext, useCallback, useState } from 'react';
import { useRef, useEffect } from 'react';
import { AppState, AppStateStatus } from 'react-native';
import { useServer, useServerDispatch } from './ServerContext';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { setConnect, setDisconnect } from './fetch';

type ContextStorageProps = {
  children: React.JSX.Element
}

export const InitialLoadContext = createContext(false);

function ContextStorage({children}: ContextStorageProps): React.JSX.Element {
  const appState = useRef(AppState.currentState);
  const [loading, setLoading] = useState(false);
  const serverInfo = useServer();
  const serverInfoRef = useRef({...serverInfo}); //need ref instead of state to update inside of event handler function
  const serverDispatch = useServerDispatch();
  const serverDispatchRef = useRef(serverDispatch);
  const [abortController, setAbortController] = useState<AbortController>();

  useEffect(() => {
    onAppStart();

    const subscription = AppState.addEventListener('change', handleAppStateChange);

    return () => {
      subscription.remove();
    };
  }, []);

  useEffect(() => {
    serverInfoRef.current = {...serverInfo};
    if (abortController) {
      abortController.abort();
    }
  }, [serverInfo]);

  useEffect(() => {
    serverDispatchRef.current = serverDispatch;
  }, [serverDispatch]);

  const onAppStart = useCallback(async () => {
    setLoading(true);
    try {
      const values = await AsyncStorage.multiGet(['serverAddress', 'sessionID']);
      if (values !== null && values[0][1]) {
        const _abortController = new AbortController();
        setAbortController(_abortController);
        await setConnect(values[0][1], serverDispatchRef.current, values[1][1] ?? undefined, _abortController);
        setAbortController(undefined);
        setLoading(false);
      }
    } catch (e) {
      console.log('Error:', e);
      setLoading(false);
    }
  }, []);

  const onAppShutdown = useCallback(async () => {
    await setDisconnect(serverInfoRef.current, serverDispatchRef.current);
  }, []);

  async function handleAppStateChange (nextAppState: AppStateStatus) {
    console.log('App State change', appState.current, nextAppState);
    if (appState.current.match(/inactive|background/) && nextAppState === 'active') {
      appState.current = nextAppState;
      await onAppStart();
      console.log('Active');
    }
    else {
      appState.current = nextAppState;
      await onAppShutdown();
      console.log('Inactive');
    }
  };

  return (
    <InitialLoadContext.Provider value={loading}>
      {children}
    </InitialLoadContext.Provider>
  );
}

export default ContextStorage;
