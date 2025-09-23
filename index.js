import { GoogleGenAI } from "@google/genai";
import "dotenv/config";
import express from "express";
import multer from "multer";
import fs from "fs/promises";
import cors from "cors";

const app = express();
const upload = multer();
const ai = new GoogleGenAI({});
//inisialisasi model ai
const geminiModels = {
  text: "gemini-2.5-flash-lite",
  chat: "gemini-2.5-pro",
  image: "gemini-2.5-flash",
  audio: "gemini-2.5-flash-lite",
  document: "gemini-2.5-flash-lite",
};

//inisialisasi aplikasi back-end/server
app.use(cors()); // .use() -> panggil/bikin midlware
// app.use(() => {}); opsional
app.use(express.json());
app.use(express.static('static')); // -> ketika diaksees di http://localhost:[PORT]

//inisialisasi route-nya
//.get() .post() .patch() delete() -> yang paling umum di pakai

app.post("/generate-text", async (req, res) => {
  //handle bagaimana request dilakukan oleh user

  const { message } = req.body || {};

  if (!message || typeof message !== "string") {
    res
      .status(400)
      .json({ message: "Pesan tidak ada atau foramatnya tidak sesuai" });
    return;
  }

  const response = await ai.models.generateContent({
    contents: message,
    model: geminiModels.text,
  });

  res.status(200).json({
    reply: response.text,
  });
});

app.post("/chat", async (req, res) => {
  //
  const { conversation } = req.body;
  //const conversation = req.body.conversation;

  //guard clous 1 -- cek conversation nya itu array atau bukan
  if (!conversation || !Array.isArray(conversation)) {
    res.status(400).json({
      success: false,
      data: null,
      message: "Percakapan tidak valid!",
    });
  }

  //Guard clause 2 -- cek integritas data-nya
  let dataIsInvalid = false; //semantic = metode yang dibuat semudah mungkin

  conversation.forEach((item) => {
    if (!item) {
      dataIsInvalid = true;
    } else if (typeof item !== "object") {
      dataIsInvalid = true;
    } else if (!item.role || !item.message) {
      dataIsInvalid = true;
    }
  });

  if (dataIsInvalid) {
    return res.status(400).json({
      success: false,
      data: null,
      message: "Ada data yang invalid pada percakapan!!",
    });
  }

  //Mapping
  const contents = conversation.map((item) => {
    return {
      role: item.role,
      parts: [{ text: item.message }],
    };
  });

  try {
    //
    const aiResponse = await ai.models.generateContent({
      model: geminiModels.chat,
      contents, //object property shorthand
    });

    return res.status(200).json({
      success: true,
      data: aiResponse.text,
      message: null,
    });
  } catch (e) {
    console.log({ e });
    return res.status(e.code || 500).json({
      success: false,
      data: null,
      message: e.message,
    });
  }
});

// async function main() {
//   const response = await ai.models.generateContent({
//     model: "gemini-2.5-flash",
//     contents: "Helloo",
//   });
//   console.log(response.text);
// }

// await main();

//panggil si app-nya di sini
const port = 3000;

app.listen(port, () => {
  console.log("I Love You", port);
});
