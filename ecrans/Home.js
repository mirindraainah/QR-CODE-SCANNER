import React from 'react';
import { StyleSheet, View, Text, TouchableOpacity, ImageBackground, ActivityIndicator, ScrollView } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { Button } from 'react-native-elements';
import * as ImagePicker from 'expo-image-picker';
import { BarCodeScanner } from 'expo-barcode-scanner';
import { manipulateAsync, SaveFormat } from 'expo-image-manipulator';
import { useFonts } from 'expo-font';
import AppLoading from 'expo-app-loading'

export default function Home() {
  const navigation = useNavigation();
  const [imageUri, setImageUri] = React.useState(null);
  const [scannedData, setScannedData] = React.useState(null);
  const [loading, setLoading] = React.useState(false);

  const [fontsLoaded] = useFonts({
    'Australian': require('../assets/fonts/Australian_Signature.otf'),
    'playwrite': require('../assets/fonts/playwrite.ttf'),
    'montserrat': require('../assets/fonts/Montserrat-Regular.ttf'),
  });

  React.useEffect(() => {
    navigation.setOptions({
      headerTitle: '',
      headerTransparent: true,
      headerTintColor: '#fff',
    });
  }, [navigation]);

  if (!fontsLoaded) {
    return (
     <AppLoading/>
    );
  }

  const resetScan = () => {
    setImageUri(null);
    setScannedData(null);
  };

  const scanimg = async () => {
    resetScan();

    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (status !== 'granted') {
      alert('Permission requise!');
      return;
    }

    let result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: false,
      quality: 1,
    });

    if (!result.canceled) {
      setLoading(true);
      const resizedImageUri = await resizeImage(result.assets[0].uri);
      setImageUri(resizedImageUri);
      await scanImage(resizedImageUri);
      setLoading(false);
    }
  };

  const resizeImage = async (uri) => {
    const resizedImage = await manipulateAsync(
      uri,
      [{ resize: { width: 800 } }],
      { compress: 1, format: SaveFormat.PNG }
    );
    return resizedImage.uri;
  };

  const scanImage = async (uri) => {
    if (!uri) {
      Alert.alert('URI invalide');
      return;
    }

    try {
      const scannedData = await BarCodeScanner.scanFromURLAsync(uri);

      if (scannedData.length > 0) {
        const { type, data } = scannedData[0];
        setScannedData({ type, data });
        navigation.navigate('ScanDetails', { imageUri: uri, type, data });
      } else {
        Alert.alert('Pas de code QR trouvé dans cette image');
      }
    } catch (error) {
      Alert.alert('Erreur lors du scan de l\'image', error.message);
    }
  };

  return (
    <View style={styles.container}>
      <ScrollView contentContainerStyle={styles.scrollContainer}>
        <ImageBackground source={require('../assets/scanning.jpg')} style={styles.backgroundImage}>
          <View intensity={50} tint="dark" style={styles.containerDesc}>
            <Text style={{ fontFamily: 'Australian', fontSize: 60, marginTop: 40, marginBottom:10, textAlign: 'center', color:'white'}}>ScanMe</Text>
            <Text style={[styles.texte2, {fontFamily: 'montserrat'}]}>Scannez, créez !! {"\n"} Votre outil de scan QR rapide et extrêmement facile.</Text>
          </View>
          <View style={styles.contentContainer}>
            <TouchableOpacity style={styles.button} onPress={() => navigation.navigate('QRCodeScanner')}>
              <Text style={{fontFamily: 'montserrat', color: 'white', fontSize: 16, textAlign: 'center', fontSize: 14}}>Scanner</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.button2}>
              <Button
                title="Importer"
                buttonStyle={styles.importButton}
                titleStyle={[styles.importButtonText, {fontFamily: 'montserrat', fontSize: 14}]}
                onPress={scanimg}
              />
            </TouchableOpacity>
          </View>
        </ImageBackground>
      </ScrollView>
      {loading && (
        <View style={styles.overlay}>
          <ActivityIndicator size="large" color="#fff" />
          <Text style={[styles.chargementText, {fontFamily: 'montserrat'}]}>Image en cours de traitement {"\n"} veuillez patienter...</Text>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  scrollContainer: {
    flexGrow: 1,
  },
  backgroundImage: {
    flex: 1,
    resizeMode: 'cover',
  },
  containerDesc: {
    backgroundColor: 'rgba(0, 0, 0, 0.3)',
    paddingBottom: 30,
    borderBottomStartRadius: 50,
  },
  contentContainer: {
    flex: 1,
    marginTop: 144,
    alignItems: 'center',
  },
  texte: {
    paddingTop: 40,
    color: 'white',
    fontSize: 32,
    textAlign: 'center',
    fontWeight: 'bold',
  },
  texte2: {
    color: 'white',
    fontSize: 14,
    textAlign: 'center',
    // fontStyle: 'italic',
  },
  button: {
    backgroundColor: '#3b8d99',
    borderRadius: 25,
    paddingVertical: 15,
    paddingHorizontal: 55,
  },
  buttonText: {
    color: 'white',
    fontSize: 16,
    textAlign: 'center',
  },
  button2: {
    marginTop: 20,
  },
  importButton: {
    backgroundColor: 'transparent',
    borderRadius: 25,
    paddingVertical: 15,
    paddingHorizontal: 50,
    borderWidth: 2,
    borderColor: '#fff',
  },
  importButtonText: {
    color: 'white',
    fontSize: 16,
    textAlign: 'center',
  },
  overlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 10,
  },
  chargementText: {
    color: '#fff',
    fontSize: 18,
    marginTop: 10,
    textAlign: 'center',
  },
});
