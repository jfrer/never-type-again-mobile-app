//import { useNavigation } from '@react-navigation/native';
import { StyleSheet, View } from 'react-native';
import IPAddressForm from '../components/IPAddressForm';

function ManualConnectionModal(): React.JSX.Element {
  //const navigation = useNavigation();
  //TODO: watch if change go back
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
