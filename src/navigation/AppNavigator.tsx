import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createStackNavigator } from '@react-navigation/stack';
import HomeScreen from '../screens/HomeScreen';
import CreateBookScreen from '../screens/CreateBookScreen';
import EditChaptersScreen from '../screens/EditChaptersScreen';
import BookDetailScreen from '../screens/BookDetailScreen';

export type RootStackParamList = {
  Home: undefined;
  CreateBook: undefined;
  EditChapters: { bookId: string };
  BookDetail: { bookId: string };
};

const Stack = createStackNavigator<RootStackParamList>();

export default function AppNavigator() {
  return (
    <NavigationContainer>
      <Stack.Navigator initialRouteName="Home">
        <Stack.Screen 
          name="Home" 
          component={HomeScreen} 
          options={{ title: 'AI Book Maker' }}
        />
        <Stack.Screen 
          name="CreateBook" 
          component={CreateBookScreen} 
          options={{ title: '새 책 만들기' }}
        />
        <Stack.Screen 
          name="EditChapters" 
          component={EditChaptersScreen} 
          options={{ title: '챕터 편집' }}
        />
        <Stack.Screen 
          name="BookDetail" 
          component={BookDetailScreen} 
          options={{ title: '책 상세보기' }}
        />
      </Stack.Navigator>
    </NavigationContainer>
  );
}