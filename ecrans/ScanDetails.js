import React from 'react';
import { View, Text, StyleSheet, Image, ScrollView, Linking, Clipboard, Alert } from 'react-native';
import { Icon, Button } from 'react-native-elements';
import * as Sharing from 'expo-sharing';
import { useFonts } from 'expo-font';

const getCodeType = (type) => {
  const types = {
    '0': 'Code 128',
    '1': 'Code 39',
    '2': 'EAN-13',
    '3': 'EAN-8',
    '4': 'UPC-A',
    '5': 'UPC-E',
    '6': 'QR Code',
    '7': 'PDF 417',
    '8': 'Aztec',
    '9': 'Data Matrix',
    '10': 'ITF',
    '11': 'Codabar',
    '12': 'RSS-14',
    '13': 'RSS Expanded',
    '14': 'MaxiCode',
    '15': 'MSI',
    '16': 'Plessey',
    '17': 'Telepen',
    '18': 'CPC Binary',
    '256': 'QR Code (256)',
    '32': 'Code 39 (32)',  
    '128': 'Code 128'
  };

  return types[type] || type;
};

export default function ScanDetails({ route, navigation }) {
  const { imageUri, type, data } = route.params || {};
  const [fontsLoaded] = useFonts({
    'Australian': require('../assets/fonts/Australian_Signature.otf'),
    'montserrat': require('../assets/fonts/Montserrat-Regular.ttf'),
  });

  const rechercher = () => {
    if (data) {
      // Make the regex case-insensitive by adding the 'i' flag
      const urlPattern = /^(https?:\/\/)?([\da-z.-]+)\.([a-z.]{2,6})([/\w .-]*)*\/?$/i;
      
      if (urlPattern.test(data)) {
        // Convert the URL to lowercase for consistency in validation
        const url = data.toLowerCase().startsWith('http') ? data : `http://${data}`;
        Linking.openURL(url).catch(err => console.error('Une erreur est survenue', err));
      } else {
        const url = `https://www.google.com/search?q=${encodeURIComponent(data)}`;
        Linking.openURL(url).catch(err => console.error('Une erreur est survenue', err));
      }
    } else {
      console.log('Pas de données');
    }
  };

  const copier = () => {
    if (data) {
      Clipboard.setString(data);
      Alert.alert('Copié dans le presse-papiers', 'Le texte a été copié dans le presse-papiers.');
    } else {
      Alert.alert('Aucun texte', 'Il n\'y a pas de texte à copier.');
    }
  };

  const partager = async () => {
    if (data) {
      try {
        if (imageUri) {
          await Sharing.shareAsync(imageUri, {
            dialogTitle: 'Partager l\'image',
            UTI: 'public.image',
          });
        } else {
          await Sharing.shareAsync(data, {
            dialogTitle: 'Partager le contenu',
          });
        }
      } catch (error) {
        console.error('Erreur lors du partage:', error);
        Alert.alert('Erreur de partage', 'Une erreur est survenue lors du partage.');
      }
    } else {
      Alert.alert('Aucun contenu', 'Il n\'y a pas de contenu à partager.');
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
        <Text style={[styles.title, {fontFamily: 'montserrat', fontSize: 18}]}>Détails du scan</Text>
        {imageUri ? (
          <Image source={{ uri: imageUri }} style={styles.image} />
        ) : (
          <></>
        )}
        <View style={styles.details}>
        <Text>
          <Text style={{fontFamily: 'Australian', fontSize: 30}}>Type :</Text> <Text style={[styles.label, {fontFamily: 'montserrat', fontSize: 14}]}>{getCodeType(type) || 'Non défini'}</Text>
        </Text>
        <Text>
          <Text style={{fontFamily: 'Australian', fontSize: 30}}>Contenu :</Text> <Text style={[styles.label, {fontFamily: 'montserrat', fontSize: 14}]}>{data || 'Non défini'}</Text>
        </Text>
        </View>
        <View style={styles.actions}>
          <Button title="Recherche Web" titleStyle={{fontFamily: 'montserrat', fontSize: 14}} onPress={rechercher}
          icon={<Icon name="search" size={20} color="#fff" marginRight={10}/>} />
          <Button title="Copier" titleStyle={{fontFamily: 'montserrat', fontSize: 14}} onPress={copier} 
          icon={<Icon name="content-copy" size={20} color="#fff" marginRight={10} />}/>
          {imageUri ? (
          <Button title="Partager" titleStyle={{fontFamily: 'montserrat', fontSize: 14}} onPress={partager} 
          icon={<Icon name="share" size={20} color="#fff" marginRight={10} />}/>
          ) : (
            <Text></Text>
          )}
        </View>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  scrollContainer: {
    flexGrow: 1,
    // justifyContent: 'center',
    alignItems: 'center',
    padding: 16,
  },
  container: {
    alignItems: 'center',
  },
  title: {
    fontSize: 20,
    // fontWeight: 'bold',
    marginVertical: 20,
  },
  image: {
    width: 200,
    height: 200,
    marginBottom: 20,
  },
  noImageText: {
    fontSize: 18,
    color: 'gray',
    marginVertical: 20,
  },
  label: {
    fontSize: 18,
    marginVertical: 10,
    // lineHeight: 45,
  },
  details: {
    borderWidth: 1,
    paddingHorizontal: 10,
    paddingVertical: 30,
    borderColor: 'gray',
    borderRadius: 10,
  },
  actions: {
    marginTop: 20,
    width: '100%',
    justifyContent: 'space-around',
  },
});
