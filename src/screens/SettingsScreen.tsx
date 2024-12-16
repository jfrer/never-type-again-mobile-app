import { Button, StyleSheet, Text, View } from 'react-native';
import { ParamListBase, useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import Styles from '../utils/Styles';
import { useServer, useServerDispatch } from '../utils/ServerContext';

function SettingsScreen(): React.JSX.Element {
  const navigation = useNavigation<NativeStackNavigationProp<ParamListBase>>();
  const server = useServer();
  const dispatchServer = useServerDispatch();
  function onDisconnectClick() {
    dispatchServer({type: 'disconnect', connectionStatus: {serverAddress: '', ok: false}});
  }
  return (
    <View style={styles.container}>
      <Text style={styles.text}>Status: { server.connected ? 'Connected to ' + server.serverAddress : 'Not connected'}</Text>
      <Button title="Connect manually" color={Styles.Colors.primary} onPress={() => navigation.navigate('Manual Connection')} />
      <Button title="Connect via QR-Code" color={Styles.Colors.primary} onPress={() => navigation.navigate('Connect via QR-Code')}></Button>
      <Button disabled={!server.connected} title="Disconnect" color={Styles.Colors.secondary} onPress={()=> onDisconnectClick()}></Button>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    padding: 10,
    gap: 10
  },
  text: {

  }
})

export default SettingsScreen;
