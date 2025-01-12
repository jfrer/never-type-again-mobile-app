//import { useNavigation } from '@react-navigation/native';
import { StyleSheet, View } from 'react-native';
import QRCamera from '../components/camera/QRCamera';

function ScanQRCodeModal(): React.JSX.Element {
  return (
    <View
      style={styles.container}
    >
    <QRCamera />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
});

export default ScanQRCodeModal;
