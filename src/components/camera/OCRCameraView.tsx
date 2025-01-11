import React, { useState } from 'react';
import OCRCamera from './OCRCamera';
import { ActivityIndicator, Button, StyleSheet, View } from 'react-native';
import Styles from '../../utils/Styles';
import { ParamListBase, useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { useOCRResultDispatch } from '../../utils/OCRScanContext';
import { OCRState } from '../../utils/Types';

function OCRCameraView() {
  const navigation = useNavigation<NativeStackNavigationProp<ParamListBase>>();
  const OCRDispatch = useOCRResultDispatch();
  const [shouldScan, setShouldScan] = useState<boolean>(false);

  function onScanResult ({ocrResult}: OCRState) {
    if(shouldScan) {
      setShouldScan(false);
      //navigation.push('Send Text', { text: ocrText});
      OCRDispatch({ type: 'set', ocrResult });
      if (ocrResult) {
        navigation.push('Select the Text Area');
      }
    }
  }
  return(
    <>
      <OCRCamera shouldScan={shouldScan} onOCRCallback={onScanResult} />
      { shouldScan ? <ActivityIndicator style={StyleSheet.absoluteFill} size="large" color={Styles.Colors.primary} /> : <></>}
      <View style={styles.buttonContainer}>
        <Button disabled={shouldScan} title="Scan" color={Styles.Colors.primary} onPress={() => setShouldScan(true)} />
      </View>
    </>
  );
}

const styles = StyleSheet.create({
  buttonContainer: {
    position: 'absolute',
    bottom: 10,
    width: 70,
    alignSelf: 'center',
  },
  loadingSpinner: {
    position: 'absolute',
    left: 0,
    right: 0,
    top: 0,
    bottom: 0,
  },
});
export default OCRCameraView;
