import React, { useState, useEffect } from "react";
import { StyleSheet, Text, View, TextInput, ScrollView, Alert, TouchableOpacity, 
  ActivityIndicator, KeyboardAvoidingView, Platform, Dimensions, ImageBackground  } from "react-native";
import { Picker } from "@react-native-picker/picker";
import * as Speech from "expo-speech";
import AsyncStorage from "@react-native-async-storage/async-storage";

export default function App() {
  const [inputText, setInputText] = useState("");
  const [translatedText, setTranslatedText] = useState("");
  const [fromLang, setFromLang] = useState("pt");
  const [toLang, setToLang] = useState("en");
  const [loading, setLoading] = useState(false);
  const [history, setHistory] = useState([]);
  const { width, height } = Dimensions.get('window');

  useEffect(() => {
    loadHistory();
  }, []);

  const loadHistory = async () => {
    try {
      const storedHistory = await AsyncStorage.getItem('translationHistory');
      if (storedHistory) {
        setHistory(JSON.parse(storedHistory));
      }
    } catch (error) {
      console.error("Erro ao carregar histórico:", error);
    }
  };

  const saveToHistory = async (original, translation, from, to) => {
    const newItem = {
      id: Date.now(),
      original,
      translation,
      from,
      to,
      date: new Date().toLocaleString()
    };
    
    const updatedHistory = [newItem, ...history.slice(0, 9)];
    setHistory(updatedHistory);
    
    try {
      await AsyncStorage.setItem('translationHistory', JSON.stringify(updatedHistory));
    } catch (error) {
      console.error("Erro ao salvar histórico:", error);
    }
  };

  const deleteHistoryItem = async (id) => {
    try {
      const updatedHistory = history.filter(item => item.id !== id);
      setHistory(updatedHistory);
      await AsyncStorage.setItem('translationHistory', JSON.stringify(updatedHistory));
    } catch (error) {
      console.error("Erro ao excluir item do histórico:", error);
    }
  };

  const translateText = async () => {
    if (!inputText.trim()) {
      Alert.alert("Aviso", "Digite ou cole uma palavra ou texto para traduzir.");
      return;
    }
    
    setLoading(true);
    setTranslatedText("");
    
    try {
      const url = `https://api.mymemory.translated.net/get?q=${encodeURIComponent(inputText)}&langpair=${fromLang}|${toLang}`;
      const response = await fetch(url);
      const data = await response.json();
      
      if (data.responseData && data.responseData.translatedText) {
        const result = data.responseData.translatedText;
        setTranslatedText(result);
        saveToHistory(inputText, result, fromLang, toLang);
        
        if (result.length < 100) {
          Speech.speak(result, { language: toLang });
        }
      } else {
        Alert.alert("Erro", "Não foi possível traduzir o texto.");
      }
    } catch (error) {
      console.error("Erro na tradução:", error);
      Alert.alert("Erro", "Não foi possível traduzir o texto. Tente novamente.");
    } finally {
      setLoading(false);
    }
  };

  const clearText = () => {
    setInputText("");
    setTranslatedText("");
  };

  const speakText = () => {
    if (translatedText) {
      Speech.speak(translatedText, { language: toLang });
    }
  };

  const copyToClipboard = () => {
    Alert.alert("Copiado!", "Texto copiado para a área de transferência.");
  };

  const swapLanguages = () => {
    setFromLang(toLang);
    setToLang(fromLang);
    setInputText(translatedText);
    setTranslatedText(inputText);
  };

  // emoji da bandeira 
  const getFlagEmoji = (langCode) => {
    const flagEmojis = {
      'pt': '🇧🇷',
      'en': '🇺🇸',
      'es': '🇪🇸'
    };
    return flagEmojis[langCode] || '🌐';
  };

  return (

    <ImageBackground 
    source={require('./assets/bandeira.png')} // Altere para o caminho da sua imagem
    style={styles.backgroundImage}
    resizeMode="cover"
  >
    <KeyboardAvoidingView 
      style={styles.container}
      behavior={Platform.OS === "ios" ? "padding" : "height"}
    >
      <ScrollView contentContainerStyle={styles.scrollContainer}
      showsVerticalScrollIndicator={false}>
        <View style={styles.header}>
        <Text style={styles.title}>🌍Tradutor🌍                 🇧🇷Português                 🇺🇸Inglês 🇪🇦Espanhol </Text>
          <Text style={styles.subtitle}>Traduza entre Português,Inglês e Espanhol.   </Text>
        </View>

        <View style={styles.languageContainer}>
          <View style={styles.languageSelector}>
            <Text style={styles.label}>       De</Text>
            <View style={styles.pickerContainer}>
              <Picker
                selectedValue={fromLang}
                onValueChange={(v) => setFromLang(v)}
                style={styles.picker}
                dropdownIconColor="#6200ee"
              >
                <Picker.Item label="Português 🇧🇷" value="pt" />
                <Picker.Item label="Inglês 🇺🇸" value="en" />
                <Picker.Item label="Espanhol 🇪🇸" value="es" />
              </Picker>
            </View>
          </View>

          <TouchableOpacity style={styles.swapButton} onPress={swapLanguages}>
            <Text style={styles.swapIcon}>🔄</Text>
          </TouchableOpacity>

          <View style={styles.languageSelector}>
            <Text style={styles.label}>      Para</Text>
            <View style={styles.pickerContainer}>
              <Picker
                selectedValue={toLang}
                onValueChange={(v) => setToLang(v)}
                style={styles.picker}
                dropdownIconColor="#6200ee"
              >
                <Picker.Item label="Português 🇧🇷" value="pt" />
                <Picker.Item label="Inglês 🇺🇸" value="en" />
                <Picker.Item label="Espanhol 🇪🇸" value="es" />
              </Picker>
            </View>
          </View>
        </View>

        <View style={styles.inputContainer}>
          <TextInput
            style={styles.input}
            placeholder="Digite ou cole uma palavra ou texto para traduzir"
            placeholderTextColor="#999"
            multiline
            value={inputText}
            onChangeText={setInputText}
          />
          {inputText.length > 0 && (
            <TouchableOpacity style={styles.clearButton} onPress={clearText}>
              <Text style={styles.clearIcon}>✕</Text>
            </TouchableOpacity>
          )}
        </View>

        <TouchableOpacity
          style={[styles.translateButton, loading && styles.disabledButton]}
          onPress={translateText}
          disabled={loading}
        >
          {loading ? (
            <ActivityIndicator color="#fff" />
          ) : (
            <Text style={styles.translateButtonText}>
              🔄 Traduzir
            </Text>
          )}
        </TouchableOpacity>

        {translatedText ? (
          <View style={styles.resultBox}>
            <View style={styles.resultHeader}>
              <Text style={styles.resultTitle}>Tradução:</Text>
              <View style={styles.resultActions}>
                <TouchableOpacity onPress={speakText} style={styles.actionButton}>
                  <Text style={styles.actionIcon}>🔊</Text>
                </TouchableOpacity>
                <TouchableOpacity onPress={copyToClipboard} style={styles.actionButton}>
                  <Text style={styles.actionIcon}>📋</Text>
                </TouchableOpacity>
              </View>
            </View>
            <Text style={styles.resultText}>{translatedText}</Text>
          </View>
        ) : null}

        {history.length > 0 && (
          <View style={styles.historySection}>
            <Text style={styles.historyTitle}>      Histórico de Traduções</Text>
            {history.map((item) => (
              <View key={item.id} style={styles.historyItem}>
                <View style={styles.historyItemHeader}>
                  <Text style={styles.historyLanguage}>
                    {getFlagEmoji(item.from)} → {getFlagEmoji(item.to)}
                  </Text>
                  <TouchableOpacity 
                    onPress={() => deleteHistoryItem(item.id)}
                    style={styles.deleteHistoryButton}
                  >
                    <Text style={styles.deleteIcon}>🗑️</Text>
                  </TouchableOpacity>
                </View>
                <Text style={styles.historyOriginal}>{item.original}</Text>
                <Text style={styles.historyTranslation}>{item.translation}</Text>
              </View>
            ))}
          </View>
        )}
      </ScrollView>
    </KeyboardAvoidingView>
    </ImageBackground>
  );
}

