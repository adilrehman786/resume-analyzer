/* ===========================
   DOM Elements
=========================== */

const resumeInput = document.getElementById("resume");
const analyzeBtn = document.getElementById("analyzeBtn");

const fileName = document.getElementById("fileName");

const loading = document.getElementById("loading");

const dashboard = document.getElementById("dashboard");

const scoreCircle = document.querySelector("#scoreCircle span");

const skillsCount = document.getElementById("skillsCount");

const missingCount = document.getElementById("missingCount");

const level = document.getElementById("level");

const skillsList = document.getElementById("skillsList");

const missingList = document.getElementById("missingList");

const suggestions = document.getElementById("suggestions");


/* ===========================
   Resume Text
=========================== */

let resumeText = "";

/* ===========================
   Show File Name
=========================== */

resumeInput.addEventListener("change", () => {

    if (!resumeInput.files.length) return;

    const file = resumeInput.files[0];

    const size = (file.size / (1024 * 1024)).toFixed(2);

    fileName.innerHTML = `
        <div class="file-success">

            <div class="success-icon">
                ✅
            </div>

            <div>

                <h4>${file.name}</h4>

                <p>${size} MB • Ready to Analyze</p>

            </div>

        </div>
    `;

});



/* ===========================
   Analyze Button
=========================== */

analyzeBtn.addEventListener("click", uploadResume);

/* ===========================
   Upload Resume
=========================== */

async function uploadResume() {

    if (!resumeInput.files.length) {

        alert("Please choose a PDF.");

        return;

    }

    const file = resumeInput.files[0];

    if (file.type !== "application/pdf") {

        alert("Only PDF allowed.");

        return;

    }

    loading.classList.remove("hidden");

    dashboard.classList.add("hidden");

    const formData = new FormData();

    formData.append("resume", file);

    try {

        const response = await fetch("/upload", {

            method: "POST",

            body: formData

        });

        const data = await response.json();

        loading.classList.add("hidden");

        if (!data.success) {

            alert("Unable to analyze resume.");

            return;

        }

        resumeText = data.text.toLowerCase();

        analyzeResume();

    }

    catch (err) {

        loading.classList.add("hidden");

        alert("Server Error");

        console.log(err);

    }

}
/* ===========================
   ATS Analyzer
=========================== */

