import { useAppState } from "@react-native-community/hooks";
import { ParamListBase, useIsFocused, useNavigation } from "@react-navigation/native";
import React, { DependencyList, useEffect, useState } from "react";
import { Button, Dimensions, StyleSheet, Text, View } from "react-native";
import { Camera, Frame, FrameInternal, runAsync, useCameraDevice, useCameraFormat, useCameraPermission, useFrameProcessor } from "react-native-vision-camera"
import { OCRFrame, scanOCR } from "@ismaelmoreiraa/vision-camera-ocr";
import { useSharedValue, useWorklet, Worklets } from "react-native-worklets-core";
import { AreaSelectionResult } from "../../utils/Types";

type OCRCameraProps = {
  shouldScan: boolean
  selectedArea: AreaSelectionResult | undefined
  onOCRCallback: (text: string) => void
}

function OCRCamera({ shouldScan, selectedArea, onOCRCallback }: OCRCameraProps): React.JSX.Element {
  const { hasPermission, requestPermission } = useCameraPermission();
  const device = useCameraDevice('back');
  const isFocused = useIsFocused();
  const appState = useAppState();
  const isActive = isFocused && appState === "active";
  const format = useCameraFormat(device, [
    {videoResolution: Dimensions.get('window')},
    { fps: 60 }
  ]);

  const onOCRResult = Worklets.createRunOnJS((ocrFrame: OCRFrame) => {
    onOCRCallback(ocrFrame.result.text);
  });

  const hasToScan = useSharedValue(false);
  useEffect(() => {
    hasToScan.value = shouldScan;
  }, [shouldScan])

  //from here till the commented out frame processor: heavy workaround for broken runAsync function in production, credits: https://github.com/luicfrr/react-native-vision-camera-face-detector/blob/4d3629e426feadbdb9e223b025b9cfd7acc60af6/src/Camera.tsx#L136-L143
  type UseWorkletType = (
    frame: FrameInternal
  ) => Promise<void>
  
  type UseRunInJSType = (
    ocrFrame: OCRFrame,
    frame: Frame
  ) => Promise<void | Promise<void>>
  
  type CallbackType = (
    ocrFrame: OCRFrame,
    frame: Frame
  ) => void | Promise<void>

  /**
    * Create a Worklet function that persists between re-renders.
    * The returned function can be called from both a Worklet context and the JS context, but will execute on a Worklet context.
    *
    * @param {function} func The Worklet. Must be marked with the `'worklet'` directive.
    * @param {DependencyList} dependencyList The React dependencies of this Worklet.
    * @returns {UseWorkletType} A memoized Worklet
  */
  function useWorklet(
    func: ( frame: FrameInternal ) => void,
    dependencyList: DependencyList
  ): UseWorkletType {
    const worklet = React.useMemo( () => {
      const context = Worklets.defaultContext
      return context.createRunAsync( func )
    }, dependencyList )

    return worklet
  }

  /**
   * Create a Worklet function that runs the giver function on JS context.
   * The returned function can be called from a Worklet to hop back to the JS thread.
   * 
   * @param {function} func The Worklet. Must be marked with the `'worklet'` directive.
   * @param {DependencyList} dependencyList The React dependencies of this Worklet.
   * @returns {UseRunInJSType} a memoized Worklet
   */
  function useRunInJS(
    func: CallbackType,
    dependencyList: DependencyList
  ): UseRunInJSType {
    return React.useMemo( () => (
      Worklets.createRunOnJS( func )
    ), dependencyList )
  }
  
  const isAsyncContextBusy = useSharedValue( false )

  /** 
   * Throws logs/errors back on js thread
   */
  const logOnJs = Worklets.createRunOnJS( (
    log: string,
    error?: Error
  ) => {
    if ( error ) {
      console.error( log, error.message ?? JSON.stringify( error ) )
    } else {
      console.log( log )
    }
  } )

   /**
   * Runs on OCR result callback on js thread
   */
   const runOnJs = useRunInJS( onOCRResult, [
    onOCRResult
  ] )

  /**
   * Async context that will handle OCR
   */
  const runOnAsyncContext = useWorklet( (
    frame: FrameInternal
  ) => {
    'worklet'
    try {
      const data = scanOCR( frame )
      // increment frame count so we can use frame on 
      // js side without frame processor getting stuck
      frame.incrementRefCount()
      runOnJs(
        data,
        frame
      ).finally( () => {
        'worklet'
        // finally decrement frame count so it can be dropped
        frame.decrementRefCount()
      } )
    } catch ( error: any ) {
      logOnJs( 'Execution error:', error )
    } finally {
      frame.decrementRefCount()
      isAsyncContextBusy.value = false
    }
  }, [
    scanOCR,
    runOnJs
  ] )

  /**
   * Use OCR on frame on an async context without blocking camera preview
   * 
   * @param {Frame} frame Current frame
   */
  function runAsync( frame: Frame ) {
    'worklet'
    if ( isAsyncContextBusy.value ) return
    // set async context as busy
    isAsyncContextBusy.value = true
    // cast to internal frame and increment ref count
    const internal = frame as FrameInternal
    internal.incrementRefCount()
    // detect faces in async context
    runOnAsyncContext( internal )
  }

  /**
   * Camera frame processor
   */
  const frameProcessor = useFrameProcessor( ( frame ) => {
    'worklet'
    if (hasToScan.value) {
      if(!isAsyncContextBusy.value) { 
        hasToScan.value = false 
      };
      runAsync( frame )
    }
  }, [ runOnAsyncContext ] )

  /*
  const frameProcessor = useFrameProcessor((frame) => {
    'worklet';
    runAsync(frame, () => {
      'worklet'
      const data = scanOCR(frame);
      if(data.result.text !== OCRText) {
        //console.log(data.result.text);
        onOCRResult(data);
      }
    })
    
  }, [onOCRResult]);*/

  useEffect(() => {
    if (!hasPermission) {
      requestPermission();
    }
  }, [hasPermission, requestPermission]);

  return(
    <View style={styles.cameraContainer}>{ device ? 
      <>
        <Camera
          style={StyleSheet.absoluteFill}
          frameProcessor={frameProcessor}
          device={device}
          format={format}
          fps={format?.maxFps}
          photoQualityBalance={"speed"}   
          isActive={isActive}>
        </Camera>
      </>
    :
      <Text>No device</Text>
    }</View>
  )
}

const styles = StyleSheet.create({
  camera: {
    flex: 1,
    width: '100%',
    height: '100%'
  },
  cameraContainer: {
    flex: 1
  }
})

export default OCRCamera;