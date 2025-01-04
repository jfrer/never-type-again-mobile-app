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

type AreaSelectionResult = {
  width: number,
  height: number,
  x0: number,
  y0: number,
  screenWidth: number,
  screenHeight: number,
}

export { ConnectionStatus, ServerInfo, ServerDispatchAction, AreaSelectionResult };
