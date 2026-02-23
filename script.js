// ==========================
// STATE MANAGEMENT
// ==========================

localStorage.clear();
const form = document.getElementById("student-form");
const startBtn = document.getElementById("startBtn");
const quizSection = document.getElementById("quiz-section");
const homeSection = document.getElementById("home-section");
const resultSection = document.getElementById("result-section");
const questionsContainer = document.getElementById("questions-container");
const resultContent = document.getElementById("result-content");
const timeDisplay = document.getElementById("time");

let timerInterval;
let duration = 15 * 60;
let currentStudent = null;

// ==========================
// QUESTIONS
// ==========================

const questions = [
  /* ===== DATABASE BASICS & KEYS ===== */
  {
    q: "Which key uniquely identifies a record in a table?",
    options: ["Foreign Key", "Primary Key", "Candidate Key", "Composite Key"],
    answer: 1
  },
  {
    q: "A candidate key is:",
    options: ["Optional key", "A key that can become primary key", "Foreign key", "Index"],
    answer: 1
  },
  {
    q: "Which key is used to establish a relationship between two tables?",
    options: ["Primary Key", "Foreign Key", "Candidate Key", "Unique Key"],
    answer: 1
  },
  {
    q: "Which normal form eliminates partial dependency?",
    options: ["1NF", "2NF", "3NF", "BCNF"],
    answer: 1
  },
  {
    q: "Third Normal Form (3NF) removes:",
    options: ["Transitive dependency", "Partial dependency", "Redundant rows", "Duplicate tables"],
    answer: 0
  },
  {
    q: "What does BCNF stand for?",
    options: ["Basic Canonical Normal Form", "Boyce-Codd Normal Form", "Binary Column Normal Form", "Best Common Normal Form"],
    answer: 1
  },
  
  /* ===== DEADLOCK ===== */
  {
    q: "Deadlock occurs when:",
    options: ["All processes finish on time", "Processes wait indefinitely for resources", "Only one process is running", "No resources are allocated"],
    answer: 1
  },
  {
    q: "Which is NOT a method to handle deadlock?",
    options: ["Deadlock Prevention", "Deadlock Detection", "Deadlock Avoidance", "Deadlock Ignorance"],
    answer: 3
  },
  {
    q: "Wait-for graph is used for:",
    options: ["Normalizing tables", "Deadlock detection", "Query optimization", "Backup"],
    answer: 1
  },
  {
    q: "Circular wait is related to:",
    options: ["Deadlock", "Replication", "Normalization", "Indexing"],
    answer: 0
  },

  /* ===== DISTRIBUTED DATABASES (DDBMS) ===== */
  {
    q: "DDBMS stands for:",
    options: ["Distributed Database Management System", "Database Data Management System", "Distributed Data Modeling System", "Data Design Management System"],
    answer: 0
  },
  {
    q: "Transparency in DDBMS ensures:",
    options: ["Users know all physical locations", "Users unaware of distribution", "System runs slower", "Data is duplicated everywhere"],
    answer: 1
  },
  {
    q: "Fragmentation in DDBMS is:",
    options: ["Breaking database into pieces", "Merging tables", "Creating indexes", "Deleting duplicates"],
    answer: 0
  },
  {
    q: "Replication in DDBMS means:",
    options: ["Storing multiple copies of data", "Normalizing tables", "Deadlock prevention", "Removing candidate keys"],
    answer: 0
  },
  {
    q: "Which is a disadvantage of DDBMS?",
    options: ["Faster access", "Complex management", "Fault tolerance", "Data sharing"],
    answer: 1
  },

  /* ===== MORE KEYS & NORMALIZATION ===== */
  {
    q: "A foreign key in one table refers to:",
    options: ["Candidate Key", "Primary Key of another table", "Any unique value", "Index"],
    answer: 1
  },
  {
    q: "Composite key is:",
    options: ["Single column key", "Combination of multiple columns", "Foreign key only", "Primary key only"],
    answer: 1
  },
  {
    q: "Normalization is primarily done to:",
    options: ["Reduce redundancy", "Increase redundancy", "Create indexes", "Store logs"],
    answer: 0
  },
  {
    q: "Denormalization may be used to:",
    options: ["Reduce storage", "Improve query performance", "Eliminate foreign keys", "Prevent deadlock"],
    answer: 1
  },
  {
    q: "1NF (First Normal Form) ensures:",
    options: ["Atomic values in columns", "No duplicate rows", "Transitive dependency removed", "BCNF compliance"],
    answer: 0
  }
];


