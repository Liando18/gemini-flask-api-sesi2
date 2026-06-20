import 'dotenv/config';
import express from 'express';
import multer from 'multer';
import { GoogleGenAI } from '@google/genai';

const app = express();
const upload = multer();
const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
const GEMINI_MODEL = 'gemini-2.5-flash';

app.use(express.json());

const PORT = 3000;
app.listen(PORT, () => console.log(`Server ready on http://localhost:${PORT}`));

app.post('/generate-text', async (req, res) => {
    const { prompt } = req.body;

    try {
        const response = await ai.models.generateContent({
            model: GEMINI_MODEL,
            contents: prompt
        });

        res.status(200).json({ result: response.text });
    } catch (e) {
        console.log(e);
        res.status(500).json({ message: e.message });
    }
});

app.post('/generate-from-image', upload.single('image'), async (req, res) => {
    const { prompt } = req.body;

    if (!req.file) {
        return res.status(400).json({ message: "Harus mengunggah file gambar" });
    }

    try {
        const base64Image = req.file.buffer.toString('base64');

        const response = await ai.models.generateContent({
            model: GEMINI_MODEL,
            contents: [
                prompt || "Jelaskan ini gambar apa",
                {
                    inlineData: {
                        data: base64Image,
                        mimeType: req.file.mimetype
                    }
                }
            ]
        });

        res.status(200).json({ result: response.text });
    } catch (e) {
        console.log(e);
        res.status(500).json({ message: e.message });
    }
});

app.post('/generate-from-audio', upload.single('audio'), async (req, res) => {
    const { prompt } = req.body;

    if (!req.file) {
        return res.status(400).json({ message: "Harus mengunggah file audio" });
    }

    if (!req.file.mimetype.startsWith('audio/')) {
        return res.status(400).json({ message: "File harus berupa format audio" });
    }

    try {
        const base64Audio = req.file.buffer.toString('base64');

        const response = await ai.models.generateContent({
            model: GEMINI_MODEL,
            contents: [
                prompt || "Tolong buatkan transkrip dari rekaman berikut",
                {
                    inlineData: {
                        data: base64Audio,
                        mimeType: req.file.mimetype
                    }
                }
            ]
        });

        res.status(200).json({ result: response.text });
    } catch (e) {
        console.log(e);
        res.status(500).json({ message: e.message });
    }
});

app.post('/generate-from-document', upload.single('document'), async (req, res) => {
    const { prompt } = req.body;

    if (!req.file) {
        return res.status(400).json({ message: "Harus mengunggah file dokumen" });
    }

    if (req.file.mimetype !== 'application/pdf') {
        return res.status(400).json({ message: "Format dokumen belum didukung" });
    }

    try {
        const base64Doc = req.file.buffer.toString('base64');

        const response = await ai.models.generateContent({
            model: GEMINI_MODEL,
            contents: [
                prompt || "Tolong buatkan ringkasan dari dokumen ini",
                {
                    inlineData: {
                        data: base64Doc,
                        mimeType: req.file.mimetype
                    }
                }
            ]
        });

        res.status(200).json({ result: response.text });
    } catch (e) {
        console.log(e);
        res.status(500).json({ message: e.message });
    }
});