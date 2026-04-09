cài thư viện: 
npm install @react-native-firebase/app
npm install @react-native-firebase/auth
npm install @react-native-google-signin/google-signin

cài xong: 
cd android
./gradlew clean

lấy sha1
cd android
./gradlew signingReport

trong app/build gradle
apply plugin: 'com.google.gms.google-services'

trong android/ build gradle
classpath 'com.google.gms:google-services:4.4.0'
 
 copy file google-service.json vào thư mục android/app

//chay
npx react-native run-android