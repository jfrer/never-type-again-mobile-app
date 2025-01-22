import { StyleSheet, View } from 'react-native';
import IPAddressForm from '../components/IPAddressForm';
import LoginModalRequestHandler from '../components/LoginModalRequestHandler';
import { useState } from 'react';

function ManualConnectionModal(): React.JSX.Element {
  const [serverAddress, setServerAddress] = useState('');
  return (
    <View
      style={styles.container}
    >
      <LoginModalRequestHandler serverAddress={serverAddress}>
        <IPAddressForm onConnectClick={setServerAddress}/>
      </LoginModalRequestHandler>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',

  },
});

export default ManualConnectionModal;
