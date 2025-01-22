import React from 'react';
import { ActivityIndicator, StyleProp, StyleSheet, Text, TextStyle, TouchableHighlight, View } from 'react-native';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import Styles from '../utils/Styles';
import { useServer, useServerDispatch } from '../utils/ServerContext';
import { logout, refreshSession } from '../utils/fetch';

type ConnectionStatusProps = {
  loading: boolean
}

function ConnectionStatus({loading}: ConnectionStatusProps): React.JSX.Element {
  const server = useServer();
  const dispatchServer = useServerDispatch();

  function getIPandPort() {
    let [ip, port] = ['', ''];
    if(server.serverAddress.length > 0) {
      [ip, port] = server.serverAddress.split('/').slice(-2)[0].split(':');
    }
    return {ip, port};
  }

  const { ip, port } = getIPandPort();
  const iconName = !server.connected ? 'close' : (server.sessionExpired ? 'exclamation' : 'check');

  function getConnectionIconStyle(): StyleProp<TextStyle>  {
    if(!server.connected) {
      return {
        backgroundColor: Styles.Colors.red,
      };
    }
    if (server.sessionExpired) {
      return {
        backgroundColor: Styles.Colors.secondary,
      };
    }
    return {
      backgroundColor: Styles.Colors.green,
    };
  }

  async function onRefresh() {
    await refreshSession(server, dispatchServer);
  }

  async function onDisconnectClick() {
    await logout(server, dispatchServer);
  }
  return(
    <>
      <View style={styles.connectionStatus}>
        <Text style={styles.boldText}>Connection: </Text>
          {
            loading ?
            <ActivityIndicator size="small" color={Styles.Colors.primary} />
            :
            <>
              <Text style={styles.text}>{ server.connected ? `IP: ${ip}, Port: ${port}` : 'Not connected'}</Text>
              <View style={[styles.connectionIcon, getConnectionIconStyle()]}>
                <Icon name={iconName} size={12} color="white"/>
              </View>
            </>
          }
      </View>
      {
        server.connected && server.sessionExpired
        ?
        <>
          <View style={styles.sessionExpiredContainer}>
            <Text style={styles.text}>Your last session has expired! Please check the IP and Port in the settings of your DocLens PC helper. Do they still match?</Text>
            <View style={styles.buttonContainer}>
              <TouchableHighlight style={[styles.sessionExpiredButton, styles.refreshButton]} onPress={() => onRefresh()}><Icon name="check" size={20} color="white" /></TouchableHighlight>
              <TouchableHighlight style={[styles.sessionExpiredButton, styles.cancelButton]} onPress={() => onDisconnectClick()}><Icon name="close" size={20} color="white" /></TouchableHighlight>
            </View>
          </View>
        </>
        :
        <></>
      }
    </>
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
      fontWeight: 'bold',
    },
    buttonContainer: {
      flexDirection: 'row',
      marginTop: 5,
    },
    connectionStatus: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      alignItems: 'center',
    },
    cancelButton: {
      backgroundColor: Styles.Colors.secondary,
    },
    refreshButton: {
      backgroundColor: Styles.Colors.primary,
    },
    connectionIcon: {
      width: 16,
      height: 16,
      alignItems: 'center',
      justifyContent: 'center',
      borderRadius: 8,
      marginLeft: 8,
      shadowColor: '#000',
      shadowOffset: {
        width: 0,
        height: 2,
      },
      shadowOpacity: 0.23,
      shadowRadius: 2.62,
      elevation: 4,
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
});

export default ConnectionStatus;
