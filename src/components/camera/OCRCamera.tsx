import { useAppState } from '@react-native-community/hooks';
import { useIsFocused } from '@react-navigation/native';
import React, { useEffect, useRef, useState } from 'react';
import { StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import { Camera, useCameraDevice, useCameraFormat, useCameraPermission } from 'react-native-vision-camera';
import TextRecognition from '@react-native-ml-kit/text-recognition';
import { OCRState } from '../../utils/Types';

type OCRCameraProps = {
  shouldScan: boolean
  onOCRCallback: (ocrState: OCRState) => void
}

function OCRCamera({ shouldScan, onOCRCallback }: OCRCameraProps): React.JSX.Element {
  const { hasPermission, requestPermission } = useCameraPermission();
  const [ isInitialized, setIsInitialized ] = useState(false);
  const device = useCameraDevice('back');
  const isFocused = useIsFocused();
  const appState = useAppState();
  const isActive = isFocused && appState === 'active';
  const { height, width } = useWindowDimensions();
  const format = useCameraFormat(device, [
    { photoAspectRatio: height / width },
    { photoResolution: 'max' },
    { videoResolution: 'max' },
    { videoAspectRatio: height / width},
  ]);

  const cameraRef = useRef<Camera>(null);

  async function scanOCR() {
    if (cameraRef.current) {
      const photo = await cameraRef.current.takePhoto();
      const imageURI = photo.path.startsWith('file://') ? photo.path : 'file://' + photo.path;
      const result = await TextRecognition.recognize(imageURI);
      onOCRCallback({ ocrResult: { photo, result }});
    }
    else {
      onOCRCallback({ ocrResult: undefined });
    }
  }
  if(shouldScan) {
    scanOCR();
  }

  useEffect(() => {
    if (!hasPermission) {
      requestPermission();
    }
  }, [hasPermission, requestPermission]);

  return(
    <View style={styles.cameraContainer}>{
      device ?
      <>
        <Camera
          ref={cameraRef}
          style={StyleSheet.absoluteFill}
          photo
          video
          device={device}
          format={format}
          photoQualityBalance={'quality'}
          isActive={isActive && isInitialized}
          outputOrientation="preview"
          onInitialized={ () => {
            setIsInitialized(true);
          }}/>
      </>
    :
      <Text>No camera device found.</Text>
    }</View>
  );
}

const styles = StyleSheet.create({
  camera: {
    flex: 1,
    width: '100%',
    height: '100%',
  },
  cameraContainer: {
    flex: 1,
  },
});

export default OCRCamera;
