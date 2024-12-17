import { useAppState } from "@react-native-community/hooks";
import { ParamListBase, useIsFocused, useNavigation } from "@react-navigation/native";
import React, { useEffect, useState } from "react";
import { Button, Dimensions, StyleSheet, Text, View } from "react-native";
import { Camera, runAsync, useCameraDevice, useCameraFormat, useCameraPermission, useFrameProcessor, useSkiaFrameProcessor } from "react-native-vision-camera"
import { OCRFrame, scanOCR } from "@ismaelmoreiraa/vision-camera-ocr";
import { Worklets } from "react-native-worklets-core";
import { Skia } from "@shopify/react-native-skia";
import Styles from "../../utils/Styles";
import { NativeStackNavigationProp } from "@react-navigation/native-stack";

function OCRCamera(): React.JSX.Element {
  const navigation = useNavigation<NativeStackNavigationProp<ParamListBase>>();
  const { hasPermission, requestPermission } = useCameraPermission();
  const device = useCameraDevice('back');
  const isFocused = useIsFocused();
  const appState = useAppState();
  const isActive = isFocused && appState === "active";
  const format = useCameraFormat(device, [
    {videoResolution: Dimensions.get('window')},
    { fps: 60 }
  ]);
  const [OCRText, setOCRText] = useState('');
  const onOCRResult = Worklets.createRunOnJS((text: string) => {
    setOCRText(text);
  });

  const frameProcessor = useFrameProcessor((frame) => {
    'worklet';
    //console.log(frame.orientation);
    //console.log(device?.sensorOrientation, frame.orientation);
    runAsync(frame, () => {
      'worklet';
      const data = scanOCR(frame);
      if(data.result.text !== OCRText) {
        console.log(data.result.text);
        onOCRResult(data.result.text);
      }
    })
    
  }, [onOCRResult]);

  useEffect(() => {
    if (!hasPermission) {
      requestPermission();
    }
  }, [hasPermission, requestPermission]);

  return(
    <View style={styles.cameraContainer}>{ device ? 
      <>
        <Camera
          style={styles.camera}
          frameProcessor={frameProcessor}
          device={device}
          format={format}
          fps={format?.maxFps}
          photoQualityBalance="speed"
          video
          isActive={isActive}>
        </Camera>
        {OCRText ? <Button title="Send" color={Styles.Colors.primary} onPress={() => navigation.push('Send Text', { text: OCRText})}></Button> : <></>}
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