// ==========================
// VALIDATION
// ==========================

const inputs = form.querySelectorAll("input");

inputs.forEach(input => {
    input.addEventListener("input", validateForm);
});

function validateForm() {
    let valid = true;

    inputs.forEach(input => {
        if (input.value.trim() === "") valid = false;
    });

    startBtn.disabled = !valid;
}

// ==========================
// ONE ATTEMPT LOGIC
// ==========================

function hasAttempted(roll) {
    return localStorage.getItem("quiz_attempt_" + roll);
}

function lockAttempt(roll, data) {
    localStorage.setItem("quiz_attempt_" + roll, JSON.stringify(data));
}

// ==========================
// QUIZ START
// ==========================

form.addEventListener("submit", function(e) {
    e.preventDefault();

    const roll = rollNo.value.trim();

    if (hasAttempted(roll)) {
        alert("This Roll No has already attempted the quiz.");
        startBtn.disabled = true;
        return;
    }

    currentStudent = {
        roll: roll,
        name: studentName.value.trim(),
        semester: semester.value.trim()
    };

    homeSection.classList.add("hidden");
    quizSection.classList.remove("hidden");

    renderQuestions();
    startTimer();
});

// ==========================
// RENDER QUESTIONS
// ==========================

function renderQuestions() {
    questionsContainer.innerHTML = "";

    questions.forEach((q,index)=>{
        const card = document.createElement("div");
        card.classList.add("question-card");

        card.innerHTML = `
            <h3>${index+1}. ${q.q}</h3>
            ${q.options.map((opt,i)=>`
                <div class="option">
                    <input type="radio" name="q${index}" value="${i}">
                    ${opt}
                </div>
            `).join("")}
        `;

        questionsContainer.appendChild(card);
    });
}

// ==========================
// TIMER
// ==========================

function startTimer() {
    timerInterval = setInterval(()=>{
        let minutes = Math.floor(duration/60);
        let seconds = duration%60;

        timeDisplay.textContent = 
        `${minutes}:${seconds<10?'0':''}${seconds}`;

        duration--;

        if(duration < 0) {
            clearInterval(timerInterval);
            submitQuiz(true);
        }
    },1000);
}

// ==========================
// SUBMIT
// ==========================

document.getElementById("submitBtn")
.addEventListener("click", ()=> submitQuiz(false));

function submitQuiz(auto=false) {

    clearInterval(timerInterval);

    let score = 0;

    questions.forEach((q,index)=>{
        const selected = document.querySelector(
            `input[name="q${index}"]:checked`
        );

        if(selected && parseInt(selected.value) === q.answer)
            score++;
    });

    const resultData = {
        ...currentStudent,
        score: score,
        total: questions.length
    };

    lockAttempt(currentStudent.roll, resultData);

    quizSection.classList.add("hidden");
    resultSection.classList.remove("hidden");

    resultContent.innerHTML = `
        <p><strong>Name:</strong> ${resultData.name}</p>
        <p><strong>Roll No:</strong> ${resultData.roll}</p>
        <p><strong>Semester:</strong> ${resultData.semester}</p>
        <p><strong>Marks:</strong> ${resultData.score} / ${resultData.total}</p>
        <p>${auto ? "Auto Submitted (Time Expired)" : "Submitted Successfully"}</p>
    `;
}
