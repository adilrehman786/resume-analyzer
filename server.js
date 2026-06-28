const express = require("express");
const multer = require("multer");
const pdf = require("pdf-parse");
const fs = require("fs");
const path = require("path");

const app = express();

app.use(express.static("public"));

const storage = multer.diskStorage({

    destination: function(req,file,cb){

        cb(null,"uploads/");

    },

    filename:function(req,file,cb){

        cb(null,Date.now()+"-"+file.originalname);

    }

});

const upload = multer({

    storage

});

app.get("/",(req,res)=>{

    res.sendFile(path.join(__dirname,"public","index.html"));

});

app.post("/upload",upload.single("resume"),async(req,res)=>{

    try{

        const dataBuffer = fs.readFileSync(req.file.path);

        const pdfData = await pdf(dataBuffer);

        fs.unlinkSync(req.file.path);

        res.json({

            success:true,

            text:pdfData.text

        });

    }

    catch(error){

        console.log(error);

        res.status(500).json({

            success:false,

            message:"Unable to read PDF."

        });

    }

});

const PORT = 3000;

app.listen(PORT,()=>{

    console.log(`Server Running On Port ${PORT}`);

});