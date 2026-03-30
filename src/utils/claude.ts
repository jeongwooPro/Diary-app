const CLAUDE_API_URL = 'https://api.anthropic.com/v1/messages';

async function callClaude(apiKey: string, prompt: string): Promise<string> {
  const response = await fetch(CLAUDE_API_URL, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'x-api-key': apiKey,
      'anthropic-version': '2023-06-01',
      'anthropic-dangerous-direct-browser-access': 'true',
    },
    body: JSON.stringify({
      model: 'claude-opus-4-6',
      max_tokens: 2048,
      messages: [{ role: 'user', content: prompt }],
    }),
  });

  if (!response.ok) {
    const err = await response.json().catch(() => ({}));
    throw new Error((err as { error?: { message?: string } }).error?.message ?? `API 오류: ${response.status}`);
  }

  const data = await response.json() as {
    content: Array<{ type: string; text: string }>;
  };
  return data.content[0]?.text ?? '';
}

export async function checkSpelling(apiKey: string, text: string): Promise<string> {
  const prompt = `다음 한국어 일기 텍스트의 맞춤법과 띄어쓰기를 검사하고 수정해주세요.

원문:
${text}

응답 형식:
- 수정된 전체 텍스트를 먼저 제시하고,
- 수정된 부분들을 "수정사항:" 아래에 항목별로 나열해주세요.
- 수정이 없으면 "수정사항 없음"이라고 표시해주세요.
- 한국어로 답해주세요.`;

  return callClaude(apiKey, prompt);
}

export async function analyzeMonth(apiKey: string, entries: string[], yearMonth: string): Promise<string> {
  const [year, month] = yearMonth.split('-');
  const monthLabel = `${year}년 ${parseInt(month)}월`;

  const diaryText = entries
    .map((content, i) => `[일기 ${i + 1}]\n${content}`)
    .join('\n\n---\n\n');

  const prompt = `다음은 ${monthLabel}에 작성된 일기들입니다. 이 달의 일기를 분석하여 한 달을 돌아보는 피드백을 제공해주세요.

${diaryText}

다음 형식으로 분석해주세요:

**이번 달 요약**
(이번 달 전반적인 분위기와 주요 사건 2~3문장으로 요약)

**잘한 점 / 긍정적인 면**
- (구체적인 사례와 함께 3~5가지 항목)

**아쉬운 점 / 개선할 점**
- (구체적인 사례와 함께 2~4가지 항목)

**다음 달을 위한 응원 한마디**
(따뜻하고 격려가 되는 한 문장)

한국어로 답해주세요.`;

  return callClaude(apiKey, prompt);
}
