var currentUser = JSON.parse(localStorage.getItem("currentUser")) || {
  name: "",
  score: 0,
  question: 0,
};

const scoreArray = [
  0, 100, 200, 300, 500, 1000, 2000, 4000, 8000, 16000, 32000, 64000, 125000,
  250000, 500000, 1000000,
];

let allUsers = JSON.parse(localStorage.getItem("allUsers")) || [];
var currentQuestionIndex = 0;
var ismuted = false;
let milestones = [1000, 32000, 500000];
var questions = [];
var score = 0;
var opinionChart;
var votes;
var queIndex = 1;
var delay = 7000;

// Lifeline usage flags
var fiftyUsed = false;
var callUsed = false;
var chartUsed = false;
var changeUsed = false;

const questionElement = document.querySelector(".question");
const answerElements = document.querySelectorAll(".answers_top div");
const scoreElements = document.querySelectorAll(".right_side li");

var helper1 = document.getElementById("helper1");
var helper2 = document.getElementById("helper2");
var helper3 = document.getElementById("helper3");
var helper4 = document.getElementById("helper4");

var endplaying = document.getElementById("endPlaying");
endplaying.addEventListener("click", withdraw);

helper1.addEventListener("click", deleteTwoAnswers);
helper2.addEventListener("click", callFriend);
helper3.addEventListener("click", initializeChartWithSound);
helper4.addEventListener("click", changeQuestion);

// Load questions
async function loadQuestions() {
  try {
    const response = await fetch("question.json");
    questions = await response.json();
    questions = shuffleArray(questions);
    displayQuestion();
  } catch (error) {
    console.error("Error loading questions:", error);
  }
}

// Shuffle array
function shuffleArray(array) {
  for (let i = array.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [array[i], array[j]] = [array[j], array[i]];
  }
  return array;
}

// Display question with delay
function displayQuestion() {
  const currentQuestion = questions[currentQuestionIndex];
  if (!currentQuestion) return;

  playSound(`Question${queIndex}`);
  queIndex++;

  questionElement.textContent = "";
  answerElements.forEach((el) => {
    el.textContent = "";
    el.className = "";
    el.onclick = null;
  });

  if (opinionChart) {
    opinionChart.destroy();
    opinionChart = null;
  }

  setTimeout(() => {
    questionElement.textContent = currentQuestion.question;
    answerElements.forEach((el, index) => {
      setTimeout(() => {
        el.textContent = `${String.fromCharCode(65 + index)} - ${
          currentQuestion.options[index]
        }`;
        el.onclick = () => checkAnswer(el, index);
      }, (index + 1) * 2000);
    });
  }, delay);
}

// Check answer
function checkAnswer(selectedElement, selectedIndex) {
  const currentQuestion = questions[currentQuestionIndex];
  delay = 3000;

  const previousActive = document.querySelector(".active_list");
  if (previousActive) previousActive.classList.remove("active_list");

  if (selectedIndex === currentQuestion.correct) {
    selectedElement.classList.add("twinkle-correct");
    score += 1;
    scoreElements[score].classList.add("active_list");

    currentUser.question++;
    currentUser.score = scoreArray[currentUser.question - 1];

    playSound(`correct${score}`);
    currentQuestionIndex++;

    setTimeout(() => {
      if (milestones.includes(currentUser.score)) {
        const continueGame = confirm(
          `لقد وصلت إلى ${currentUser.score.toLocaleString()} نقطة! هل تريد الاستمرار؟`
        );
        if (!continueGame) {
          saveUserScore();
          return;
        }
      }

      if (
        currentUser.score === 1000000 ||
        currentQuestionIndex >= questions.length
      ) {
        setTimeout(() => {
          alert("تهانينا! ربحت المليون!");
          stopSound("bg-music");
          saveUserScore();
        }, 3000);
      } else {
        displayQuestion();
      }
    }, 5000);
  } else {
    playSound("wrongAnswer");
    selectedElement.classList.add("twinkle-wrong");

    // Set score to the previous milestone
    let previousMilestone = 0;
    for (let i = 0; i < milestones.length; i++) {
      if (scoreArray[currentUser.question - 1] >= milestones[i]) {
        previousMilestone = milestones[i];
      } else {
        break;
      }
    }
    currentUser.score = previousMilestone;

    scoreElements[currentUser.question - 1].classList.add("active_list");

    setTimeout(() => {
      answerElements[currentQuestion.correct].classList.add("twinkle-correct");
      setTimeout(() => {
        alert(
          `إجابة خاطئة! اللعبة انتهت. مجموع نقاطك: ${currentUser.score.toLocaleString()}`
        );
        stopSound("wrongAnswer");
        saveUserScore();
      }, 5000);
    }, 5000);
  }
}

// 50:50 Lifeline
function deleteTwoAnswers() {
  if (fiftyUsed) return;
  fiftyUsed = true;
  helper1.classList.add("disallowed");

  const currentQuestion = questions[currentQuestionIndex];
  const answersArray = Array.from(answerElements);
  const incorrectAnswers = answersArray.filter(
    (el, i) => i !== currentQuestion.correct && el.textContent !== ""
  );
  shuffleArray(incorrectAnswers)
    .slice(0, 2)
    .forEach((el) => {
      el.textContent = "";
      el.onclick = null;
    });

  playSound("transition-sound");
}

