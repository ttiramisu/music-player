import { Ionicons, MaterialIcons } from "@expo/vector-icons";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { Audio } from "expo-av";
import * as DocumentPicker from "expo-document-picker";
import React, { useEffect, useRef, useState } from "react";
import {
  Animated,
  Easing,
  FlatList,
  SafeAreaView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import recordImg from "../(tabs)/image.jpg";

type Song = {
  name: string;
  uri: string;
};

export default function App() {
  const [songs, setSongs] = useState<Song[]>([]);
  const [currentIndex, setCurrentIndex] = useState<number>(0);
  const [sound, setSound] = useState<Audio.Sound | null>(null);
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [loop, setLoop] = useState<boolean>(false);
  const [shuffle, setShuffle] = useState<boolean>(false);

  useEffect(() => {
    (async () => {
      await Audio.setAudioModeAsync({
        staysActiveInBackground: true,
        playsInSilentModeIOS: true,
        shouldDuckAndroid: false,
        playThroughEarpieceAndroid: false,
      });
    })();
  }, []);

  useEffect(() => {
    (async () => {
      await Audio.setAudioModeAsync({
        staysActiveInBackground: true,
        playsInSilentModeIOS: true,
        shouldDuckAndroid: false,
        playThroughEarpieceAndroid: false,
      });

      // Load cached songs
      const cached = await AsyncStorage.getItem("songs");
      if (cached) {
        const savedSongs: Song[] = JSON.parse(cached);
        setSongs(savedSongs);
      }
    })();
  }, []);

  // Inside App component
  const spinAnim = useRef(new Animated.Value(0)).current;

  // Start the spinning animation once
  useEffect(() => {
    Animated.loop(
      Animated.timing(spinAnim, {
        toValue: 1,
        duration: 4000,
        easing: Easing.linear,
        useNativeDriver: true,
      })
    ).start();
  }, []);

  const pickSongs = async () => {
    const results = await DocumentPicker.getDocumentAsync({
      type: "audio/*",
      multiple: true,
    });

    let pickedSongs: Song[] = [];
    if (Array.isArray(results)) {
      pickedSongs = results
        .filter((file) => file.assets && file.assets.length > 0)
        .map((file) => ({
          name: file.assets[0].name,
          uri: file.assets[0].uri,
        }));
    } else if (results.assets && results.assets.length > 0) {
      pickedSongs = results.assets.map((file) => ({
        name: file.name,
        uri: file.uri,
      }));
    }

    setSongs(pickedSongs);
    setCurrentIndex(0);
    stopTrack();

    // Store the songs
    await AsyncStorage.setItem("songs", JSON.stringify(pickedSongs));
  };

  const playTrack = async (index: number = currentIndex) => {
    stopTrack();
    const selectedSong = songs[index];
    if (!selectedSong) return;

    const { sound: newSound } = await Audio.Sound.createAsync(
      { uri: selectedSong.uri },
      { shouldPlay: true },
      onPlaybackStatusUpdate
    );
    setSound(newSound);
    setCurrentIndex(index);
    setIsPlaying(true);
  };

  const togglePlayPause = async () => {
    if (!sound) {
      playTrack();
      return;
    }

    if (isPlaying) {
      await sound.pauseAsync();
      setIsPlaying(false);
    } else {
      await sound.playAsync();
      setIsPlaying(true);
    }
  };

  const stopTrack = async () => {
    if (sound) {
      await sound.stopAsync();
      await sound.unloadAsync();
      setIsPlaying(false);
      setSound(null);
    }
  };

  const nextTrack = () => {
    if (songs.length === 0) return;
    const nextIndex = shuffle
      ? Math.floor(Math.random() * songs.length)
      : (currentIndex + 1) % songs.length;
    playTrack(nextIndex);
  };

  const prevTrack = () => {
    if (songs.length === 0) return;
    const prevIndex = shuffle
      ? Math.floor(Math.random() * songs.length)
      : (currentIndex - 1 + songs.length) % songs.length;
    playTrack(prevIndex);
  };

  const onPlaybackStatusUpdate = (status: any) => {
    if (status.didJustFinish) {
      if (loop) playTrack(currentIndex);
      else nextTrack();
    }
  };

  const toggleLoop = () => setLoop(!loop);
  const toggleShuffle = () => setShuffle(!shuffle);

  const spin = spinAnim.interpolate({
    inputRange: [0, 1],
    outputRange: ["0deg", "360deg"],
  });

  return (
    <SafeAreaView style={styles.container}>
      <Text style={styles.header}>来听歌</Text>

      {/* Rotating Image */}
      <View style={styles.trackContainer}>
        <Animated.Image
          source={recordImg}
          style={[styles.recordImage, { transform: [{ rotate: spin }] }]}
        />

        <Text style={styles.trackName}>
          {songs.length > 0 ? songs[currentIndex]?.name : "No track selected"}
        </Text>
      </View>

      {/* Controls */}
      <View style={styles.controls}>
        <TouchableOpacity onPress={prevTrack} disabled={songs.length === 0}>
          <Ionicons name="play-skip-back" size={36} color="#fff" />
        </TouchableOpacity>

        <TouchableOpacity
          onPress={togglePlayPause}
          disabled={songs.length === 0}
        >
          <MaterialIcons
            name={isPlaying ? "pause-circle-filled" : "play-circle-filled"}
            size={64}
            color="#00ffea"
          />
        </TouchableOpacity>

        <TouchableOpacity onPress={nextTrack} disabled={songs.length === 0}>
          <Ionicons name="play-skip-forward" size={36} color="#fff" />
        </TouchableOpacity>
      </View>

      {/* Options */}
      <View style={styles.options}>
        <TouchableOpacity onPress={toggleLoop}>
          <Ionicons name="repeat" size={28} color={loop ? "#00ffea" : "#fff"} />
        </TouchableOpacity>

        <TouchableOpacity onPress={toggleShuffle}>
          <Ionicons
            name="shuffle"
            size={28}
            color={shuffle ? "#00ffea" : "#fff"}
          />
        </TouchableOpacity>

        <TouchableOpacity onPress={pickSongs}>
          <Ionicons name="folder-open" size={28} color="#fff" />
        </TouchableOpacity>
      </View>

      {/* Song List */}
      <FlatList
        style={styles.songList}
        data={songs}
        keyExtractor={(item) => item.uri}
        renderItem={({ item, index }) => (
          <TouchableOpacity
            style={[
              styles.songItem,
              index === currentIndex && styles.currentSongItem,
            ]}
            onPress={() => playTrack(index)}
          >
            <Text
              style={
                index === currentIndex
                  ? styles.currentSongText
                  : styles.songText
              }
            >
              {item.name}
            </Text>
          </TouchableOpacity>
        )}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#1e1e1e",
    padding: 10,
    // marginTop: 30,
  },
  header: {
    fontSize: 36,
    fontWeight: "bold",
    color: "#fff",
    textAlign: "center",
    marginTop: 40,
    marginBottom: 20,
  },
  trackContainer: {
    padding: 20,
    backgroundColor: "#333",
    borderRadius: 10,
    alignItems: "center",
    marginBottom: 20,
  },
  recordImage: {
    width: 150,
    height: 150,
    borderRadius: 75,
    marginBottom: 20,
  },
  trackName: { fontSize: 18, color: "#fff", textAlign: "center" },
  controls: {
    flexDirection: "row",
    justifyContent: "space-around",
    marginBottom: 15,
    alignItems: "center",
  },
  options: {
    flexDirection: "row",
    justifyContent: "space-around",
    marginBottom: 15,
  },
  songList: { flex: 1, marginTop: 10 },
  songItem: { padding: 10, borderBottomColor: "#555", borderBottomWidth: 1 },
  currentSongItem: { backgroundColor: "#444" },
  songText: { color: "#fff" },
  currentSongText: { color: "#00ffea", fontWeight: "bold" },
});
