const quizContainer = document.getElementById("quiz");
const nextBtn = document.getElementById("nextBtn");
const progress = document.getElementById("progress");
const resultDiv = document.getElementById("result");

let questions = [];
let selectedQuestions = [];
let currentIndex = 0;
let score = 0;

async function loadQuestions() {
  try {
    const res = await fetch("/data/questions.json");
    questions = await res.json();
    
    selectedQuestions = shuffle(questions).slice(0, 5);

    showQuestion();
  } catch (e) {
    console.log("Error!: ", e.message);
    quizContainer.innerHTML = "فشل تحميل الأسئلة: ";
  }
}

function shuffle(array) {
  const arr = [...array];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  console.log(arr);
  return arr;
}

function showQuestion() {
  const q = selectedQuestions[currentIndex];
  console.log();
  quizContainer.innerHTML = `
    <h3>السؤال ${currentIndex + 1} /  ${q.question}</h3>
    <div class="answers">
    ${q.options
      .map(
        (opt, i) =>
          `<label>
              <input type="radio" name="opt" value="${i}">
              ${opt}
            </label>`
      )
      .join("")}
    </div>
  `;

  progress.textContent = `السؤال ${currentIndex + 1} من ${
    selectedQuestions.length
  }`;
  nextBtn.disabled = true;

  document.querySelectorAll('input[name="opt"]').forEach((input) => {
    input.addEventListener("change", () => {
      nextBtn.disabled = false;
    });
  });
}

nextBtn.addEventListener("click", () => {
  const selected = document.querySelector('input[name="opt"]:checked');
  if (!selected) return;

  const answer = Number(selected.value);
  const correct = selectedQuestions[currentIndex].answer;

  if (answer === correct) score++;

  currentIndex++;
  if (currentIndex < selectedQuestions.length) {
    showQuestion();
  } else {
    showResult();
  }
});

// عرض النتيجة بعد آخر سؤال
function showResult() {
  quizContainer.innerHTML = "";
  progress.textContent = "";
  nextBtn.style.display = "none";

  resultDiv.innerHTML = `
    <h2>انتهى الاختبار</h2>
    <p>نتيجتك: ${score} من ${selectedQuestions.length}</p>
    <label>
    اسمك: 
      <input type="text" id="playerName" />
    </label>
    <button id="saveBtn" type="submit">حفظ النتيجة</button>
  `;

  document.getElementById("saveBtn").addEventListener("click", saveResult);
}

async function saveResult() {
  const name = document.getElementById("playerName").value.trim();

  if (!name) {
    alert("أدخل اسمك أولاً");
    return;
  }

  try {
    const res = await fetch("/api/results", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name,
        score,
        maxScore: selectedQuestions.length,
      }),
    });

    const data = await res.json();
    if (!res.ok) throw new Error(data.error || "حدث خطأ أثناء الحفظ");

    alert("تم حفظ النتيجة بنجاح");
    document.getElementById("saveBtn").disabled = true;
  } catch (e) {
    alert("الخادم غير متصل");
    console.log("Error", e.message);
  }
}

// بدء التشغيل
loadQuestions();
