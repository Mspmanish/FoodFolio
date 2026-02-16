import { PermissionsAndroid, Platform } from "react-native";

export const requestCameraPermission = async () => {
  if (Platform.OS !== "android") return true;
  const granted = await PermissionsAndroid.request(
    PermissionsAndroid.PERMISSIONS.CAMERA
  );
  return granted === PermissionsAndroid.RESULTS.GRANTED;
};

export const requestGalleryPermission = async () => {
  if (Platform.OS !== "android") return true;

  const permission =
    Platform.Version >= 33
      ? PermissionsAndroid.PERMISSIONS.READ_MEDIA_IMAGES
      : PermissionsAndroid.PERMISSIONS.READ_EXTERNAL_STORAGE;

  const granted = await PermissionsAndroid.request(permission);
  return granted === PermissionsAndroid.RESULTS.GRANTED;
};
