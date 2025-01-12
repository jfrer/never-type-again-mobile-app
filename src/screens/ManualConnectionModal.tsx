import { StyleSheet, View } from 'react-native';
import IPAddressForm from '../components/IPAddressForm';

function ManualConnectionModal(): React.JSX.Element {
  return (
    <View
      style={styles.container}
    >
    <IPAddressForm/>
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
