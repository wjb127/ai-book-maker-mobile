import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  ActivityIndicator,
  Alert
} from 'react-native';
import { RouteProp } from '@react-navigation/native';
import { StackNavigationProp } from '@react-navigation/stack';
import { RootStackParamList } from '../navigation/AppNavigator';
import { doc, getDoc, deleteDoc } from 'firebase/firestore';
import { db } from '../config/firebase';
import { Book } from '../types/book';

type BookDetailScreenRouteProp = RouteProp<RootStackParamList, 'BookDetail'>;
type BookDetailScreenNavigationProp = StackNavigationProp<RootStackParamList, 'BookDetail'>;

interface Props {
  route: BookDetailScreenRouteProp;
  navigation: BookDetailScreenNavigationProp;
}

export default function BookDetailScreen({ route, navigation }: Props) {
  const { bookId } = route.params;
  const [book, setBook] = useState<Book | null>(null);
  const [loading, setLoading] = useState(true);
  const [selectedChapterIndex, setSelectedChapterIndex] = useState(0);

  useEffect(() => {
    loadBook();
  }, []);

  const loadBook = async () => {
    try {
      const bookDoc = await getDoc(doc(db, 'books', bookId));
      if (bookDoc.exists()) {
        setBook({ id: bookDoc.id, ...bookDoc.data() } as Book);
      }
    } catch (error) {
      console.error('Error loading book:', error);
      Alert.alert('오류', '책을 불러오는 중 오류가 발생했습니다');
    } finally {
      setLoading(false);
    }
  };

  const deleteBook = () => {
    Alert.alert(
      '삭제 확인',
      '이 책을 삭제하시겠습니까?',
      [
        { text: '취소', style: 'cancel' },
        {
          text: '삭제',
          style: 'destructive',
          onPress: async () => {
            try {
              await deleteDoc(doc(db, 'books', bookId));
              navigation.navigate('Home');
            } catch (error) {
              Alert.alert('오류', '책 삭제 중 오류가 발생했습니다');
            }
          }
        }
      ]
    );
  };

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

  const currentChapter = book.chapters[selectedChapterIndex];

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.bookTitle}>{book.title}</Text>
        <View style={styles.headerButtons}>
          <TouchableOpacity
            style={styles.editButton}
            onPress={() => navigation.navigate('EditChapters', { bookId })}
          >
            <Text style={styles.editButtonText}>편집</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={styles.deleteButton}
            onPress={deleteBook}
          >
            <Text style={styles.deleteButtonText}>삭제</Text>
          </TouchableOpacity>
        </View>
      </View>

      <ScrollView 
        horizontal 
        style={styles.chapterTabs}
        showsHorizontalScrollIndicator={false}
      >
        {book.chapters.map((chapter, index) => (
          <TouchableOpacity
            key={chapter.id}
            style={[
              styles.chapterTab,
              selectedChapterIndex === index && styles.chapterTabActive
            ]}
            onPress={() => setSelectedChapterIndex(index)}
          >
            <Text style={[
              styles.chapterTabText,
              selectedChapterIndex === index && styles.chapterTabTextActive
            ]}>
              {index + 1}장
            </Text>
          </TouchableOpacity>
        ))}
      </ScrollView>

      <ScrollView style={styles.contentContainer}>
        <Text style={styles.chapterTitle}>
          제{selectedChapterIndex + 1}장. {currentChapter.title}
        </Text>
        
        {currentChapter.content ? (
          <Text style={styles.chapterContent}>{currentChapter.content}</Text>
        ) : (
          <View style={styles.emptyContent}>
            <Text style={styles.emptyText}>아직 작성된 내용이 없습니다</Text>
            <TouchableOpacity
              style={styles.writeButton}
              onPress={() => navigation.navigate('EditChapters', { bookId })}
            >
              <Text style={styles.writeButtonText}>내용 작성하기</Text>
            </TouchableOpacity>
          </View>
        )}
      </ScrollView>

      <View style={styles.navigation}>
        <TouchableOpacity
          style={[styles.navButton, selectedChapterIndex === 0 && styles.navButtonDisabled]}
          onPress={() => setSelectedChapterIndex(selectedChapterIndex - 1)}
          disabled={selectedChapterIndex === 0}
        >
          <Text style={styles.navButtonText}>이전</Text>
        </TouchableOpacity>
        
        <Text style={styles.pageIndicator}>
          {selectedChapterIndex + 1} / {book.chapters.length}
        </Text>
        
        <TouchableOpacity
          style={[
            styles.navButton,
            selectedChapterIndex === book.chapters.length - 1 && styles.navButtonDisabled
          ]}
          onPress={() => setSelectedChapterIndex(selectedChapterIndex + 1)}
          disabled={selectedChapterIndex === book.chapters.length - 1}
        >
          <Text style={styles.navButtonText}>다음</Text>
        </TouchableOpacity>
      </View>
    </View>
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
    padding: 15,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderBottomWidth: 1,
    borderBottomColor: '#e0e0e0',
  },
  bookTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    flex: 1,
  },
  headerButtons: {
    flexDirection: 'row',
    gap: 10,
  },
  editButton: {
    paddingHorizontal: 15,
    paddingVertical: 8,
    backgroundColor: '#007AFF',
    borderRadius: 5,
  },
  editButtonText: {
    color: 'white',
    fontSize: 14,
  },
  deleteButton: {
    paddingHorizontal: 15,
    paddingVertical: 8,
    backgroundColor: '#FF3B30',
    borderRadius: 5,
  },
  deleteButtonText: {
    color: 'white',
    fontSize: 14,
  },
  chapterTabs: {
    backgroundColor: 'white',
    maxHeight: 50,
    borderBottomWidth: 1,
    borderBottomColor: '#e0e0e0',
  },
  chapterTab: {
    paddingHorizontal: 20,
    paddingVertical: 15,
    borderBottomWidth: 2,
    borderBottomColor: 'transparent',
  },
  chapterTabActive: {
    borderBottomColor: '#007AFF',
  },
  chapterTabText: {
    fontSize: 14,
    color: '#666',
  },
  chapterTabTextActive: {
    color: '#007AFF',
    fontWeight: 'bold',
  },
  contentContainer: {
    flex: 1,
    backgroundColor: 'white',
    padding: 20,
  },
  chapterTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    marginBottom: 20,
    color: '#333',
  },
  chapterContent: {
    fontSize: 16,
    lineHeight: 24,
    color: '#444',
  },
  emptyContent: {
    alignItems: 'center',
    marginTop: 50,
  },
  emptyText: {
    fontSize: 16,
    color: '#999',
    marginBottom: 20,
  },
  writeButton: {
    backgroundColor: '#007AFF',
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 8,
  },
  writeButtonText: {
    color: 'white',
    fontSize: 14,
    fontWeight: 'bold',
  },
  navigation: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: 'white',
    padding: 15,
    borderTopWidth: 1,
    borderTopColor: '#e0e0e0',
  },
  navButton: {
    paddingHorizontal: 20,
    paddingVertical: 10,
    backgroundColor: '#007AFF',
    borderRadius: 5,
  },
  navButtonDisabled: {
    opacity: 0.3,
  },
  navButtonText: {
    color: 'white',
    fontSize: 14,
    fontWeight: 'bold',
  },
  pageIndicator: {
    fontSize: 14,
    color: '#666',
  },
});