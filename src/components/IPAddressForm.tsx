import { useState } from 'react';
import { Button, StyleSheet, Text, View } from 'react-native';
import FormField from './base/FormField';
import Styles from '../utils/Styles';
import React from 'react';

type IPAddressFormProps = {
  onConnectClick: (serverAddress: string) => void
}

function IPAddressForm({onConnectClick}: IPAddressFormProps): React.JSX.Element {
  const [ipAddress, setIpAdress] = useState('');
  const [port, setPort] = useState('');
  const serverAddress = 'http://' + ipAddress + ':' + port + '/'; //TODO: https

  return(
    <View style={styles.container}>
      <View><Text style={styles.header}>Manual Connection</Text></View>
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
          onPress={() => onConnectClick(serverAddress)}
          color={Styles.Colors.primary}
         />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  header: {
   fontSize: 18,
   fontWeight: 'bold',
   marginBottom: 20,
   textAlign: 'center',
  },
  formFieldView: {
    marginBottom: 10,
  },
  buttonView: {
    marginVertical: 15,
    alignItems: 'center',
  },
});

export default IPAddressForm;
