import React, { useState, useEffect, useRef } from 'react';
import { useNavigation } from '@react-navigation/native';
import { StyleSheet, View, Text, ScrollView, Alert, Image, ActivityIndicator, TouchableOpacity, Modal, Pressable } from 'react-native';
import { Input, Icon, Button } from 'react-native-elements';
import * as MediaLibrary from 'expo-media-library';
import * as FileSystem from 'expo-file-system';
import { ColorPicker } from 'react-native-color-picker';
import Slider from '@react-native-community/slider';
import { useFonts } from 'expo-font';
import AppLoading from 'expo-app-loading'

export default function Autre() {
  const navigation = useNavigation();
  const [text, setText] = useState('');
  const [qrImage, setQrImage] = useState(null);
  const [loading, setLoading] = useState(false);
  const [color, setColor] = useState('#000000'); 
  const [modalVisible, setModalVisible] = useState(false);
  const colorPickerRef = useRef(null);

  const [fontsLoaded] = useFonts({
    'Australian': require('../assets/fonts/Australian_Signature.otf'),
    'montserrat': require('../assets/fonts/Montserrat-Regular.ttf'),
  });

  useEffect(() => {
    navigation.setOptions({
      headerTitle: 'MonQR',
      headerStyle: {
        backgroundColor: '#3b8d99',
      },
      headerTintColor: '#fff',
      headerTitleStyle: {
        fontFamily: 'montserrat',
        fontSize: 18,
      },
    });
  }, [navigation]);

  const effacer = () => {
    setText('');
  };

  const genererQRCode = async (selectedColor = color) => {
    if (text) {
      setLoading(true);
      try {
        const response = await fetch(`https://api.qrserver.com/v1/create-qr-code/?size=200x200&data=${encodeURIComponent(text)}&color=${encodeURIComponent(selectedColor.substring(1))}`);
        const qrImageUri = response.url;
        setQrImage(qrImageUri);
      } catch (error) {
        console.error(error);
        Alert.alert('Erreur lors de la génération du QR Code');
      } finally {
        setLoading(false);
      }
    }
  };

  const enrGalerie = async () => {
    if (qrImage) {
      try {
        const { status } = await MediaLibrary.requestPermissionsAsync();
        if (status !== 'granted') {
          Alert.alert('Permission au média requise!');
          return;
        }

        // téléchargement dans le fichier local
        const fileUri = FileSystem.documentDirectory + 'qr_code.png';
        const { uri } = await FileSystem.downloadAsync(qrImage, fileUri);

        // enregistrer
        await MediaLibrary.createAssetAsync(uri);
        Alert.alert('Image enregistrée dans la galerie!');
      } catch (error) {
        console.error(error);
        Alert.alert('Erreur lors de l\'enregistrement de l\'image');
      }
    }
  };

  if (!fontsLoaded) {
    return (
     <AppLoading/>
    );
  }


  return (
    <ScrollView contentContainerStyle={styles.scrollContainer}>
      <View style={styles.container}>
        <Text style={[styles.text, {fontFamily: 'montserrat'}]}>Création de QrCode</Text>
        <Input
          placeholder="Entrer le contenu ici"
          value={text}
          onChangeText={setText}
          inputContainerStyle={styles.input}
          placeholderTextColor="#bbb"
          inputStyle={{ color: '#262626', fontFamily:'montserrat', fontSize: 12 }}
          rightIcon={
            text ? (
              <TouchableOpacity onPress={effacer}>
                <Icon name="close" size={20} color="#bbb" />
              </TouchableOpacity>
            ) : null
          }
        />
        <Button title="Générer QR Code" onPress={() => genererQRCode()} disabled={!text || loading} titleStyle={{fontFamily: 'montserrat', fontSize: 14}} />
        {loading ? (
          <View>
            <ActivityIndicator size="large" color="#0000ff" style={styles.loading} />
            <Text style={[styles.chargementText, {fontFamily: 'montserrat'}]}>Veuillez patienter {"\n"} Votre QR est en cours de génération... </Text>
          </View>
        ) : (
          qrImage && <Image source={{ uri: qrImage }} style={styles.qrCodeImage} />
        )}
        {qrImage && !loading && (
          <>
            <Button
              icon={<Icon name="image" size={20} color="#fff" marginRight={10} />}
              buttonStyle={styles.enregistrer}
              title="Enregistrer dans la galerie"
              onPress={enrGalerie}
              titleStyle={{fontFamily: 'montserrat', fontSize: 14}}
            />
            <Button
              icon={<Icon name="palette" size={20} color="#fff" marginRight={10} />}
              title="Choisir la couleur"
              onPress={() => setModalVisible(true)}
              buttonStyle={styles.colorButton}
              titleStyle={{fontFamily: 'montserrat', fontSize: 14}}
            />
          </>
        )}
      </View>

      <Modal
        visible={modalVisible}
        transparent={true}
        animationType="fade"
        onRequestClose={() => setModalVisible(false)}
      >
        <View style={styles.modalBackground}>
          <View style={styles.colorPickerContainer}>
            <ColorPicker
              ref={colorPickerRef}
              sliderComponent={Slider}
              onColorChange={selectedColor => setColor(selectedColor)}
              style={styles.colorPicker}
              hideSliders={false}
            />
            <View style={styles.modalButtons}>
              <Pressable
                style={[styles.button, styles.confirmButton]}
                onPress={() => {
                  const selectedColor = colorPickerRef.current.getColor();
                  setColor(selectedColor);
                  genererQRCode(selectedColor);
                  setModalVisible(false);
                }}
              >
                <Text style={styles.buttonText}>Confirmer</Text>
              </Pressable>
              <Pressable
                style={[styles.button, styles.cancelButton]}
                onPress={() => setModalVisible(false)}
              >
                <Text style={styles.buttonText}>Fermer</Text>
              </Pressable>
            </View>
          </View>
        </View>
      </Modal>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  scrollContainer: {
    flexGrow: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 16,
  },
  container: {
    flex: 1,
    alignItems: 'center',
  },
  text: {
    fontSize: 18,
    // fontWeight: 'bold',
  },
  input: {
    height: 40,
    borderColor: 'gray',
    borderWidth: 1,
    width: '100%',
    marginTop: 20,
    paddingHorizontal: 7,
  },
  qrCodeImage: {
    width: 200,
    height: 200,
    marginVertical: 20,
  },
  enregistrer: {
    backgroundColor: '#3b8d99',
  },
  loading: {
    marginVertical: 20,
  },
  chargementText: {
    color: '#0000ff',
    fontSize: 18,
    marginTop: 10,
    textAlign: 'center',
  },
  colorButton: {
    backgroundColor: '#3b8d99',
    marginTop: 20,
  },
  modalBackground: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(0, 0, 0, 0.5)', // Semi-transparent background
  },
  colorPickerContainer: {
    alignItems: 'center',
    backgroundColor: 'transparent', // Transparent background for content
    padding: 20,
  },
  colorPicker: {
    width: 250,
    height: 250,
  },
  modalButtons: {
    flexDirection: 'row',
    marginTop: 20,
  },
  button: {
    padding: 10,
    borderRadius: 5,
    marginHorizontal: 10,
  },
  confirmButton: {
    backgroundColor: '#3b8d99',
  },
  cancelButton: {
    backgroundColor: '#bbb',
  },
  buttonText: {
    color: '#fff',
    fontWeight: 'bold',
  },
});
