import { useCallback, useEffect, useState } from 'react';
import { ActivityIndicator, Alert, Button, StyleSheet, Text, View } from 'react-native';
import FormField from './base/FormField';
import Styles from '../utils/Styles';
import { useServerDispatch } from '../utils/ServerContext';
import React from 'react';
import { login } from '../utils/fetch';
import { useNavigation, usePreventRemove } from '@react-navigation/native';


function IPAddressForm(): React.JSX.Element {
  const navigation = useNavigation();
  const [ipAddress, setIpAdress] = useState('');
  const [port, setPort] = useState('');
  const [loading, setLoading] = useState(false);
  const [abortController, setAbortController] = useState<AbortController>();
  const serverAddress = 'http://' + ipAddress + ':' + port + '/'; //TODO: https
  const dispatchServer = useServerDispatch();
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

  async function onConnectClick() {
    setLoading(true);
    const _abortController = new AbortController();
    setAbortController(_abortController);
    await login(serverAddress, dispatchServer, undefined, _abortController);
    setLoading(false);
  }
  const abortRequest = useCallback(() => {
    if(abortController) {
      abortController.abort();
      setLoading(false);
    }
  }, [abortController]);

  useEffect(() => {
    //abortController is set => a request was fired
    if(!loading && abortController) {
      if (navigation.canGoBack()) {
        navigation.goBack();
      }
    }
  }, [loading, abortController, navigation]);
  return(
    <View>
      {loading ?
        <>
        <Text style={styles.waitingText}>{ 'Requesting to connect to ' + serverAddress }</Text>
        <ActivityIndicator size="large" color={Styles.Colors.primary} />
        <View style={styles.buttonView}>
          <Button title={'Cancel'} color={Styles.Colors.secondary} onPress={() => abortRequest()}/>
        </View>
        </>
      :
      <>
      <Text style={styles.header}>Manual Connection</Text>
      <View style={styles.formFieldView}>
        <FormField
          label="Enter IPv4 Address:"
          validationPattern={/^(\d{1,3}\.){3}\d{1,3}$/}
          invalidLabel="Not a valid IPv4 Address!"
          allowedCharsPattern={/[^0-9.]/g}
          maxLength={15}
          onValidChange={setIpAdress}
          keyboardType="numeric"
        />
      </View>
      <View style={styles.formFieldView}>
        <FormField
          label="Enter Port:"
          validationPattern={/^([1-9][0-9]{0,3}|[1-5][0-9]{4}|6[0-4][0-9]{3}|65[0-4][0-9]{2}|655[0-2][0-9]|6553[0-5])$/}
          invalidLabel="Not a valid Port!"
          allowedCharsPattern={/[^0-9]/g}
          maxLength={5}
          onValidChange={setPort}
          keyboardType="numeric"
        />
      </View>
      <View style={styles.buttonView}>
        <Button
          title="Connect"
          disabled={!ipAddress || !port}
          onPress={onConnectClick}
          color={Styles.Colors.primary}
         />
      </View>
      </>
    }
    </View>
  );
}

const styles = StyleSheet.create({
  header: {
   fontSize: 18,
   fontWeight: 'bold',
   marginBottom: 20,
  },
  formFieldView: {
    marginBottom: 10,
  },
  buttonView: {
    marginVertical: 15,
    alignItems: 'center',
  },
  waitingText: {
    marginBottom: 20,
  },
});

export default IPAddressForm;