const styles = StyleSheet.create({
  backgroundImage: {
    flex: 1,
    width: '100%',
    height: '100%',
  },
  container: {
    flex: 1,
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    width: '112%', 
    marginLeft: -24
  },
  scrollContainer: {
    padding: 44,
    paddingBottom: 40,
  },
  header: {//DE e PAra para baixo
    alignItems: "center",
    marginBottom: 10,
  },
  title: {
    fontSize: 22,//titulo
    fontWeight: "bold",
    color: "#333",
    marginBottom: 5,
    textAlign: 'center',
    fontStyle: "italic",
    textShadowColor: "rgba(0,0,0,0.3)",
    textShadowOffset: { width: 3, height: 6 },
    textShadowRadius: 1,
  },
  subtitle: {//sub titulo
    fontSize: 12,
    color: "#666",
    textAlign: "center",
  },
  languageContainer: {//campo DE e PARA
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 8,
    width: '110%', // Aumenta a largura
    marginLeft: -14,
  },
  languageSelector: {//campo DE e PARA
    flex: 1,
  },
  label: {//campo DE e PARA
    fontSize: 16,
    fontWeight: "600",
    marginBottom: 5,
    color: "#333",
  },
  pickerContainer: {//campo DE e PARA
    borderWidth: 2,
    borderColor: "#333",
    borderRadius: 8,
    backgroundColor: "#fff",
    overflow: "hidden",
  },
  picker: {//campo DE e PARA
    height: 58,
    width: '130%'
  },
  swapButton: {//campo DE e PARA e bolinha azul
    width: 40,
    height: 40,
    borderRadius: 12,
    backgroundColor: "#6200ee",
    justifyContent: "center",
    alignItems: "center",
    marginHorizontal: 5,
  },
  swapIcon: {//bolinha
    fontSize: 20,
    color: "#fff",
  },
  inputContainer: {//ergue traduzir
    position: "relative",
    marginBottom: 8,
  },
  input: {//campo de digitar
    borderWidth: 2,
    borderColor: "#333",
    borderRadius: 14,
    padding: 8,
    minHeight: 100,
    textAlignVertical: "top",
    backgroundColor: "#fff",
    paddingRight: 40,
  },
  clearButton: { //X de limpar
    position: "absolute",
    right: 10,
    top: 4,
    padding: 4
  },
  clearIcon: {//X de limpar
    fontSize: 16,
    color: "red",
  },
  translateButton: {// botao traduzir
    backgroundColor: "#6200ee",
    padding: 10,
    borderRadius: 16,
    alignItems: "center",
    marginBottom: 2,
    borderWidth: 2,
    borderColor: "#333",
  },
  disabledButton: {
    backgroundColor: "#9e9e9e",
  },
  translateButtonText: {// botao traduzir
    color: "#fff",
    fontWeight: "bold",
    fontSize: 16,
  },
  resultBox: {//traduçao-altofalante
    backgroundColor: "#fff",
    borderWidth: 2,
    borderColor: "#ddd",
    borderRadius: 18,
    padding: 6,
    marginBottom: 4,
  },
  resultHeader: {//resultado com altofalante
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 8,
  },
  resultTitle: {//traduçao
    fontSize: 16,
    fontWeight: "bold",
    color: "#333",
  },
  resultActions: {//campo do resultado
    flexDirection: "row",
  },
  actionButton: {//altofalante
    padding: 5,
    marginLeft: 10,
  },
  actionIcon: {//altofalante e bloquinho
    fontSize: 20,
  },
  resultText: {//resultado
    fontSize: 16,
    color: "#333",
    lineHeight: 22,
  },
  historySection: {//historico de traduçoes
    marginTop: 10,
  },
  historyTitle: {//historico de traduçoes
    fontSize: 18,
    fontWeight: "bold",
    color: "#fff",
    marginBottom: 10,
    fontStyle: "italic",
    textShadowColor: "rgba(0,0,0,0.95)",
    textShadowOffset: { width: 6, height: 4 },
    textShadowRadius: 1,
  },
  historyItem: {//campo resultado com a lixeira
    backgroundColor: "#fff",
    padding: 8,
    borderRadius: 12,
    marginBottom: 8,
    borderLeftWidth: 4,
    borderLeftColor: "#6200ee",
  },
  historyItemHeader: {// campo resultado com lixeira
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 8,
  },
  deleteHistoryButton: {// campo resultado com lixeira
    padding: 4,
  },
  deleteIcon: {//tamanho da lixeira
    fontSize: 16,
  },
  historyOriginal: {//resultado em portugues acima do ingles
    fontSize: 14,
    fontWeight: "bold",
    color: "#333",
    marginBottom: 5,
  },
  historyTranslation: {//resultado em ingles abaixo do portugues
    fontSize: 14,
    color: "#666",
    marginBottom: 5,
  },
  historyLanguage: {//bandeirinhas dentro do campo resultado
    fontSize: 14,
    color: "red",
    fontStyle: "italic",
  },
});