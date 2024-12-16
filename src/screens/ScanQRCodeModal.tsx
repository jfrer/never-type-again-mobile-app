//import { useNavigation } from '@react-navigation/native';
import { StyleSheet, View } from 'react-native';
import IPAddressForm from '../components/IPAddressForm';
import { useServer } from '../utils/ServerContext';
import { useNavigation } from '@react-navigation/native';
import { useEffect } from 'react';
import QRCamera from '../components/camera/QRCamera';

function ScanQRCodeModal(): React.JSX.Element {
  const server = useServer();
  const navigation = useNavigation();
  useEffect(() => {
    return () => {
      if (navigation.canGoBack()) {
        navigation.goBack();
      }
    }
  }, [server]);
  return (
    <View
      style={styles.container}
    >
    <QRCamera></QRCamera>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
});

export default ScanQRCodeModal;