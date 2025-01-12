import React, { useCallback, useState } from 'react';
import { useRef, useEffect } from 'react';
import { AppState, AppStateStatus } from 'react-native';
import { useServer, useServerDispatch } from './ServerContext';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { setConnect, setDisconnect } from './fetch';

type ContextStorageProps = {
  children: React.JSX.Element
}

function ContextStorage({children}: ContextStorageProps): React.JSX.Element {
  const appState = useRef(AppState.currentState);
  const serverInfo = useServer();
  const serverDispatch = useServerDispatch();
  const [abortController, setAbortController] = useState<AbortController>();

  useEffect(() => {
    onAppStart();

    const subscription = AppState.addEventListener('change', handleAppStateChange);

    return () => {
      subscription.remove();
    };
  }, []);

  useEffect(()=>{
    if (abortController) {
      abortController.abort();
    }
  }, [serverInfo]);

  const onAppStart = useCallback(async () => {
    try {
      const value = await AsyncStorage.getItem('serverAddress');
      if (value !== null) {
        const _abortController = new AbortController();
        setAbortController(_abortController);
        await setConnect(value, serverDispatch, _abortController);
        setAbortController(undefined);
      }
    } catch (e) {
      console.log('Error:', e);
    }
  }, [serverDispatch]);

  const onAppShutdown = useCallback(async () => {
    await setDisconnect(serverInfo.serverAddress, serverDispatch);
  }, [serverInfo, serverDispatch]);

  const handleAppStateChange = useCallback(async (nextAppState: AppStateStatus) => {
    console.log('App State change');
    if (appState.current.match(/inactive|background/) && nextAppState === 'active') {
      await onAppStart();
      console.log('Active');
    }
    else {
      await onAppShutdown();
      console.log('Inactive');
    }
    appState.current = nextAppState;
  }, [onAppStart, onAppShutdown]);
  return (
    <>{children}</>
  );
}

export default ContextStorage;