function analyzeResume() {

    let score = 0;

    let foundSkills = [];

    let missingSkills = [];

    let suggestionList = [];

    const skills = [

        "html",
        "css",
        "javascript",
        "react",
        "node",
        "express",
        "mongodb",
        "mysql",
        "git",
        "github",
        "python",
        "java",
        "c++",
        "docker",
        "aws",
        "typescript",
        "sql",
        "bootstrap"

    ];

    skills.forEach(skill => {

        if (resumeText.includes(skill)) {

            foundSkills.push(skill);

            score += 3;

        }

        else {

            missingSkills.push(skill);

        }

    });

    /* -------------------------
       Resume Sections
    -------------------------- */

    const sections = [

        "summary",
        "objective",
        "education",
        "experience",
        "projects",
        "skills",
        "certifications",
        "languages"

    ];

    sections.forEach(section => {

        if (resumeText.includes(section)) {

            score += 5;

        }

        else {

            suggestionList.push(

                `Add ${capitalize(section)} section`

            );

        }

    });

    /* -------------------------
       Contact Details
    -------------------------- */

    if (resumeText.match(/[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[A-Za-z]{2,}/)) {

        score += 5;

    }

    else {

        suggestionList.push("Add Email Address");

    }

    if (resumeText.match(/\d{10}/)) {

        score += 5;

    }

    else {

        suggestionList.push("Add Phone Number");

    }

    if (resumeText.includes("linkedin")) {

        score += 5;

    }

    else {

        suggestionList.push("Add LinkedIn Profile");

    }

    if (resumeText.includes("github")) {

        score += 5;

    }

    else {

        suggestionList.push("Add GitHub Profile");

    }

    /* -------------------------
       Word Count
    -------------------------- */

    const words = resumeText.split(/\s+/).length;

    if (words > 350) {

        score += 10;

    }

    else {

        suggestionList.push(

            "Resume looks too short"

        );

    }

    /* -------------------------
       Maximum Score
    -------------------------- */

    if (score > 100) {

        score = 100;

    }

    displayResults(

        score,

        foundSkills,

        missingSkills,

        suggestionList

    );

}

/* ===========================
   Capitalize
=========================== */

function capitalize(word){

    return word.charAt(0).toUpperCase()+word.slice(1);

}
/* ===========================
   Display Results
=========================== */

function displayResults(score, foundSkills, missingSkills, suggestionList) {

    dashboard.classList.remove("hidden");

    animateScore(score);

    /* -------------------------
       Skills Count
    -------------------------- */

    skillsCount.textContent = foundSkills.length;

    missingCount.textContent = missingSkills.length;

    /* -------------------------
       Resume Level
    -------------------------- */

    if (score >= 90) {

        level.innerHTML = "Excellent";

        level.className = "good";

    }

    else if (score >= 75) {

        level.innerHTML = "Good";

        level.className = "good";

    }

    else if (score >= 60) {

        level.innerHTML = "Average";

        level.className = "warning";

    }

    else {

        level.innerHTML = "Needs Work";

        level.className = "bad";

    }

    /* -------------------------
       Skills
    -------------------------- */

    skillsList.innerHTML = "";

    foundSkills.forEach(skill => {

        const li = document.createElement("li");

        li.innerHTML = `✅ ${capitalize(skill)}`;

        skillsList.appendChild(li);

    });

    /* -------------------------
       Missing Skills
    -------------------------- */

    missingList.innerHTML = "";

    missingSkills.forEach(skill => {

        const li = document.createElement("li");

        li.innerHTML = `❌ ${capitalize(skill)}`;

        missingList.appendChild(li);

    });

    /* -------------------------
       Suggestions
    -------------------------- */

    suggestions.innerHTML = "";

    suggestionList.forEach(item => {

        const li = document.createElement("li");

        li.innerHTML = `💡 ${item}`;

        suggestions.appendChild(li);

    });

}

/* ===========================
   Animate Score
=========================== */

function animateScore(finalScore) {

    let current = 0;

    const circle = document.getElementById("scoreCircle");

    const text = circle.querySelector("span");

    const interval = setInterval(() => {

        current++;

        text.innerHTML = current + "%";

        /* Progress Circle */

        const degree = (current / 100) * 360;

        circle.style.background = `conic-gradient(
            #22c55e 0deg,
            #22c55e ${degree}deg,
            rgba(255,255,255,.12) ${degree}deg
        )`;

        if (current >= finalScore) {

            clearInterval(interval);

        }

    }, 18);

}
/* ===========================
   Reset Analyzer
=========================== */

function resetDashboard() {

    dashboard.classList.add("hidden");

    scoreCircle.textContent = "0%";

    scoreCircle.style.background =
        "conic-gradient(#22c55e 0deg, rgba(255,255,255,.12) 0deg)";

    skillsList.innerHTML = "";

    missingList.innerHTML = "";

    suggestions.innerHTML = "";

    skillsCount.textContent = "0";

    missingCount.textContent = "0";

    level.textContent = "-";

}

/* ===========================
   Analyze Again
=========================== */

resumeInput.addEventListener("click", () => {

    resetDashboard();

});

/* ===========================
   Upload Button State
=========================== */

resumeInput.addEventListener("change", () => {

    analyzeBtn.disabled = false;

    analyzeBtn.innerHTML = "🚀 Analyze Resume";

});

/* ===========================
   Loading State
=========================== */

function showLoading(){

    loading.classList.remove("hidden");

    dashboard.classList.add("hidden");

    analyzeBtn.disabled = true;

    analyzeBtn.innerHTML = "Analyzing...";

}

function hideLoading(){

    loading.classList.add("hidden");

    analyzeBtn.disabled = false;

    analyzeBtn.innerHTML = "Analyze Another Resume";

}

/* ===========================
   File Validation
=========================== */

resumeInput.addEventListener("change",()=>{

    const file=resumeInput.files[0];

    if(!file) return;

    if(file.size > 5 * 1024 * 1024){

        alert("Maximum file size is 5 MB.");

        resumeInput.value="";

        fileName.innerHTML="No file selected";

    }

});

/* ===========================
   Helper
=========================== */

function clearLists(){

    skillsList.innerHTML="";

    missingList.innerHTML="";

    suggestions.innerHTML="";

}

/* ===========================
   Success Animation
=========================== */

dashboard.addEventListener("animationend",()=>{

    dashboard.style.animation="";

});

/* ===========================
   Smooth Scroll
=========================== */

function showDashboard(){

    dashboard.classList.remove("hidden");

    dashboard.scrollIntoView({

        behavior:"smooth"

    });

}

/* ===========================
   Empty Results
=========================== */

function emptyMessage(){

    skillsList.innerHTML="<li>No Skills Found</li>";

    missingList.innerHTML="<li>No Missing Skills</li>";

    suggestions.innerHTML="<li>No Suggestions</li>";

}
app.post("/upload", upload.single("resume"), async (req, res) => {

    try {

        console.log("========== NEW REQUEST ==========");

        console.log("File:", req.file);

        if (!req.file) {
            return res.status(400).json({
                success: false,
                message: "No file uploaded."
            });
        }

        console.log("Path:", req.file.path);

        const dataBuffer = fs.readFileSync(req.file.path);

        console.log("PDF Read Successfully");

        const pdfData = await pdf(dataBuffer);

        console.log("PDF Parsed Successfully");

        fs.unlinkSync(req.file.path);

        res.json({
            success: true,
            text: pdfData.text
        });

    } catch (err) {

        console.error("ERROR:");
        console.error(err);

        res.status(500).json({
            success: false,
            message: err.message
        });

    }

});