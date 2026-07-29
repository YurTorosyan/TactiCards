// api/parse-news.js
import axios from 'axios';

// Конфигурация Groq (бесплатный AI)
const GROQ_API_KEY = process.env.GROQ_API_KEY; // зададим в Vercel
const GROQ_MODEL = 'llama-3.1-8b-instant';   // быстрая и точная модель

export default async function handler(req, res) {
  // CORS
  res.setHeader('Access-Control-Allow-Origin', '*');
  if (req.method === 'OPTIONS') {
    res.setHeader('Access-Control-Allow-Methods', 'POST');
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
    return res.status(204).end();
  }

  const { url } = req.body;
  if (!url) return res.status(400).json({ error: 'URL обязателен' });

  try {
    // 1. Получаем текст через Jina Reader
    const jinaUrl = `https://r.jina.ai/${encodeURIComponent(url)}`;
    const { data: articleText } = await axios.get(jinaUrl, { timeout: 20000 });

    if (!articleText || articleText.length < 100) {
      return res.status(422).json({ error: 'Недостаточно текста' });
    }

    // 2. Формируем промпт для Groq
    const prompt = `Ты — редактор футбольного новостного приложения «И ЧЕ?». 
На основе текста создай JSON на русском языке с полями:
{
  "title": "хлёсткий заголовок (до 60 символов)",
  "description": "краткая выжимка (1-2 предложения)",
  "details": "детальный разбор (3-4 предложения)",
  "question": "провокационный вопрос в стиле «И че?»",
  "optionA": "вариант ответа A",
  "optionB": "вариант ответа B"
}
Верни ТОЛЬКО JSON, без пояснений.

Текст новости:
${articleText.slice(0, 6000)}`;

    // 3. Отправляем в Groq
    const groqResponse = await axios.post(
      'https://api.groq.com/openai/v1/chat/completions',
      {
        model: GROQ_MODEL,
        messages: [
          { role: 'system', content: 'Ты — полезный редактор, возвращаешь только JSON.' },
          { role: 'user', content: prompt }
        ],
        temperature: 0.7,
        response_format: { type: 'json_object' } // Groq поддерживает JSON mode
      },
      {
        headers: {
          'Authorization': `Bearer ${GROQ_API_KEY}`,
          'Content-Type': 'application/json'
        },
        timeout: 30000
      }
    );

    const content = groqResponse.data.choices[0].message.content;
    const parsed = JSON.parse(content);

    if (!parsed.title || !parsed.description || !parsed.question) {
      throw new Error('Неполный ответ от модели');
    }

    res.status(200).json(parsed);
  } catch (error) {
    console.error('Ошибка парсинга:', error.message);
    res.status(500).json({ error: 'Не удалось обработать новость' });
  }
}