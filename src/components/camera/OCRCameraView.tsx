import React, { useState } from "react";
import OCRCamera from "./OCRCamera";
import CameraOverlay from "./CameraOverlay";
import { ActivityIndicator, Button, StyleSheet, View } from "react-native";
import Styles from "../../utils/Styles";
import { ParamListBase, useNavigation } from "@react-navigation/native";
import { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { AreaSelectionResult } from "../../utils/Types";

function OCRCameraView() {
  const navigation = useNavigation<NativeStackNavigationProp<ParamListBase>>();
  const [selectionResult, setSelectionResult] = useState<AreaSelectionResult>();
  const [shouldScan, setShouldScan] = useState<boolean>(false);
  
  function onScanResult (ocrText: string) {
    if(shouldScan) {
      setShouldScan(false);
      console.log(ocrText);
      navigation.push('Send Text', { text: ocrText})
    }
  }
  return(
    <>
      <OCRCamera shouldScan={shouldScan} selectedArea={selectionResult} onOCRCallback={onScanResult}></OCRCamera>
      <CameraOverlay onSelectionResult={setSelectionResult}></CameraOverlay>
      { shouldScan ? <ActivityIndicator style={StyleSheet.absoluteFill} size='large' color={Styles.Colors.primary}></ActivityIndicator> : <></>}
      <View style={styles.buttonContainer}>
        <Button disabled={shouldScan} title="Scan" color={Styles.Colors.primary} onPress={() => setShouldScan(true)}>       
        </Button>
      </View>
    </>
  )
}

const styles = StyleSheet.create({
  buttonContainer: {
    position: 'absolute',
    bottom: 10,
    width: 70,
    alignSelf: 'center'
  },
  loadingSpinner: {
    position: 'absolute',
    left: 0,
    right: 0,
    top: 0,
    bottom: 0,
  }
})
export default OCRCameraView;