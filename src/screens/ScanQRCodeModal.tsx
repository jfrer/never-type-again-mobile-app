//import { useNavigation } from '@react-navigation/native';
import { StyleSheet, View } from 'react-native';
import QRCamera from '../components/QRCamera';
import ModalRequestHandler from '../components/LoginModalRequestHandler';
import { useState } from 'react';
function ScanQRCodeModal(): React.JSX.Element {
  const [serverAddress, setServerAddress] = useState('');
  return (
    <View
      style={styles.container}
    >
      <ModalRequestHandler serverAddress={serverAddress}>
        <QRCamera onConnectScan={setServerAddress}/>
      </ModalRequestHandler>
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

export default ScanQRCodeModal;
