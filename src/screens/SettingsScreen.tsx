import { Button, StyleSheet, View } from 'react-native';
import { ParamListBase, useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import Styles from '../utils/Styles';
import { useServer, useServerDispatch } from '../utils/ServerContext';
import { useCameraPermission } from 'react-native-vision-camera';
import { useContext, useEffect } from 'react';
import { logout } from '../utils/fetch';
import React from 'react';
import { InitialLoadContext } from '../utils/ContextStorage';
import ConnectionStatus from '../components/ConnectionStatus';

function SettingsScreen(): React.JSX.Element {
  const navigation = useNavigation<NativeStackNavigationProp<ParamListBase>>();
  const { hasPermission, requestPermission } = useCameraPermission();
  const server = useServer();
  const dispatchServer = useServerDispatch();
  const initialLoading = useContext(InitialLoadContext);
  async function onDisconnectClick() {
    await logout(server, dispatchServer);
  }
  useEffect(() => {
    if (!hasPermission) {
      requestPermission();
    }
  }, [hasPermission, requestPermission]);
  return (
    <View style={styles.container}>
      <ConnectionStatus loading={initialLoading} />
      <Button title="Connect manually" color={Styles.Colors.primary} onPress={() => navigation.navigate('Manual Connection')} />
      <Button title="Connect via QR-Code" color={Styles.Colors.primary} onPress={() => navigation.navigate('Connect via QR-Code')} />
      <Button disabled={!server.connected} title="Disconnect" color={Styles.Colors.secondary} onPress={()=> onDisconnectClick()} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    padding: 10,
    gap: 10,
  },
  text: {
    fontSize: 16,
  },
});

export default SettingsScreen;
