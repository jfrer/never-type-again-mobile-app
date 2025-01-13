import React, { createContext, Dispatch, useContext, useReducer } from 'react';
import { ServerDispatchAction, ServerInfo } from './Types';

const initialServerInfo = {
  serverAddress: '',
  sessionID: '',
  connected: false,
  sessionExpired: false,
};

const ServerContext = createContext<ServerInfo>(initialServerInfo);

const ServerDispatchContext = createContext<Dispatch<ServerDispatchAction>>({} as Dispatch<ServerDispatchAction>);

type ServerContextProviderProps = {
  children: React.JSX.Element
}

export function ServerContextProvider({children}: ServerContextProviderProps): React.JSX.Element {
  const [serverInfo, dispatch] = useReducer(
    serverInfoReducer,
    initialServerInfo
  );

  return (
    <ServerContext.Provider value={serverInfo}>
       <ServerDispatchContext.Provider value={dispatch}>
          {children}
        </ServerDispatchContext.Provider>
    </ServerContext.Provider>
  );
}

export function useServer() {
  return useContext(ServerContext);
}

export function useServerDispatch() {
  return useContext(ServerDispatchContext);
}

function serverInfoReducer(serverInfo: ServerInfo, action: ServerDispatchAction): ServerInfo {
  switch (action.type) {
    case 'connect': {
      return { 
        serverAddress: action.connectionStatus.serverAddress, 
        sessionID: action.connectionStatus.sessionID,
        connected: action.connectionStatus.connected,
        sessionExpired: action.connectionStatus.sessionExpired
      };
    }
    case 'disconnect': {
      return { 
        serverAddress: serverInfo.serverAddress,
        sessionID: serverInfo.sessionID,
        connected: false,
        sessionExpired: false,
      };
    }
    default: {
      throw Error('Unknown action: ' + action.type);
    }
  }
}
