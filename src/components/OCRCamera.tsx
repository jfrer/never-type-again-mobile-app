import { useIsFocused } from '@react-navigation/native';
import { useAppState } from '@react-native-community/hooks';
import { StyleSheet, Text } from 'react-native';
import { Camera, runAtTargetFps, useCameraDevice, useCameraFormat, useCameraPermission, useFrameProcessor } from 'react-native-vision-camera';
import { Worklets } from 'react-native-worklets-core';
import {scanOCR} from '@ismaelmoreiraa/vision-camera-ocr';
import PermissionsPage from './PermissionsPage';
import { useEffect, useState } from 'react';

function OCRCamera(): React.JSX.Element {
  const device = useCameraDevice('back');
  const { hasPermission } = useCameraPermission();
  const isFocused = useIsFocused();
  const appState = useAppState();
  const isActive = isFocused && appState === 'active';
  const [targetFps] = useState(60);
  const format = useCameraFormat(device, [
    {videoResolution: 'max'},
    {photoResolution: 'max'},
  ]);

  const fps = Math.min(format?.maxFps ?? 1, targetFps);

  const onOCRResult = Worklets.createRunOnJS((ocrResult: any) => {
    console.log(ocrResult.result?.text);
  }) 

  const frameProcessor = useFrameProcessor(frame => {
    'worklet';

    // frameWidthAndHeightRef.value = {
    //   height: frame.height,
    //   width: frame.width,
    // };
    runAtTargetFps(2, ()=> {
      const data = scanOCR(frame);
      onOCRResult(data);
    })
    
    //console.log('🚀 ~ frameProcessor ~ data:', JSON.stringify(data, null, 2));

    //console.log(
    //   '🚀 ~ file: App.tsx:68 ~ frameProcessor ~ data:',
    //   data.result?.blocks.map((block: any) => block.text),
    // );
    //console.log(data.result?.text);
    //setOcr(data.result?.text);
    //ocrText.value = data.result?.text;
    //console.log(ocrText.value);
    
  }, [onOCRResult]);
  
  /*ocrText.addListener(() => {
    //console.log(ocrText.toString());
  })*/

  if (!hasPermission) {
    console.log("No permission")
    return <PermissionsPage></PermissionsPage> //TODO: Add permissions page
  }

  return (
    <>    
    { device ? 
    <Camera
      style={styles.camera}
      frameProcessor={frameProcessor}
      device={device}
      fps={fps}
      video
      format={format}
      isActive={isActive}
      enableFpsGraph={true}
      >  
    </Camera>
    :
    <Text>Device missing</Text> 
    }
    </>
  )
}

const styles = StyleSheet.create({
  camera: {
    marginTop: 0,
    width: '100%',
    height: '100%',
    flex: 1
  }
})

export default OCRCamera;