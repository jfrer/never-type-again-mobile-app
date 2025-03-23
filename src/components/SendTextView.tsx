import { useCallback, useEffect, useRef, useState } from 'react';
import { Button, StyleSheet, View, ActivityIndicator, KeyboardAvoidingView, Platform, Keyboard } from 'react-native';
import { useServer, useServerDispatch } from '../utils/ServerContext';
import FormField from './base/FormField';
import Styles from '../utils/Styles';
import React from 'react';
import { TouchableWithoutFeedback } from 'react-native-gesture-handler';
import { checkConnection, sendText } from '../utils/fetch';
import { useNavigation, usePreventRemove } from '@react-navigation/native';
import ConnectionStatus from './ConnectionStatus';

type SendTextViewProps = {
  defaultText: string
  onMessageSend: () => void
}
function SendTextView({ defaultText, onMessageSend }: SendTextViewProps) {
  const navigation = useNavigation();
  const [message, setMessage] = useState('');
  const [formFieldResetter, setFormFieldResetter] = useState(true);
  const server = useServer();
  const serverDispatch = useServerDispatch();
  const serverInfoRef = useRef({...server});
  const serverDispatchRef = useRef(serverDispatch);
  const [loading, setLoading] = useState(false);
  const [loadingConnectionStatus, setLoadingConnectionStatus] = useState(false);
  const [sendMessageAbortController, setSendMessageAbortController] = useState<AbortController>();
  const [connectionStatusAbortController, setConnectionStatusAbortController] = useState<AbortController>();

  usePreventRemove(loading || loadingConnectionStatus, ({data}) => {
    if (loading) {
      abortSendingMessage(); //TODO: maybe promt user via an alert
    }
    if (loadingConnectionStatus) {
      abortConnectionCheck();
    }
    navigation.dispatch(data.action);
  });

  async function sendMessage() {
    setLoading(true);
    const _abortController = new AbortController();
    setSendMessageAbortController(_abortController);
    const success = await sendText(message, server, serverDispatch, _abortController);
    if (success) {
      setFormFieldResetter(!formFieldResetter);
      onMessageSend();
    }
    setLoading(false);
  }

  const checkConnectionStatus = useCallback(async () => {
    setLoadingConnectionStatus(true);
    const _abortController = new AbortController();
    setConnectionStatusAbortController(_abortController);
    await checkConnection(serverInfoRef.current, serverDispatchRef.current, _abortController);
    setLoadingConnectionStatus(false);
  }, []);

  function abortSendingMessage() {
    if(sendMessageAbortController) {
      sendMessageAbortController.abort();
      setLoading(false);
    }
  }
  function abortConnectionCheck() {
    if(connectionStatusAbortController) {
      connectionStatusAbortController.abort();
      setLoadingConnectionStatus(false);
    }
  }

  useEffect(() => {
    serverInfoRef.current = {...server};
  }, [server]);

  useEffect(() => {
    serverDispatchRef.current = serverDispatch;
  }, [serverDispatch]);

  useEffect(() => {
    checkConnectionStatus();
  }, [checkConnectionStatus]);

  return (
    <>{ !loading ?
      <KeyboardAvoidingView style={styles.container} behavior={Platform.OS === 'ios' ? 'padding' : 'height'}>
        <TouchableWithoutFeedback onPress={Keyboard.dismiss}>
          <ConnectionStatus loading={loadingConnectionStatus} />
          <View style={styles.formFieldView}>
            <FormField inputStyles={styles.input} key={formFieldResetter + ''} multiline={true} numberOfLines={10} label="Edit the text:" onValidChange={setMessage} defaultText={defaultText}/>
          </View>
          <View style={styles.buttonView}>
            <Button title="Send" color={Styles.Colors.primary} disabled={!message || loadingConnectionStatus || !server.connected || server.sessionExpired} onPress={sendMessage} />
          </View>
        </TouchableWithoutFeedback>
    </KeyboardAvoidingView>
    :
    <View>
      <ActivityIndicator style={styles.loadingSpinner} size="large" color={Styles.Colors.primary} />
    </View> }
    </>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  formFieldView : {
    marginVertical: 10,
    alignSelf: 'center',
  },
  buttonView: {
    width: '100%',
    alignSelf: 'center',
  },
  input: {
    width: '100%',
    minWidth: '100%',
    maxWidth: '100%',
    height: 'auto',
    padding: 10,
  },
  loadingSpinner: {
    flex: 1,
  },
});

export default SendTextView;