// Call a Friend
function callFriend() {
  if (callUsed) return;
  callUsed = true;
  helper2.classList.add("disallowed");

  const currentQuestion = questions[currentQuestionIndex];
  const correctAnswerIndex = currentQuestion.correct;
  playSound("callFriend");

  setTimeout(() => {
    alert(
      `صديقك يقول ان الاجابة الصحيحة هي ${currentQuestion.options[correctAnswerIndex]}`
    );
  }, 17000);
}

// Audience Poll
function initializeChartWithSound() {
  if (chartUsed) return;
  chartUsed = true;
  helper3.classList.add("disallowed");

  playSound("communityOpinion");

  setTimeout(() => {
    initializeChart();
  }, 6000);
}

function initializeChart() {
  const currentQuestion = questions[currentQuestionIndex];
  const correctAnswerIndex = currentQuestion.correct;
  votes = generateVotes(correctAnswerIndex);

  const ctx = document.getElementById("opinion-chart").getContext("2d");
  if (opinionChart) opinionChart.destroy();

  opinionChart = new Chart(ctx, {
    type: "bar",
    data: {
      labels: ["A", "B", "C", "D"],
      datasets: [
        {
          label: "Audience Votes (%)",
          data: [0, 0, 0, 0],
          backgroundColor: ["blue", "blue", "blue", "blue"],
        },
      ],
    },
    options: {
      responsive: false,
      plugins: { legend: { display: false } },
      scales: { y: { beginAtZero: true, max: 100 } },
    },
  });

  animateVotes(votes, opinionChart);
}

// Animate votes
function animateVotes(finalVotes, chart) {
  const stepCount = 30;
  const intervalTime = 100;
  const currentData = Array(finalVotes.length).fill(0);
  let step = 0;
  const interval = setInterval(() => {
    if (step >= stepCount) {
      clearInterval(interval);
      chart.data.datasets[0].data = [...finalVotes];
      chart.update();
      return;
    }
    for (let i = 0; i < finalVotes.length; i++) {
      currentData[i] = Math.min(
        finalVotes[i],
        currentData[i] + Math.ceil(finalVotes[i] / stepCount)
      );
    }
    chart.data.datasets[0].data = [...currentData];
    chart.update();
    step++;
  }, intervalTime);
}

// Generate votes
function generateVotes(correctAnswerIndex) {
  const votes = Array(4).fill(0);
  let total = 100;
  for (let i = 0; i < votes.length; i++) {
    if (i !== correctAnswerIndex) {
      const rand = Math.floor(Math.random() * 20) + 5;
      votes[i] = rand;
      total -= rand;
    }
  }
  votes[correctAnswerIndex] = total;
  return votes;
}

// Change question
function changeQuestion() {
  if (changeUsed) return;
  changeUsed = true;
  helper4.classList.add("disallowed");

  const defaultQuestion = {
    question: "What is the difference between <div> and <span> in HTML?",
    options: [
      "No difference",
      "div is inline, span is block",
      "div is a block element, span is inline",
      "div is only for images",
    ],
    correct: 2,
  };

  const originalIndex = currentQuestionIndex;

  questionElement.textContent = "";
  answerElements.forEach((el) => {
    el.textContent = "";
    el.className = "";
    el.onclick = null;
  });

  questionElement.textContent = defaultQuestion.question;
  answerElements.forEach((el, index) => {
    el.textContent = `${String.fromCharCode(65 + index)} - ${
      defaultQuestion.options[index]
    }`;
    el.onclick = () => {
      const currentQuestion = questions[originalIndex];
      checkAnswer(
        el,
        index === defaultQuestion.correct ? currentQuestion.correct : index
      );
    };
  });
}

// Withdraw
function withdraw() {
  document.getElementById("customConfirm").style.display = "flex";
}

function handleConfirm(isConfirmed) {
  document.getElementById("customConfirm").style.display = "none";
  currentUser.name = localStorage.getItem("playerName");

  let withdrawMilestone = 0;
  for (let i = 0; i < milestones.length; i++) {
    if (scoreArray[currentUser.question - 1] >= milestones[i]) {
      withdrawMilestone = milestones[i];
    } else {
      break;
    }
  }

  currentUser.score = withdrawMilestone;

  if (isConfirmed) {
    setTimeout(() => {
      localStorage.setItem("currentUser", JSON.stringify(currentUser));
      window.location.href = "cheque.html";
    }, 2000);
  }
}

// Save score
function saveUserScore() {
  currentUser.name = localStorage.getItem("playerName");
  allUsers.push(currentUser);
  localStorage.setItem("currentUser", JSON.stringify(currentUser));
  localStorage.setItem("allUsers", JSON.stringify(allUsers));
  window.location.href = "cheque.html";
}

// Audio toggle
function toggleAudio() {
  ismuted = !ismuted;
  document.getElementById("audio-icon").className = ismuted
    ? "fas fa-volume-mute"
    : "fas fa-volume-up";
  document
    .querySelectorAll("audio,video")
    .forEach((el) => (el.muted = ismuted));
}

document.addEventListener("DOMContentLoaded", () => {
  loadQuestions();
});

function playSound(id) {
  const sound = document.getElementById(id);
  if (!sound) return;
  if (!sound.paused) sound.pause();
  sound.currentTime = 0;
  sound.play();
}

function stopSound(id) {
  const sound = document.getElementById(id);
  if (!sound) return;
  if (!sound.paused) {
    sound.pause();
    sound.currentTime = 0;
  }
}
