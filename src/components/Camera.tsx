import { useCameraPermission } from 'react-native-vision-camera'

function Camera(): React.JSX.Element {
  const { hasPermission, requestPermission } = useCameraPermission();
  return (
    <Camera>
      
    </Camera>
  )
}

