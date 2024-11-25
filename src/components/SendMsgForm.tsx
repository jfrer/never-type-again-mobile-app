import { useState } from "react";
import { Text, Button, StyleSheet, View } from "react-native";
import { useServer } from "../utils/ServerContext";
import FormField from "./base/FormField";
import Styles from "../utils/Styles";

function SendMsgForm() {
  const [message, setMessage] = useState('');
  const [formFieldResetter, setFormFieldResetter] = useState(true);
  const server = useServer();
  async function sendMessage() {
    try {
      if (server.connected) {
       await fetch(server.serverAddress, {
        method: 'POST',
        headers: {
          Accept: 'application/json',
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          msg: message,
        }),
        });
        setFormFieldResetter(!formFieldResetter)
      }
    }
    catch (error: any) {
      console.log(error);
    }
  }
  return (
    <>
    <Text>Address of your PC: { server.serverAddress }</Text>
    <Text>Status: { server.connected ? 'connected' : 'not connected'}</Text>
    <View style={styles.formFieldView}>
      <FormField key={formFieldResetter + ''} label="Enter a message" onValidChange={setMessage}></FormField>
    </View>
    
    <Button title='Send' color={Styles.Colors.primary} disabled={!message || !server.connected } onPress={sendMessage}></Button>
    </>
  )
}

const styles = StyleSheet.create({
  formFieldView : {
    marginBottom: 10
  }
})

export default SendMsgForm