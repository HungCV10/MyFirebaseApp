import React, { useState, useEffect } from 'react';
import { View, Text, TextInput, Button, StyleSheet, Alert } from 'react-native';
import auth from '@react-native-firebase/auth';
import { GoogleSignin } from '@react-native-google-signin/google-signin';
import { FirebaseAuthTypes } from '@react-native-firebase/auth';

import { PermissionsAndroid, Platform } from 'react-native';
import messaging from '@react-native-firebase/messaging';


const App = () => {
// notice-----------
  async function requestUserPermission() {
    if (Platform.OS === 'android' && Platform.Version >= 33) {
      await PermissionsAndroid.request(
        PermissionsAndroid.PERMISSIONS.POST_NOTIFICATIONS
      );
    }
  }

  useEffect(() => {
    async function init() {
      // Yêu cầu quyền trước (Android 13+ và iOS)
      await requestUserPermission();
      const authStatus = await messaging().requestPermission();
      const enabled =
        authStatus === messaging.AuthorizationStatus.AUTHORIZED ||
        authStatus === messaging.AuthorizationStatus.PROVISIONAL;

      if (enabled) {
        console.log('Authorization status:', authStatus);
      }

      try {
        const token = await messaging().getToken();
        console.log('FCM TOKEN:', token);
      } catch (error) {
        console.log('Lỗi khi lấy FCM token:', error);
      }
    }

    init();
  }, []);

  useEffect(() => {
    const unsubscribe = messaging().onMessage(async remoteMessage => {
      console.log('Foreground Message:', remoteMessage);
      Alert.alert('Có thông báo mới!', remoteMessage.notification?.title || 'Thông báo');
    });

    return unsubscribe;
  }, []);
// notice-----------

  //
  const [initializing, setInitializing] = useState(true);
  const [user, setUser] = useState<FirebaseAuthTypes.User | null>(null);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  // Theo dõi trạng thái đăng nhập
  function onAuthStateChanged(user:any) {
    setUser(user);
    if (initializing) setInitializing(false);
  }

  useEffect(() => {
    GoogleSignin.configure({
      webClientId:
        '293197546387-sdg86qfifndl7inf5vam95bnu2em7dkt.apps.googleusercontent.com'
    });

    const subscriber = auth().onAuthStateChanged(onAuthStateChanged);
    return subscriber;
  }, []);


  const register = async () => {
    try {
      await auth().createUserWithEmailAndPassword(email, password);
      Alert.alert('Đăng ký thành công');
    } catch (error:any) {
      Alert.alert(error.message);
    }
  };

  const login = async () => {
    try {
      await auth().signInWithEmailAndPassword(email, password);
      Alert.alert('Đăng nhập thành công');
    } catch (error:any) {
      Alert.alert(error.message);
    }
  };

  const logout = async () => {
    try {
      await auth().signOut();
      await GoogleSignin.signOut(); // nếu đã login google
      Alert.alert('Đăng xuất thành công');
    } catch (error:any) {
      Alert.alert(error.message);
    }
  };

 // đăng nhập bằng google
  async function onGoogleButtonPress() {
    console.log("Google button pressed");
    try {
      await GoogleSignin.hasPlayServices({ showPlayServicesUpdateDialog: true });

      const result: any = await GoogleSignin.signIn();
      console.log("abc", result);

      const idToken = result?.data?.idToken;
      console.log("abc", idToken);
      if (!idToken) {
        throw new Error('Không có idToken trả về từ Google');
      }

      const googleCredential = auth.GoogleAuthProvider.credential(idToken);
      await auth().signInWithCredential(googleCredential);

      console.log('Đăng nhập Google + Firebase thành công!');
    } catch (error: any) {
      console.log('Google Sign-In Error:', error.message);
    }
  }


  if (initializing) return null;

  return (
    <View style={styles.container}>
      {user ? (
        <>
          <Text style={styles.title}>Xin chào: </Text>
          <Text>{user.email}</Text>

          <Button title="Đăng xuất" onPress={logout} />
        </>
      ) : (
        <>
          <Text style={styles.title}>Firebase Auth</Text>
          <TextInput
            placeholder="Email"
            value={email}
            onChangeText={setEmail}
            style={styles.input}
          />

          <TextInput
            placeholder="Password"
            value={password}
            onChangeText={setPassword}
            secureTextEntry
            style={styles.input}
          />

          <Button title="Đăng ký" onPress={register} />
          <Button title="Đăng nhập" onPress={login} />
      <Button title="Đăng nhập google" onPress={onGoogleButtonPress} />
        </>
      )}
    </View>
  );
};

export default App;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    padding: 20,
  },
  input: {
    borderWidth: 1,
    marginBottom: 10,
    padding: 10,
    borderRadius: 5,
  },
  title: {
    fontSize: 20,
    marginBottom: 20,
    fontWeight: 'bold',
  },
});