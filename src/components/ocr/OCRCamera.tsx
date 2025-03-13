import { useAppState } from '@react-native-community/hooks';
import { useIsFocused } from '@react-navigation/native';
import React, { useEffect, useRef, useState } from 'react';
import { StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import { Camera, PhotoFile, useCameraDevice, useCameraFormat, useCameraPermission } from 'react-native-vision-camera';

type OCRCameraProps = {
  shouldTakePhoto: boolean
  onPhotoCallback: (photo?: PhotoFile) => void
}

function OCRCamera({ shouldTakePhoto, onPhotoCallback }: OCRCameraProps): React.JSX.Element {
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

  async function takePhoto() {
    if (cameraRef.current) {
      const photo = await cameraRef.current.takePhoto();
      onPhotoCallback(photo);
    }
    else {
      onPhotoCallback(undefined);
    }
  }

  if(shouldTakePhoto) {
    takePhoto();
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
          outputOrientation="device"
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
