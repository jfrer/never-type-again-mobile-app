import { TextRecognitionResult } from '@react-native-ml-kit/text-recognition';
import { PhotoFile } from 'react-native-vision-camera';

declare interface ServerInfo {
  serverAddress: string,
  sessionID: string,
  connected: boolean,
  sessionExpired: boolean,
}

declare interface ServerDispatchAction {
  type: 'connect' | 'disconnect'
  connectionStatus: ServerInfo
}

type AreaSelectionResult = {
  width: number,
  height: number,
  x0: number,
  y0: number,
  screenWidth: number,
  screenHeight: number,
}

/**
 * All values should be in [0, 1]
 */
type AreaSelectionNormalized = {
  widthFactor: number,
  heightFactor: number,
  left: number,
  top: number,
}

type OCRState = {
  ocrResult?: OCRResult
}

type OCRResult = {
  photo: PhotoFile,
  result: TextRecognitionResult
}

type OCRDispatchAction = {
  type: 'set' | 'unset',
  ocrResult?: OCRResult
}

export { ServerInfo, ServerDispatchAction, AreaSelectionResult, AreaSelectionNormalized, OCRState, OCRResult, OCRDispatchAction };
