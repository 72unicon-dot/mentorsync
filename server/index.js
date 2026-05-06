const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');
const { OpenAI } = require('openai');
const multer = require('multer');
const fs = require('fs');
const path = require('path');
const pdf = require('pdf-parse');

dotenv.config();

const app = express();
const port = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

// Multer setup for voice files
const upload = multer({ dest: 'uploads/' });

// Create uploads directory if it doesn't exist
if (!fs.existsSync('uploads')) {
  fs.mkdirSync('uploads');
}

// Health check
app.get('/', (req, res) => {
  res.send('MentorSync Proxy Server is running');
});

// Transcription Endpoint (Whisper)
app.post('/api/transcribe', upload.single('audio'), async (req, res) => {
  let tempPath = null;
  try {
    const file = req.file;
    if (!file) return res.status(400).json({ error: 'No audio file provided' });

    // OpenAI needs a file extension to recognize the format.
    // Multer saves without extension, so we rename it.
    tempPath = file.path + '.webm';
    fs.renameSync(file.path, tempPath);

    const transcription = await openai.audio.transcriptions.create({
      file: fs.createReadStream(tempPath),
      model: "whisper-1",
    });

    // Clean up
    fs.unlinkSync(tempPath);

    res.json({ text: transcription.text });
  } catch (error) {
    console.error('Transcription error:', error);
    if (tempPath && fs.existsSync(tempPath)) fs.unlinkSync(tempPath);
    res.status(500).json({ error: error.message });
  }
});

// PDF Text Extraction Endpoint
app.post('/api/extract-pdf', upload.single('pdf'), async (req, res) => {
  try {
    const file = req.file;
    if (!file) return res.status(400).json({ error: 'No PDF file provided' });

    const dataBuffer = fs.readFileSync(file.path);
    const data = await pdf(dataBuffer);

    // Clean up
    fs.unlinkSync(file.path);

    res.json({ text: data.text });
  } catch (error) {
    console.error('PDF Extraction error:', error);
    if (req.file && fs.existsSync(req.file.path)) fs.unlinkSync(req.file.path);
    res.status(500).json({ error: error.message });
  }
});

// Summarization & Recommendation Endpoint (GPT-4o)
app.post('/api/analyze', async (req, res) => {
  try {
    const { type, content, referenceText } = req.body; // type: 'lecture' or 'mentoring'

    let systemPrompt = "";
    
    if (type === 'lecture') {
      systemPrompt = `당신은 전문 교육 컨설턴트입니다. 모든 답변은 반드시 한국어(Korean)로 작성해야 합니다.
        강의 내용(content)과 사전 교재(referenceText)를 비교 분석하여 다음 JSON 형식으로 응답하세요.
        {
          "summary": "강의 전체 내용을 한국어로 요약",
          "matchScore": 85,
          "comparison": "교재와 강의의 차이점을 한국어로 상세 설명",
          "recommendations": [
            { "title": "추천 자료 제목", "desc": "자료 설명(한글)", "type": "video/book", "match": "90%" }
          ]
        }
        중요: 모든 문자열 값은 반드시 한국어로 작성하세요.`;
    } else {
      systemPrompt = `당신은 전문 멘토링 코치입니다. 모든 답변은 반드시 한국어(Korean)로 작성해야 합니다.
        제공된 내용을 분석하여 summary, keyPoints, suggestions 필드를 포함한 JSON으로 응답하세요.
        모든 내용은 한국어로 작성해야 합니다.`;
    }

    const response = await openai.chat.completions.create({
      model: "gpt-4o",
      messages: [
        { role: "system", content: systemPrompt },
        { role: "user", content: `Reference Material: ${referenceText || 'None'}\n\nActual Lecture Content: ${content}\n\n결과는 반드시 한국어로 작성해 주세요.` }
      ],
      response_format: { type: "json_object" }
    });

    res.json(JSON.parse(response.choices[0].message.content));
  } catch (error) {
    console.error('Analysis error:', error);
    res.status(500).json({ error: error.message });
  }
});

app.listen(port, () => {
  console.log(`Server running on port ${port}`);
});
