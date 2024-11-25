declare interface ConnectionStatus {
  serverAddress: string
  ok: boolean
}

declare interface ServerInfo {
  serverAddress: string,
  connected: boolean
}

declare interface ServerDispatchAction {
  type: 'connect' | 'disconnect'
  connectionStatus: ConnectionStatus
}

export { ConnectionStatus, ServerInfo, ServerDispatchAction };
