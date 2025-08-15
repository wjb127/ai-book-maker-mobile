import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  ScrollView,
  ActivityIndicator,
  Alert
} from 'react-native';
import { StackNavigationProp } from '@react-navigation/stack';
import { RootStackParamList } from '../navigation/AppNavigator';
import { callClaudeAPI } from '../config/claude';
import { collection, addDoc } from 'firebase/firestore';
import { db } from '../config/firebase';
import { Book, Chapter } from '../types/book';

type CreateBookScreenNavigationProp = StackNavigationProp<RootStackParamList, 'CreateBook'>;

interface Props {
  navigation: CreateBookScreenNavigationProp;
}

export default function CreateBookScreen({ navigation }: Props) {
  const [topic, setTopic] = useState('');
  const [bookTitle, setBookTitle] = useState('');
  const [chapters, setChapters] = useState<Omit<Chapter, 'id'>[]>([]);
  const [loading, setLoading] = useState(false);

  const generateTableOfContents = async () => {
    if (!topic.trim()) {
      Alert.alert('오류', '주제를 입력해주세요');
      return;
    }

    setLoading(true);
    try {
      const prompt = `주제: "${topic}"

이 주제에 대한 전자책의 목차를 생성해주세요. 
- 10-15개의 챕터로 구성
- 각 챕터는 논리적인 순서로 배열
- 챕터 제목만 생성 (내용은 생성하지 않음)

다음 형식으로 응답해주세요:
제목: [책 제목]
1. [챕터 1 제목]
2. [챕터 2 제목]
...`;

      const response = await callClaudeAPI([
        { role: 'user', content: prompt }
      ]);

      const lines = response.split('\n').filter(line => line.trim());
      let extractedTitle = '';
      const extractedChapters: Omit<Chapter, 'id'>[] = [];

      lines.forEach((line, index) => {
        if (line.startsWith('제목:')) {
          extractedTitle = line.replace('제목:', '').trim();
        } else if (/^\d+\./.test(line)) {
          const title = line.replace(/^\d+\.\s*/, '').trim();
          extractedChapters.push({
            title,
            content: '',
            order: extractedChapters.length,
            customPrompt: ''
          });
        }
      });

      setBookTitle(extractedTitle || `${topic} 가이드북`);
      setChapters(extractedChapters);
    } catch (error) {
      Alert.alert('오류', '목차 생성 중 오류가 발생했습니다');
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const saveAndProceed = async () => {
    if (!bookTitle || chapters.length === 0) {
      Alert.alert('오류', '먼저 목차를 생성해주세요');
      return;
    }

    setLoading(true);
    try {
      const bookData: Omit<Book, 'id'> = {
        title: bookTitle,
        topic,
        chapters: chapters.map((ch, idx) => ({
          ...ch,
          id: `chapter_${idx}`
        })),
        createdAt: new Date(),
        updatedAt: new Date()
      };

      const docRef = await addDoc(collection(db, 'books'), bookData);
      navigation.navigate('EditChapters', { bookId: docRef.id });
    } catch (error) {
      Alert.alert('오류', '책 저장 중 오류가 발생했습니다');
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <ScrollView style={styles.container}>
      <View style={styles.inputSection}>
        <Text style={styles.label}>주제 입력</Text>
        <TextInput
          style={styles.input}
          placeholder="예: React Native 앱 개발, 인공지능 기초..."
          value={topic}
          onChangeText={setTopic}
          multiline
        />
        
        <TouchableOpacity
          style={[styles.button, loading && styles.buttonDisabled]}
          onPress={generateTableOfContents}
          disabled={loading}
        >
          {loading ? (
            <ActivityIndicator color="white" />
          ) : (
            <Text style={styles.buttonText}>목차 생성</Text>
          )}
        </TouchableOpacity>
      </View>

      {bookTitle !== '' && (
        <View style={styles.resultSection}>
          <Text style={styles.bookTitleLabel}>책 제목</Text>
          <TextInput
            style={styles.bookTitleInput}
            value={bookTitle}
            onChangeText={setBookTitle}
          />

          <Text style={styles.chaptersLabel}>생성된 목차</Text>
          {chapters.map((chapter, index) => (
            <View key={index} style={styles.chapterItem}>
              <Text style={styles.chapterNumber}>{index + 1}.</Text>
              <Text style={styles.chapterTitle}>{chapter.title}</Text>
            </View>
          ))}

          <TouchableOpacity
            style={[styles.proceedButton, loading && styles.buttonDisabled]}
            onPress={saveAndProceed}
            disabled={loading}
          >
            <Text style={styles.buttonText}>저장하고 내용 작성하기</Text>
          </TouchableOpacity>
        </View>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  inputSection: {
    backgroundColor: 'white',
    margin: 15,
    padding: 20,
    borderRadius: 10,
  },
  label: {
    fontSize: 16,
    fontWeight: 'bold',
    marginBottom: 10,
  },
  input: {
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 8,
    padding: 12,
    fontSize: 14,
    minHeight: 80,
    textAlignVertical: 'top',
  },
  button: {
    backgroundColor: '#007AFF',
    padding: 15,
    borderRadius: 8,
    alignItems: 'center',
    marginTop: 15,
  },
  buttonDisabled: {
    opacity: 0.5,
  },
  buttonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: 'bold',
  },
  resultSection: {
    backgroundColor: 'white',
    margin: 15,
    marginTop: 0,
    padding: 20,
    borderRadius: 10,
  },
  bookTitleLabel: {
    fontSize: 14,
    color: '#666',
    marginBottom: 5,
  },
  bookTitleInput: {
    fontSize: 18,
    fontWeight: 'bold',
    borderBottomWidth: 1,
    borderBottomColor: '#ddd',
    paddingBottom: 10,
    marginBottom: 20,
  },
  chaptersLabel: {
    fontSize: 16,
    fontWeight: 'bold',
    marginBottom: 15,
  },
  chapterItem: {
    flexDirection: 'row',
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
  },
  chapterNumber: {
    width: 30,
    fontSize: 14,
    color: '#666',
  },
  chapterTitle: {
    flex: 1,
    fontSize: 14,
  },
  proceedButton: {
    backgroundColor: '#34C759',
    padding: 15,
    borderRadius: 8,
    alignItems: 'center',
    marginTop: 20,
  },
});