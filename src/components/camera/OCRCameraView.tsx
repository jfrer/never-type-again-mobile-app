import React, { useState } from "react";
import OCRCamera from "./OCRCamera";
import CameraOverlay from "./CameraOverlay";
import { Button, StyleSheet, View } from "react-native";
import Styles from "../../utils/Styles";
import { ParamListBase, useNavigation } from "@react-navigation/native";
import { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { AreaSelectionResult } from "../../utils/Types";

function OCRCameraView() {
  const navigation = useNavigation<NativeStackNavigationProp<ParamListBase>>();
  const [ocrText, setOCRText] = useState("");
  const [selectionResult, setSelectionResult] = useState<AreaSelectionResult>();
  return(
    <>
      <OCRCamera onOCRCallback={setOCRText}></OCRCamera>
      <CameraOverlay onSelectionResult={setSelectionResult}></CameraOverlay>
      {ocrText ? <View style={styles.buttonContainer}><Button title="Send" color={Styles.Colors.primary} onPress={() => navigation.push('Send Text', { text: ocrText})}></Button></View> : <></>}
    </>
  )
}

const styles = StyleSheet.create({
  buttonContainer: {
    position: 'absolute',
    bottom: 10,
    width: 70,
    alignSelf: 'center'
  }
})
export default OCRCameraView;