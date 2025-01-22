import { useNavigation, usePreventRemove } from '@react-navigation/native';
import React, { useCallback, useEffect, useState } from 'react';
import { ActivityIndicator, Alert, Button, StyleSheet, Text, View } from 'react-native';
import Styles from '../utils/Styles';
import { login } from '../utils/fetch';
import { useServerDispatch } from '../utils/ServerContext';

type LoginModalRequestHandlerProps = React.PropsWithChildren<{
  serverAddress: string,
}>

function LoginModalRequestHandler({serverAddress, children}: LoginModalRequestHandlerProps): React.JSX.Element {
  const navigation = useNavigation();
  const [loading, setLoading] = useState(false);
  const dispatchServer = useServerDispatch();
  const [abortController, setAbortController] = useState<AbortController>();

  usePreventRemove(loading, () => {
    Alert.alert(
      'Go back?',
      'The connection request is still loading. Cancel the request and go back to the settings page?',
      [
        {
          text: 'Keep waiting',
          style: 'cancel',
          onPress: () => {},
        },
        {
          text: 'Cancel and go back',
          style: 'destructive',
          onPress: () => abortRequest(),
        },
      ]
    );
  });

  const makeRequest = useCallback(async() => {
    setLoading(true);
    const _abortController = new AbortController();
    setAbortController(_abortController);
    await login(serverAddress, dispatchServer, undefined, _abortController);
    setLoading(false);
  }, [serverAddress, dispatchServer]);

  const abortRequest = useCallback(() => {
    if(abortController) {
      abortController.abort();
      setLoading(false);
    }
  }, [abortController]);


  useEffect(() => {
    const hasNotMadeRequest = !loading && !abortController;
    if(serverAddress && hasNotMadeRequest) {
      makeRequest();
    }
  }, [serverAddress, loading, abortController, makeRequest]);

  useEffect(() => {
    const requestDone = !loading && abortController;
    if(requestDone) {
      if (navigation.canGoBack()) {
        navigation.goBack();
      }
    }
  }, [loading, abortController, navigation]);

  return(
    <View style={styles.container}>
      {loading ?
        <>
          <View style={styles.loadingContainer}>
            <Text style={styles.waitingText}>{ 'Requesting to connect to ' + serverAddress }</Text>
            <ActivityIndicator size="large" color={Styles.Colors.primary} />
            <View style={styles.buttonView}>
              <Button title={'Cancel'} color={Styles.Colors.secondary} onPress={() => abortRequest()}/>
            </View>
          </View>
        </>
      :
      <>
        {children}
      </>
      }
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    height: '100%',
    width: '100%',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  buttonView: {
    marginVertical: 15,
    alignItems: 'center',
  },
  waitingText: {
    textAlign: 'center',
    marginBottom: 20,
  },
});

export default LoginModalRequestHandler;
