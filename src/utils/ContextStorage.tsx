import React, { createContext, useCallback, useState } from 'react';
import { useRef, useEffect } from 'react';
import { AppState, AppStateStatus } from 'react-native';
import { useServer, useServerDispatch } from './ServerContext';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { setConnect, setDisconnect } from './fetch';
import { ServerInfo } from './Types';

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


  const onAppStart = useCallback(async () => {
    setLoading(true);
    try {
      const values = await AsyncStorage.multiGet(['serverAddress', 'sessionID']);
      if (values !== null && values[0][1]) {
        const _abortController = new AbortController();
        setAbortController(_abortController);
        await setConnect(values[0][1], serverDispatchRef.current, values[1][1] ?? undefined, _abortController);
        setAbortController(undefined);
      }
      setLoading(false);
    } catch (e) {
      console.log('Error:', e);
      setLoading(false);
    }
  }, []);

  const onAppShutdown = useCallback(async () => {
    await setDisconnect(serverInfoRef.current, serverDispatchRef.current);
  }, []);

  const handleAppStateChange = useCallback(async (nextAppState: AppStateStatus) => {
    if (appState.current.match(/inactive|background/) && nextAppState === 'active') {
      appState.current = nextAppState;
      await onAppStart();
    }
    else {
      appState.current = nextAppState;
      await onAppShutdown();
    }
  }, [onAppStart, onAppShutdown]);

  useEffect(() => {
    onAppStart();

    const subscription = AppState.addEventListener('change', handleAppStateChange);

    return () => {
      subscription.remove();
    };
  }, [onAppStart, handleAppStateChange]);

  useEffect(() => {
    const isServerInfoEqual = (serverInfo1: ServerInfo, serverInfo2: ServerInfo) => {
      return (
        serverInfo1.serverAddress === serverInfo2.serverAddress
        && serverInfo1.connected === serverInfo2.connected
        && serverInfo1.sessionID === serverInfo2.sessionID
        && serverInfo1.sessionExpired === serverInfo2.sessionExpired
      );
    };
    const serverInfoPrev = serverInfoRef.current;
    serverInfoRef.current = {...serverInfo};
    //abort the request if the user updated the server connection manually
    if (abortController && !isServerInfoEqual(serverInfoPrev, serverInfoRef.current)) {
      abortController.abort();
    }
  }, [serverInfo, abortController]);

  useEffect(() => {
    serverDispatchRef.current = serverDispatch;
  }, [serverDispatch]);

  return (
    <InitialLoadContext.Provider value={loading}>
      {children}
    </InitialLoadContext.Provider>
  );
}

export default ContextStorage;
