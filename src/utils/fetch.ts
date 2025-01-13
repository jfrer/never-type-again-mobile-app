import { ServerDispatchAction, ServerInfo } from './Types';
import AsyncStorage from '@react-native-async-storage/async-storage';
import DeviceInfo from 'react-native-device-info';

/**
 * Set new connection, wrapper of setConnect that stores the state
 * @param serverAddress The address of the server to connect to.
 * @param serverDispatch The state management dispatch for server state.
 * @param sessionID The ID of the session of the server. UNUNSED AT THE MOMENT!
 * @param abortController AbortController to abort the fetch request.
 */
export async function login(serverAddress: string, serverDispatch: React.Dispatch<ServerDispatchAction>, sessionID?: string, abortController?: AbortController) {
  const serverInfo = await setConnect(serverAddress, serverDispatch, undefined, abortController);
  console.log('Setting state', serverInfo);
  if(serverInfo) {
    AsyncStorage.multiSet([
      ['serverAddress', serverInfo.serverAddress],
      ['sessionID', serverInfo.sessionID]
    ]);
  }
}

/**
 * Remove connection, wrapper of setDisconnect that stores the state
 * @param serverInfo 
 * @param serverDispatch 
 * @param abortController 
 */
export async function logout(serverInfo: ServerInfo, serverDispatch: React.Dispatch<ServerDispatchAction>, abortController?: AbortController) {
  AsyncStorage.multiRemove(['serverAddress', 'sessionID']);
  await setDisconnect(serverInfo, serverDispatch, abortController);
}

/**
 * 
 * @param serverAddress The address of the server to connect to.
 * @param serverDispatch The state management dispatch for server state.
 * @param sessionID The ID of the session of the server.
 * @param abortController AbortController to abort the fetch request.
 * @returns ServerInfo: New state after the request.
 */
export async function setConnect(serverAddress: string, serverDispatch: React.Dispatch<ServerDispatchAction>, sessionID?: string, abortController?: AbortController): Promise<ServerInfo | undefined> {
  try {
    console.log('Requesting... ' + serverAddress + 'login');
    const response = await fetch(serverAddress + 'login', { signal: abortController?.signal});
    console.log('Got Response!')
    const data = await response.json();
    const newSessionID: string | null = data['SessionID'];
    const sessionExpired = !!sessionID && !!newSessionID && (sessionID !== newSessionID); //session is only expired if there was previously a session that doesn't match the new one
    return setState({serverAddress, sessionID: newSessionID ?? '', connected: response.ok, sessionExpired}, serverDispatch);
  }
  catch (e: any) {
    console.log('Error:', e);
    if(e.name === 'AbortError') {
      //if aborted, do not set state!
      return;
    }
    return setState({serverAddress: '', sessionID: '', connected: false, sessionExpired: false}, serverDispatch);
  }
}

export async function setDisconnect({serverAddress, sessionID, sessionExpired }: ServerInfo, serverDispatch: React.Dispatch<ServerDispatchAction>, abortController?: AbortController): Promise<ServerInfo> {
  const newState = setState({serverAddress, sessionID, connected: false, sessionExpired}, serverDispatch);
  /*
  body: JSON.stringify({
        device: DeviceInfo.getDeviceNameSync(),
        sessionID: sessionID,
      }), 
  */
  try {
    if(serverAddress) {
      const response = await fetch(serverAddress + 'logout', {
        method: 'GET', 
        headers: {
          Accept: 'application/json',
          'Content-Type': 'application/json',
        },

        signal: abortController?.signal 
      })
      console.log(response.status)
    }
    return newState
  }
  catch(e: any) {
    console.log('Error:', e);
    return newState;
  }
}

export async function sendText(message: string, server: ServerInfo, serverDispatch: React.Dispatch<ServerDispatchAction>, abortController?: AbortController) {
  try {
    if (server.connected) {
      const response = await fetch(server.serverAddress, {
        method: 'POST',
        headers: {
          Accept: 'application/json',
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          sesID: server.sessionID,
          msg: message,
        }),
        signal: abortController?.signal,
      });
      console.log(response.status);
    }
  }
  catch (error: any) {
    console.log('Error:', error);
  }
}

export function refreshSession(serverInfo: ServerInfo, serverDispatch: React.Dispatch<ServerDispatchAction>) {
  setState({...serverInfo, sessionExpired: false}, serverDispatch);
  AsyncStorage.setItem('sessionID', serverInfo.sessionID);
}

function setState(connectionStatus: ServerInfo, serverDispatch: React.Dispatch<ServerDispatchAction>): ServerInfo {
  if(connectionStatus.connected) {
    serverDispatch({type: 'connect', connectionStatus});
  }
  else {
    serverDispatch({type: 'connect', connectionStatus});
  }
  return { ...connectionStatus };
}
