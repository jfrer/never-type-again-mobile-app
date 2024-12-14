import React from "react";
import { StyleSheet, Text, View } from "react-native";
import { useCameraPermission } from "react-native-vision-camera";

function PermissionsPage(): React.JSX.Element {
  const { hasPermission, requestPermission } = useCameraPermission();
  if (!hasPermission) {
    const permission = requestPermission();
  }
  return(
   <View style={styles.container}>
    <Text>This app needs your permission to use the camera! Please enable it in the settings.</Text>
   </View>
  )
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    marginHorizontal: 10
  }
})

export default PermissionsPage;