import { ActivityIndicator, Button, Pressable, StyleSheet, Text, TouchableHighlight, View } from 'react-native';
import { ParamListBase, useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import Styles from '../utils/Styles';
import { useServer, useServerDispatch } from '../utils/ServerContext';
import { useCameraPermission } from 'react-native-vision-camera';
import { useContext, useEffect } from 'react';
import { logout, refreshSession } from '../utils/fetch';
import React from 'react';
import Icon  from 'react-native-vector-icons/MaterialIcons';
import { InitialLoadContext } from '../utils/ContextStorage';

function SettingsScreen(): React.JSX.Element {
  const navigation = useNavigation<NativeStackNavigationProp<ParamListBase>>();
  const { hasPermission, requestPermission } = useCameraPermission();
  const server = useServer();
  const dispatchServer = useServerDispatch();
  const initialLoading = useContext(InitialLoadContext);
  function getIPandPort() {
    let [ip, port] = ["", ""];
    if(server.serverAddress.length > 0) {
      [ip, port] = server.serverAddress.split('/').slice(-2)[0].split(':');
    }
    return {ip, port};
  }
  const { ip, port } = getIPandPort();
  async function onDisconnectClick() {
    await logout(server, dispatchServer);
  }
  function onRefresh() {
    refreshSession(server, dispatchServer);
  }
  useEffect(() => {
    if (!hasPermission) {
      requestPermission();
    }
  }, [hasPermission, requestPermission]);
  return (
    <View style={styles.container}>
    
      <View style={styles.connectionStatus}>
        <Text style={styles.boldText}>Connection: </Text>
          {
            initialLoading ?
            <ActivityIndicator size='small' color={Styles.Colors.primary}></ActivityIndicator>
            :
            <Text style={styles.text}>{ server.connected ? `IP: ${ip}, Port: ${port}`: 'Not connected'}</Text>
          }
        </View>
      {
        server.connected && server.sessionExpired 
        ?
        <>
          <View style={styles.sessionExpiredContainer}>
            <Text style={styles.text}>Your last session has expired! Please check the IP and Port in the settings of your DocLens PC helper. Do they still match?</Text>
            <View style={styles.buttonContainer}>
            <TouchableHighlight style={[styles.sessionExpiredButton, styles.refreshButton]} onPress={() => onRefresh()}><Icon name='check' size={20} color='white'></Icon></TouchableHighlight>
            <TouchableHighlight style={[styles.sessionExpiredButton, styles.cancelButton]} onPress={() => onDisconnectClick()}><Icon name='cancel' size={20} color='white'></Icon></TouchableHighlight>
            </View>
          </View>
        </>
        :
        <></>
      }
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
  boldText: {
    fontSize: 16,
    fontWeight: 'bold'
  },
  connectionStatus: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
  },
  sessionExpiredContainer: {
    flexDirection: 'column',
    marginVertical: 10,
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  sessionExpiredButton: {
    justifyContent: 'center',
    alignItems: 'center',
    width: 40,
    height: 40,
    borderRadius: 20,
    marginHorizontal: 10,
  },
  refreshButton: {
    backgroundColor: Styles.Colors.primary
  },
  cancelButton: {
    backgroundColor: Styles.Colors.secondary,
  },
  buttonContainer: {
    flexDirection: 'row'
  }
});

export default SettingsScreen;
