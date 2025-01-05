import { useAppState } from '@react-native-community/hooks';
import { useIsFocused } from '@react-navigation/native';
import React, { useEffect, useRef, useState } from 'react';
import { Dimensions, StyleSheet, Text, View } from 'react-native';
import { Camera, useCameraDevice, useCameraFormat, useCameraPermission } from 'react-native-vision-camera';
import ImageEditor from '@react-native-community/image-editor';
import TextRecognition from '@react-native-ml-kit/text-recognition';
import { AreaSelectionResult } from '../../utils/Types';

type OCRCameraProps = {
  shouldScan: boolean
  selectedArea: AreaSelectionResult | undefined
  onOCRCallback: (text: string) => void
}

function OCRCamera({ shouldScan, selectedArea, onOCRCallback }: OCRCameraProps): React.JSX.Element {
  const { hasPermission, requestPermission } = useCameraPermission();
  const [ isInitialized, setIsInitialized ] = useState(false);
  const device = useCameraDevice('back');
  const isFocused = useIsFocused();
  const appState = useAppState();
  const isActive = isFocused && appState === 'active';
  const format = useCameraFormat(device, [
    { photoResolution: 'max' },
    { videoResolution: Dimensions.get('window') },
    { fps: 60 },
  ]);

  const cameraRef = useRef<Camera>(null);

  async function scanOCR() {
    if (cameraRef.current && selectedArea) {
      const photo = await cameraRef.current.takeSnapshot();

      const scaleW = photo.width / selectedArea.screenWidth;
      const scaleH = photo.height / selectedArea.screenHeight;
      const cropped = await ImageEditor.cropImage('file://' + photo.path, {
        offset: {
          x: selectedArea.x0 * scaleW,
          y: selectedArea.y0 * scaleH,
        },
        size: {
          width: selectedArea.width * scaleW,
          height: selectedArea.height * scaleH,
        },
      });

      const result = await TextRecognition.recognize(cropped.uri);
      onOCRCallback(result.text);
    }
    else {
      onOCRCallback('');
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
          fps={format?.maxFps}
          photoQualityBalance={'quality'}
          isActive={isActive && isInitialized}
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
