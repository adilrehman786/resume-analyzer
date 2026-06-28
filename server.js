const express = require("express");
const multer = require("multer");
const pdf = require("pdf-parse");
const path = require("path");

const app = express();

app.use(express.static("public"));

const upload = multer({
    storage: multer.memoryStorage()
});

app.get("/", (req, res) => {
    res.sendFile(path.join(__dirname, "public", "index.html"));
});

app.post("/upload", upload.single("resume"), async (req, res) => {

    try {

        const pdfData = await pdf(req.file.buffer);

        res.json({
            success: true,
            text: pdfData.text
        });

    } catch (error) {

        console.log(error);

        res.status(500).json({
            success: false,
            message: error.message
        });

    }

});

const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {
    console.log(`Server Running On Port ${PORT}`);
});