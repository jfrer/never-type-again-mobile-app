import { useState } from 'react';
import { ActivityIndicator, Button, StyleSheet, Text, View } from 'react-native';
import FormField from './base/FormField';
import Styles from '../utils/Styles';
import { ConnectionStatus } from '../utils/Types';
import { useServerDispatch } from '../utils/ServerContext';
import React from 'react';


function IPAddressForm(): React.JSX.Element {
  const [ipAddress, setIpAdress] = useState('');
  const [port, setPort] = useState('');
  const [loading, setLoading] = useState(false);
  const serverAddress = 'http://' + ipAddress + ':' + port + '/'; //TODO: https
  const dispatchServer = useServerDispatch();

  async function onConnectClick() {
    setLoading(true);
    try {
      console.log('Requesting... ' + serverAddress);
      const response = await fetch(serverAddress);
      handleConnection({serverAddress: serverAddress, ok: response.ok});
    }
    catch (e: any) {
      handleConnection({serverAddress: serverAddress, ok: false});
      console.log('Error:', e);
    }
  }

  function handleConnection(connectionStatus: ConnectionStatus) {
    dispatchServer({type: 'connect', connectionStatus});
    setLoading(false);
  }

  return(
    <View>
      {loading ?
        <>
        <Text style={styles.waitingText}>{ "Requesting to connect to" + serverAddress }</Text>
        <ActivityIndicator size="large" color={Styles.Colors.primary}></ActivityIndicator>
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
    marginBottom: 20
  }
});

export default IPAddressForm;
