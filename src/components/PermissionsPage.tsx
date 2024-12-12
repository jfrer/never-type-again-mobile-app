import React from "react";
import { Text, View } from "react-native";
import { useCameraPermission } from "react-native-vision-camera";

function PermissionsPage(): React.JSX.Element {
  const { hasPermission, requestPermission } = useCameraPermission();
  if (!hasPermission) {
    const permission = requestPermission();
  }
  return(
   <View>
    <Text>Please grant permission!</Text>
   </View>
  )
}

export default PermissionsPage;