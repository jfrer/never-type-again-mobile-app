import { Text, View } from 'react-native';
import { useCameraPermission } from 'react-native-vision-camera'

function PermissionsPage (): React.JSX.Element {
  const { hasPermission, requestPermission } = useCameraPermission()
  if (!hasPermission) {
    const permissionResult = requestPermission();
    if (!permissionResult) {
      console.log("Permission denied");
    }
  }
  return(
    <View>
      <Text>
        Please enable camera permissions.
      </Text>
    </View>
  )
}

export default PermissionsPage;