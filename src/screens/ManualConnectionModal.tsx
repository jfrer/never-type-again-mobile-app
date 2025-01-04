//import { useNavigation } from '@react-navigation/native';
import { StyleSheet, View } from 'react-native';
import IPAddressForm from '../components/IPAddressForm';
import { useServer } from '../utils/ServerContext';
import { useNavigation } from '@react-navigation/native';
import { useEffect } from 'react';

function ManualConnectionModal(): React.JSX.Element {
  const server = useServer();
  const navigation = useNavigation();
  useEffect(() => {
    return () => {
      if (navigation.canGoBack()) {
        navigation.goBack();
      }
    };
  }, [server, navigation]);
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
