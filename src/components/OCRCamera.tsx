import { useAppState } from "@react-native-community/hooks";
import { useIsFocused } from "@react-navigation/native";
import React, { useState } from "react";
import { StyleSheet, Text, View } from "react-native";
import { Camera, useCameraDevice, useCameraFormat, useCameraPermission, useFrameProcessor } from "react-native-vision-camera"
import PermissionsPage from "./PermissionsPage";
import { scanOCR } from "@ismaelmoreiraa/vision-camera-ocr";

function OCRCamera(): React.JSX.Element {
  const device = useCameraDevice('back');
  const isFocused = useIsFocused();
  const appState = useAppState();
  const isActive = isFocused && appState === "active";
  const [targetFps] = useState(60);
  const format = useCameraFormat(device, [
    {videoResolution: 'max'},
    {photoResolution: 'max'},
  ]);
  const fps = Math.min(format?.maxFps ?? 1, targetFps);

  const { hasPermission } = useCameraPermission();
  
  const frameProcessor = useFrameProcessor((frame) => {
    'worklet';
    const data = scanOCR(frame);
    console.log(data.result?.text);
  }, []);

  if (!hasPermission) {
    return <PermissionsPage/>
  }
  console.log("has permission")
  return(
    <View style={styles.cameraContainer}>{ device ? 
      <Camera
        style={styles.camera}
        frameProcessor={frameProcessor}
        device={device}
        format={format}
        fps={fps}
        isActive={isActive}>

    </Camera>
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