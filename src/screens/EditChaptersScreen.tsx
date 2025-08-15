import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TextInput,
  TouchableOpacity,
  ActivityIndicator,
  Alert
} from 'react-native';
import { RouteProp } from '@react-navigation/native';
import { StackNavigationProp } from '@react-navigation/stack';
import { RootStackParamList } from '../navigation/AppNavigator';
import { doc, getDoc, updateDoc } from 'firebase/firestore';
import { db } from '../config/firebase';
import { callClaudeAPI } from '../config/claude';
import { Book, Chapter } from '../types/book';

type EditChaptersScreenRouteProp = RouteProp<RootStackParamList, 'EditChapters'>;
type EditChaptersScreenNavigationProp = StackNavigationProp<RootStackParamList, 'EditChapters'>;

interface Props {
  route: EditChaptersScreenRouteProp;
  navigation: EditChaptersScreenNavigationProp;
}

export default function EditChaptersScreen({ route, navigation }: Props) {
  const { bookId } = route.params;
  const [book, setBook] = useState<Book | null>(null);
  const [loading, setLoading] = useState(true);
  const [generatingChapter, setGeneratingChapter] = useState<string | null>(null);
  const [customPrompts, setCustomPrompts] = useState<{ [key: string]: string }>({});

  useEffect(() => {
    loadBook();
  }, []);

  const loadBook = async () => {
    try {
      const bookDoc = await getDoc(doc(db, 'books', bookId));
      if (bookDoc.exists()) {
        const bookData = { id: bookDoc.id, ...bookDoc.data() } as Book;
        setBook(bookData);
        
        const prompts: { [key: string]: string } = {};
        bookData.chapters.forEach(ch => {
          prompts[ch.id] = ch.customPrompt || '';
        });
        setCustomPrompts(prompts);
      }
    } catch (error) {
      console.error('Error loading book:', error);
      Alert.alert('오류', '책을 불러오는 중 오류가 발생했습니다');
    } finally {
      setLoading(false);
    }
  };

  const generateChapterContent = async (chapterId: string, isAddMore: boolean = false) => {
    if (!book) return;

    const chapter = book.chapters.find(ch => ch.id === chapterId);
    if (!chapter) return;

    setGeneratingChapter(chapterId);
    try {
      const customGuide = customPrompts[chapterId];
      const previousContent = chapter.content || '';
      
      let prompt = `책 제목: ${book.title}
주제: ${book.topic}
챕터 제목: ${chapter.title}

`;

      if (isAddMore && previousContent) {
        prompt += `기존 내용:
${previousContent}

위 내용에 이어서 추가 내용을 작성해주세요.`;
      } else {
        prompt += `이 챕터의 내용을 상세하게 작성해주세요.`;
      }

      if (customGuide) {
        prompt += `

작성 가이드: ${customGuide}`;
      }

      prompt += `

- 2000-3000자 분량으로 작성
- 구체적인 예시와 설명 포함
- 읽기 쉬운 문체로 작성`;

      const response = await callClaudeAPI([
        { role: 'user', content: prompt }
      ]);

      const newContent = isAddMore 
        ? `${previousContent}\n\n${response}`
        : response;

      const updatedChapters = book.chapters.map(ch =>
        ch.id === chapterId ? { ...ch, content: newContent } : ch
      );

      await updateDoc(doc(db, 'books', bookId), {
        chapters: updatedChapters,
        updatedAt: new Date()
      });

      setBook({ ...book, chapters: updatedChapters });
      Alert.alert('완료', isAddMore ? '내용이 추가되었습니다' : '챕터 내용이 생성되었습니다');
    } catch (error) {
      console.error('Error generating content:', error);
      Alert.alert('오류', '내용 생성 중 오류가 발생했습니다');
    } finally {
      setGeneratingChapter(null);
    }
  };

  const renderChapter = (chapter: Chapter) => (
    <View key={chapter.id} style={styles.chapterCard}>
      <Text style={styles.chapterTitle}>{chapter.order + 1}. {chapter.title}</Text>
      
      {chapter.content && (
        <View style={styles.contentPreview}>
          <Text numberOfLines={3} style={styles.contentText}>
            {chapter.content}
          </Text>
        </View>
      )}

      <View style={styles.promptSection}>
        <Text style={styles.promptLabel}>작성 가이드 (선택사항)</Text>
        <TextInput
          style={styles.promptInput}
          placeholder="예: 실제 사례 중심으로, 초보자도 이해하기 쉽게..."
          value={customPrompts[chapter.id] || ''}
          onChangeText={(text) => setCustomPrompts({ ...customPrompts, [chapter.id]: text })}
          multiline
        />
      </View>

      <View style={styles.buttonRow}>
        <TouchableOpacity
          style={[styles.generateButton, generatingChapter === chapter.id && styles.buttonDisabled]}
          onPress={() => generateChapterContent(chapter.id, false)}
          disabled={generatingChapter === chapter.id}
        >
          {generatingChapter === chapter.id ? (
            <ActivityIndicator color="white" size="small" />
          ) : (
            <Text style={styles.buttonText}>
              {chapter.content ? '다시 생성' : '텍스트 생성'}
            </Text>
          )}
        </TouchableOpacity>

        {chapter.content && (
          <TouchableOpacity
            style={[styles.addMoreButton, generatingChapter === chapter.id && styles.buttonDisabled]}
            onPress={() => generateChapterContent(chapter.id, true)}
            disabled={generatingChapter === chapter.id}
          >
            <Text style={styles.buttonText}>분량 추가</Text>
          </TouchableOpacity>
        )}
      </View>
    </View>
  );

  if (loading) {
    return (
      <View style={styles.centerContainer}>
        <ActivityIndicator size="large" color="#007AFF" />
      </View>
    );
  }

  if (!book) {
    return (
      <View style={styles.centerContainer}>
        <Text>책을 찾을 수 없습니다</Text>
      </View>
    );
  }

  return (
    <ScrollView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.bookTitle}>{book.title}</Text>
        <Text style={styles.bookTopic}>주제: {book.topic}</Text>
      </View>

      {book.chapters.map(renderChapter)}

      <TouchableOpacity
        style={styles.completeButton}
        onPress={() => navigation.navigate('BookDetail', { bookId })}
      >
        <Text style={styles.completeButtonText}>책 보기</Text>
      </TouchableOpacity>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  centerContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  header: {
    backgroundColor: 'white',
    padding: 20,
    marginBottom: 10,
  },
  bookTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    marginBottom: 5,
  },
  bookTopic: {
    fontSize: 14,
    color: '#666',
  },
  chapterCard: {
    backgroundColor: 'white',
    marginHorizontal: 15,
    marginBottom: 15,
    padding: 15,
    borderRadius: 10,
  },
  chapterTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    marginBottom: 10,
  },
  contentPreview: {
    backgroundColor: '#f8f8f8',
    padding: 10,
    borderRadius: 5,
    marginBottom: 10,
  },
  contentText: {
    fontSize: 12,
    color: '#666',
  },
  promptSection: {
    marginBottom: 15,
  },
  promptLabel: {
    fontSize: 12,
    color: '#999',
    marginBottom: 5,
  },
  promptInput: {
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 5,
    padding: 8,
    fontSize: 13,
    minHeight: 60,
    textAlignVertical: 'top',
  },
  buttonRow: {
    flexDirection: 'row',
    gap: 10,
  },
  generateButton: {
    flex: 1,
    backgroundColor: '#007AFF',
    padding: 12,
    borderRadius: 8,
    alignItems: 'center',
  },
  addMoreButton: {
    flex: 1,
    backgroundColor: '#34C759',
    padding: 12,
    borderRadius: 8,
    alignItems: 'center',
  },
  buttonDisabled: {
    opacity: 0.5,
  },
  buttonText: {
    color: 'white',
    fontSize: 14,
    fontWeight: 'bold',
  },
  completeButton: {
    backgroundColor: '#FF3B30',
    padding: 15,
    margin: 15,
    borderRadius: 10,
    alignItems: 'center',
  },
  completeButtonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: 'bold',
  },
});