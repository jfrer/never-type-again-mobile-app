import { ServerDispatchAction, ServerInfo } from './Types';
import AsyncStorage from '@react-native-async-storage/async-storage';
import DeviceInfo from 'react-native-device-info';

/**
 * Set new connection, wrapper of setConnect that stores the state.
 * Should be used for actions triggered by the user.
 * @param serverAddress The address of the server to connect to.
 * @param serverDispatch The state management dispatch for server state.
 * @param sessionID UNUNSED AT THE MOMENT! The optional ID of the session of the server.
 * @param abortController Optional AbortController to abort the fetch request.
 */
export async function login(serverAddress: string, serverDispatch: React.Dispatch<ServerDispatchAction>, sessionID?: string, abortController?: AbortController) {
  const serverInfo = await setConnect(serverAddress, serverDispatch, undefined, abortController);
  if(serverInfo) {
    AsyncStorage.multiSet([
      ['serverAddress', serverInfo.serverAddress],
      ['sessionID', serverInfo.sessionID],
    ]);
  }
}

/**
 * Remove connection, wrapper of setDisconnect that stores the state.
 * Should be used for actions triggered by the user.
 * @param serverInfo The current server state.
 * @param serverDispatch The state management dispatch for server state.
 * @param abortController Optional AbortController to abort the fetch request.
 */
export async function logout(serverInfo: ServerInfo, serverDispatch: React.Dispatch<ServerDispatchAction>, abortController?: AbortController) {
  AsyncStorage.multiRemove(['serverAddress', 'sessionID']);
  await setDisconnect(serverInfo, serverDispatch, abortController);
}

/**
 * Request to login and update the state.
 * Should only directly used by automatic actions (like reconnecting when the app start), for actions triggered by the user use {@link login}.
 * @param serverAddress The address of the server to connect to.
 * @param serverDispatch The state management dispatch for server state.
 * @param sessionID The optional ID of the session of the server.
 * @param abortController Optional AbortController to abort the fetch request.
 * @returns ServerInfo: New state after the request.
 */
export async function setConnect(serverAddress: string, serverDispatch: React.Dispatch<ServerDispatchAction>, sessionID?: string, abortController?: AbortController): Promise<ServerInfo | undefined> {
  try {
    console.log('Requesting... ' + serverAddress + 'login');
    const response = await fetch(serverAddress + 'login', {
      method: 'POST',
        headers: {
          Accept: 'application/json',
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          sesID: sessionID ?? '',
          device: DeviceInfo.getDeviceNameSync(),
        }),
      signal: abortController?.signal,
    });
    const data = await response.json();
    const newSessionID: string | null = data.SessionID;
    const sessionExpired = !!sessionID && !!newSessionID && (sessionID !== newSessionID); //session is only expired if there was previously a session that doesn't match the new one
    const responseOK = response.ok || response.status === 401;
    return setState({serverAddress, sessionID: newSessionID ?? sessionID ?? '', connected: responseOK, sessionExpired}, serverDispatch);
  }
  catch (error: any) {
    console.log('Error:', error);
    if(error.name === 'AbortError') {
      //if aborted, do not set state!
      return;
    }
    return setState({serverAddress: '', sessionID: '', connected: false, sessionExpired: false}, serverDispatch);
  }
}

/**
 * Request to logout and update the state.
 * Should only directly used by automatic actions (like disconnecting when the app shuts down), for actions triggered by the user use {@link logout}.
 * @param serverInfo The current server state.
 * @param serverDispatch The state management dispatch for server state.
 * @param abortController Optional AbortController to abort the fetch request.
 * @returns ServerInfo: New state after the request.
 */
