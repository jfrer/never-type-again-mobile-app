import { useState } from 'react';
import { Text, Button, StyleSheet, View, ActivityIndicator, KeyboardAvoidingView, Platform, Keyboard } from 'react-native';
import { useServer, useServerDispatch } from '../utils/ServerContext';
import FormField from './base/FormField';
import Styles from '../utils/Styles';
import React from 'react';
import { TouchableWithoutFeedback } from 'react-native-gesture-handler';
import { sendText } from '../utils/fetch';

type Props = {
  defaultText: string
  onMessageSend: () => void
}
function SendMsgForm({ defaultText, onMessageSend }: Props) {
  const [message, setMessage] = useState('');
  const [formFieldResetter, setFormFieldResetter] = useState(true);
  const server = useServer();
  const serverDispatch = useServerDispatch();
  const [loading, setLoading] = useState(false);
  async function sendMessage() {
    setLoading(true);
    await sendText(message, server, serverDispatch);
    setFormFieldResetter(!formFieldResetter);
    onMessageSend();
    setLoading(false);
  }
  return (
    <>{ !loading ?
      <KeyboardAvoidingView style={styles.container} behavior={Platform.OS === 'ios' ? 'padding' : 'height'}>
        <TouchableWithoutFeedback onPress={Keyboard.dismiss}>
          <Text>Status: { server.connected ? 'connected' : 'not connected'}</Text>
          <View style={styles.formFieldView}>
            <FormField inputStyles={styles.input} key={formFieldResetter + ''} multiline={true} numberOfLines={10} label="Edit the text:" onValidChange={setMessage} defaultText={defaultText}/>
          </View>

          <Button title="Send" color={Styles.Colors.primary} disabled={!message || !server.connected } onPress={sendMessage} />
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
    marginBottom: 10,
  },
  input: {
    minWidth: '80%',
    height: 'auto',
    padding: 10,
  },
  loadingSpinner: {
    flex: 1,
  },
});

export default SendMsgForm;
