import { useAppState } from '@react-native-community/hooks';
import { useIsFocused, useNavigation } from '@react-navigation/native';
import React, { useCallback, useEffect, useState } from 'react';
import { ActivityIndicator, Button, Dimensions, StyleSheet, Text, View } from 'react-native';
import { Camera, useCameraDevice, useCameraFormat, useCameraPermission, useCodeScanner } from 'react-native-vision-camera';
import Styles from '../../utils/Styles';
import { useServerDispatch } from '../../utils/ServerContext';
import { login } from '../../utils/fetch';

function QRCamera(): React.JSX.Element {
  const { hasPermission, requestPermission } = useCameraPermission();
  const [ isInitialized, setIsInitialized ] = useState(false);
  const [ abortController, setAbortController ] = useState<AbortController>();
  const navigation = useNavigation();
  const device = useCameraDevice('back');
  const isFocused = useIsFocused();
  const appState = useAppState();
  const isActive = isFocused && appState === 'active';
  const format = useCameraFormat(device, [
    {videoResolution: Dimensions.get('window')},
    { fps: 60 },
  ]);

  const dispatchServer = useServerDispatch();
  const [loading, setLoading] = useState(false);

  async function connect(ipAddress: string, port: string) {
    const serverAddress = 'http://' + ipAddress + ':' + port + '/'; //TODO: https
    const _abortController = new AbortController();
    setAbortController(_abortController);
    setLoading(true);
    navigation.setOptions({
      headerBackVisible: false,
    });
    await login(serverAddress, dispatchServer, undefined, _abortController);
    setLoading(false);
    if(navigation.canGoBack()) {
      navigation.goBack();
    }
  }

  const abortRequest = useCallback(() => {
    if(abortController) {
      abortController.abort();
      setLoading(false);
      if (navigation.canGoBack()) {
        navigation.goBack();
      }
    }
  }, [abortController, navigation]);

  const codeScanner = useCodeScanner({
    codeTypes: ['qr'],
    onCodeScanned: (codes) => {
      if(codes[0].value && isValidCodeValue(codes[0].value)){
        const [ip, port] = codes[0].value.split(':');
        connect(ip, port);
      }
    },
  });

  function isValidCodeValue(codeValue: string) {
    const [ip, port] = codeValue.split(':');
    const ipRegExp = /^(\d{1,3}\.){3}\d{1,3}$/;
    const portRegExp = /^([1-9][0-9]{0,3}|[1-5][0-9]{4}|6[0-4][0-9]{3}|65[0-4][0-9]{2}|655[0-2][0-9]|6553[0-5])$/;
    return ipRegExp.test(ip) && portRegExp.test(port);
  }

  useEffect(() => {
    if (!hasPermission) {
      requestPermission();
    }
  }, [hasPermission, requestPermission]);

  return(
    <View style={styles.cameraContainer}>
      { loading ?
      <>
        <ActivityIndicator size="large" color={Styles.Colors.primary} />
        <View style={styles.buttonView}>
          <Button title={'Cancel'} color={Styles.Colors.secondary} onPress={() => abortRequest()}/>
        </View>
      </>
      :
      device ?
      <>
        <Camera
          style={styles.camera}
          device={device}
          format={format}
          fps={format?.maxFps}
          photoQualityBalance="speed"
          video
          codeScanner={codeScanner}
          isActive={isActive && isInitialized}
          onInitialized={ () => {
            setIsInitialized(true);
          }}/>

      </>
    :
      <Text>No device</Text>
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
    justifyContent: 'center',
    alignItems: 'center',
  },
  buttonView: {
    marginVertical: 15,
    alignItems: 'center',
  },
});

export default QRCamera;
