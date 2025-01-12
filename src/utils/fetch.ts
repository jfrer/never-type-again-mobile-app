import { ConnectionStatus, ServerDispatchAction, ServerInfo } from './Types';
import AsyncStorage from '@react-native-async-storage/async-storage';

/**
 * Set new connection, wrapper of setConnect that stores the state
 */
export async function login(serverAddress: string, serverDispatch: React.Dispatch<ServerDispatchAction>, abortController?: AbortController) {
  const serverInfo = await setConnect(serverAddress, serverDispatch, abortController);
  console.log('Setting state', serverInfo?.serverAddress);
  if(serverInfo) {
    AsyncStorage.setItem('serverAddress', serverInfo.serverAddress);
  }
}

/**
 * Remove connection, wrapper of setDisconnect that stores the state
 */
export async function logout(serverAddress: string, serverDispatch: React.Dispatch<ServerDispatchAction>) {
  await setDisconnect(serverAddress, serverDispatch);
  AsyncStorage.removeItem('serverAddress');
}

//TODO: (for all, update AsyncStorage if status doesn't fit anymore)

export async function setConnect(serverAddress: string, serverDispatch: React.Dispatch<ServerDispatchAction>, abortController?: AbortController): Promise<ServerInfo | undefined> {
  try {
    console.log('Requesting... ' + serverAddress);
    const response = await fetch(serverAddress, { signal: abortController?.signal});
    return setState({serverAddress: serverAddress, ok: response.ok}, serverDispatch);
  }
  catch (e: any) {
    console.log('Error:', e);
    if(e.name === 'AbortError') {
      //if aborted, do not set state!
      return;
    }
    return setState({serverAddress: '', ok: false}, serverDispatch);
  }
}

export async function setDisconnect(serverAddress: string, serverDispatch: React.Dispatch<ServerDispatchAction>): Promise<ServerInfo> {
  return setState({ serverAddress, ok: false}, serverDispatch);
}

export async function sendText(message: string, server: ServerInfo, serverDispatch: React.Dispatch<ServerDispatchAction>) {
  try {
    if (server.connected) {
      await fetch(server.serverAddress, {
        method: 'POST',
        headers: {
          Accept: 'application/json',
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          msg: message,
        }),
      });
    }
  }
  catch (error: any) {
    console.log('Error:', error);
  }
}

function setState(connectionStatus: ConnectionStatus, serverDispatch: React.Dispatch<ServerDispatchAction>): ServerInfo {
  if(connectionStatus.ok) {
    serverDispatch({type: 'connect', connectionStatus});
  }
  else {
    serverDispatch({type: 'connect', connectionStatus});
  }
  return {serverAddress: connectionStatus.serverAddress, connected: connectionStatus.ok};
}
