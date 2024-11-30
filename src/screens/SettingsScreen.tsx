import { Button, StyleSheet, Text, View } from 'react-native';
import { ParamListBase, useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import Styles from '../utils/Styles';
import { useServer } from '../utils/ServerContext';

function SettingsScreen(): React.JSX.Element {
  const navigation = useNavigation<NativeStackNavigationProp<ParamListBase>>();
  const server = useServer();
  return (
    <View style={styles.container}>
      <Text style={styles.text}>Status: { server.connected ? 'Connected to ' + server.serverAddress : 'Not connected'}</Text>
      <Button title="Connect Manually" color={Styles.Colors.primary} onPress={() => navigation.navigate('Manual Connection')} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    padding: 10
  },
  text: {
    marginBottom: 10
  }
})

export default SettingsScreen;