export async function setDisconnect({serverAddress, sessionID, sessionExpired }: ServerInfo, serverDispatch: React.Dispatch<ServerDispatchAction>, abortController?: AbortController): Promise<ServerInfo> {
  const newState = setState({serverAddress: '', sessionID: '', connected: false, sessionExpired: false}, serverDispatch);
  try {
    if(serverAddress) {
      const response = await fetch(serverAddress + 'logout', {
        method: 'POST',
        headers: {
          Accept: 'application/json',
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          sesID: sessionExpired ? '' : sessionID,
          device: DeviceInfo.getDeviceNameSync(),
        }),
        signal: abortController?.signal,
      });
      console.log(response.status);
    }
    return newState;
  }
  catch(e: any) {
    console.log('Error:', e);
    return newState;
  }
}

/**
 * Send a message to the server if a connection is active.
 * @param message The message to send.
 * @param server The current server state.
 * @param serverDispatch The state management dispatch for server state.
 * @param abortController Optional AbortController to abort the fetch request.
 * @returns boolean: True if the message has been send successfully, else false.
 */
export async function sendText(message: string, serverInfo: ServerInfo, serverDispatch: React.Dispatch<ServerDispatchAction>, abortController?: AbortController): Promise<boolean> {
  if (!serverInfo.connected) {
    return false;
  }
  try {
    const response = await fetch(serverInfo.serverAddress, {
      method: 'POST',
      headers: {
        Accept: 'application/json',
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        sesID: serverInfo.sessionID,
        msg: message,
      }),
      signal: abortController?.signal,
    });

    if(response.status === 401) {
      setState({...serverInfo, sessionExpired: true}, serverDispatch);
      return false;
    }
    return true;
  }
  catch (error: any) {
    console.log('Error:', error);
    if(error.name !== 'AbortError') {
      setState({serverAddress: '', sessionID: '', connected: false, sessionExpired: false}, serverDispatch);
    }
    return false;
  }
}

/**
 * Send a request to check if the connection is still active under the same address and with the same session id.
 * This doesn't trigger a connection popup on the helper.
 * @param serverInfo The current server state.
 * @param serverDispatch The state management dispatch for server state.
 * @param abortController Optional AbortController to abort the fetch request.
 * @returns ServerInfo: New state after the request.
 */
export async function checkConnection(serverInfo: ServerInfo, serverDispatch: React.Dispatch<ServerDispatchAction>, abortController?: AbortController): Promise<ServerInfo | undefined> {
  try {
    const response = await fetch(serverInfo.serverAddress + 'SessionID', {
      method: 'GET',
      headers: {
        Accept: 'application/json',
        'Content-Type': 'application/json',
      },
      signal: abortController?.signal,
    });
    const data = await response.json();
    const newSessionID: string | null = data.SessionID;
    const sessionID = await AsyncStorage.getItem('sessionID'); //need to check against the last saved ID
    const sessionExpired = !!sessionID && !!newSessionID && (sessionID !== newSessionID); //session is only expired if there was previously a session that doesn't match the new one
    setState({serverAddress: serverInfo.serverAddress, sessionID: newSessionID ?? serverInfo.sessionID, connected: response.ok, sessionExpired}, serverDispatch);
  }
  catch (error: any) {
    console.log('Error:', error);
    if(error.name === 'AbortError') {
      //if aborted, do not set state!
      return;
    }
    return setState({serverAddress: '', sessionID: '', connected: false, sessionExpired: false}, serverDispatch);
  }
}

/**
 * Currently just a wrapper for login
 * @param serverInfo The current server state.
 * @param serverDispatch The state management dispatch for server state.
 */
export async function refreshSession(serverInfo: ServerInfo, serverDispatch: React.Dispatch<ServerDispatchAction>) {
  await login(serverInfo.serverAddress, serverDispatch);
}

/**
 * Helper that keeps the state up to date.
 * @param connectionStatus The new state.
 * @param serverDispatch The state management dispatch for server state.
 * @returns ServerInfo: New state after the request.
 */
function setState(connectionStatus: ServerInfo, serverDispatch: React.Dispatch<ServerDispatchAction>): ServerInfo {
  if (connectionStatus.connected) {
    serverDispatch({type: 'connect', connectionStatus});
  }
  else {
    serverDispatch({type: 'connect', connectionStatus});
  }
  return { ...connectionStatus };
}
