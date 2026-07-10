import { ClaudeMessage } from '../../config/claude';

const PROXY_URL = process.env.EXPO_PUBLIC_CLAUDE_PROXY_URL
  || (typeof window !== 'undefined'
    ? '/api/claude'
    : 'https://ai-book-maker-mobile.vercel.app/api/claude');
// Mock 데이터 사용 옵션 (프록시 서버가 없을 때)
const USE_MOCK = false; // 프록시 서버 사용하므로 비활성화

export interface GenerateTableOfContentsParams {
  topic: string;
}

export interface GenerateChapterContentParams {
  bookTitle: string;
  topic: string;
  chapterTitle: string;
  customGuide?: string;
  previousContent?: string;
  isAddMore?: boolean;
}

class ClaudeService {
  private async callAPI(messages: ClaudeMessage[]): Promise<string> {
    // Mock 데이터 사용 (프록시 서버가 없을 때)
    if (USE_MOCK) {
      console.log('[Mock API] 요청 받음:', messages);
      
      // 주제에 따른 Mock 응답 생성
      const userMessage = messages[0]?.content || '';
      
      if (userMessage.includes('목차')) {
        // 목차 생성 Mock
        return this.getMockTableOfContents(userMessage);
      } else {
        // 챕터 내용 생성 Mock
        return this.getMockChapterContent(userMessage);
      }
    }
    
    try {
      console.log('API 호출:', PROXY_URL);
      
      const response = await fetch(PROXY_URL, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          model: 'claude-3-5-sonnet-20241022',
          max_tokens: 4000,
          messages: messages
        })
      });

      if (!response.ok) {
        const error = await response.text();
        throw new Error(`API request failed: ${response.status} - ${error}`);
      }

      const data = await response.json();
      return data.content[0].text;
    } catch (error) {
      console.error('Claude API Error:', error);
      throw error;
    }
  }

  async generateTableOfContents({ topic }: GenerateTableOfContentsParams) {
    const prompt = `주제: "${topic}"

이 주제에 대한 전자책의 목차를 생성해주세요. 
- 10-15개의 챕터로 구성
- 각 챕터는 논리적인 순서로 배열
- 독자가 체계적으로 학습할 수 있는 구조
- 챕터 제목만 생성 (내용은 생성하지 않음)

다음 형식으로 응답해주세요:
제목: [책 제목]
1. [챕터 1 제목]
2. [챕터 2 제목]
...`;

    const response = await this.callAPI([
      { role: 'user', content: prompt }
    ]);

    return this.parseTableOfContents(response);
  }

  async generateChapterContent({
    bookTitle,
    topic,
    chapterTitle,
    customGuide,
    previousContent,
    isAddMore
  }: GenerateChapterContentParams): Promise<string> {
    let prompt = `책 제목: ${bookTitle}
주제: ${topic}
챕터 제목: ${chapterTitle}

`;

    if (isAddMore && previousContent) {
      prompt += `기존 내용:
${previousContent}

위 내용에 이어서 추가 내용을 작성해주세요. 기존 내용과 자연스럽게 연결되도록 작성해주세요.`;
    } else {
      prompt += `이 챕터의 내용을 상세하게 작성해주세요.`;
    }

    if (customGuide) {
      prompt += `

작성 가이드: ${customGuide}`;
    }

    prompt += `

요구사항:
- 2000-3000자 분량으로 작성
- 구체적인 예시와 설명 포함
- 읽기 쉬운 문체로 작성
- 실용적이고 actionable한 내용
- 독자가 이해하기 쉽도록 단계별 설명`;

    const response = await this.callAPI([
      { role: 'user', content: prompt }
    ]);

    return response;
  }

  private parseTableOfContents(response: string) {
    const lines = response.split('\n').filter(line => line.trim());
    let title = '';
    const chapters: { title: string; order: number }[] = [];

    lines.forEach((line) => {
      if (line.startsWith('제목:')) {
        title = line.replace('제목:', '').trim();
      } else if (/^\d+\./.test(line)) {
        const chapterTitle = line.replace(/^\d+\.\s*/, '').trim();
        chapters.push({
          title: chapterTitle,
          order: chapters.length
        });
      }
    });

    return {
      title: title || `${response.split('\n')[0]} 가이드북`,
      chapters
    };
  }

  // Mock 데이터 생성 메서드
  private getMockTableOfContents(prompt: string): string {
    // 주제 추출
    const topicMatch = prompt.match(/주제: "([^"]+)"/);
    const topic = topicMatch ? topicMatch[1] : 'AI 기초';
    
    console.log('[Mock API] 목차 생성 - 주제:', topic);
    
    return `제목: ${topic} 완벽 가이드
1. ${topic} 소개 및 개요
2. 핵심 개념과 원리 이해하기
3. 개발 환경 구축하기
4. 기초 문법과 구조 학습
5. 핵심 기능 구현하기
6. UI/UX 디자인 및 컴포넌트 제작
7. 상태 관리와 데이터 처리
8. API 연동 및 비동기 처리
9. 테스트와 디버깅 기법
10. 성능 최적화 전략
11. 배포와 CI/CD 구축
12. 보안 모범 사례
13. 실전 프로젝트 개발
14. 문제 해결과 FAQ
15. 추가 학습 리소스`;
  }

  private getMockChapterContent(prompt: string): string {
    console.log('[Mock API] 챕터 내용 생성');
    
    return `# Mock 챕터 내용

이것은 테스트를 위한 Mock 데이터입니다.

## 주요 내용

실제 환경에서는 Claude API를 통해 생성된 콘텐츠가 표시됩니다.
현재 웹 환경에서 CORS 문제로 인해 Mock 데이터를 사용 중입니다.

### 테스트 목록
- API 연결 테스트
- 데이터 저장 테스트
- UI 반응성 테스트

실제 앱에서는:
1. 모바일: Claude API 직접 호출
2. 웹 프로덕션: Vercel Functions 통한 API 호출

이 방식으로 CORS 문제를 해결할 수 있습니다.`;
  }
}

export const claudeService = new ClaudeService();
