let currentQuestions = [];
let userName = "";
let testCode = "";
let timeLeft = 600; 
let timerInterval;

const BOT_TOKEN = "8992953611:AAHma_RuvVYPyRa3EvrYRMQjx8aclIJOHbE";
const CHAT_ID = "7483283100";

function startTest() {
    userName = document.getElementById("username").value.trim();
    testCode = document.getElementById("test-code").value.trim();

    if (!userName || !testCode) {
        alert("Iltimos, ismingizni va test kodini kiriting!");
        return;
    }

    if (!testDatabase[testCode]) {
        alert("Bunday kodli test topilmadi!");
        return;
    }

    currentQuestions = testDatabase[testCode];
    
    document.getElementById("auth-section").classList.add("hidden");
    document.getElementById("test-section").classList.remove("hidden");
    document.getElementById("user-display").innerText = `Oʻquvchi: ${userName}`;

    renderQuestions();
    startTimer();
}

function renderQuestions() {
    const container = document.getElementById("quiz-container");
    container.innerHTML = "";

    currentQuestions.forEach((q, qIndex) => {
        let qHtml = `<div class="question-block">
            <p class="question-title">${qIndex + 1}. ${q.question}</p>`;
        
        q.options.forEach((opt, oIndex) => {
            qHtml += `
                <label class="option-label">
                    <input type="radio" name="q${qIndex}" value="${oIndex}"> ${opt}
                </label>`;
        });

        qHtml += `</div>`;
        container.innerHTML += qHtml;
    });
}

function startTimer() {
    timerInterval = setInterval(() => {
        if (timeLeft <= 0) {
            clearInterval(timerInterval);
            finishTest();
        } else {
            timeLeft--;
            let minutes = Math.floor(timeLeft / 60);
            let seconds = timeLeft % 60;
            document.getElementById("timer").innerText = `Vaqt: ${minutes}:${seconds < 10 ? '0' : ''}${seconds}`;
        }
    }, 1000);
}

function finishTest() {
    clearInterval(timerInterval);
    let score = 0;

    currentQuestions.forEach((q, qIndex) => {
        const selected = document.querySelector(`input[name="q${qIndex}"]:checked`);
        if (selected && parseInt(selected.value) === q.answer) {
            score++;
        }
    });

    let percent = Math.round((score / currentQuestions.length) * 100);
    let rank = "";
    let icon = "";

    if (percent >= 85) { rank = "Advanced"; icon = "💎"; }
    else if (percent >= 65) { rank = "Intermediate"; icon = "🏆"; }
    else if (percent >= 40) { rank = "Elementary"; icon = "🥈"; }
    else { rank = "Basic"; icon = "📜"; }

    document.getElementById("test-section").classList.add("hidden");
    document.getElementById("result-section").classList.remove("hidden");
    document.getElementById("result-text").innerHTML = `Natijangiz: <b>${score}/${currentQuestions.length}</b> ta to'g'ri (${percent}%)<br>Sizga <b>${rank}</b> darajasi berildi!`;

    document.getElementById("cert-name").innerText = userName.toUpperCase();
    document.getElementById("cert-level").innerText = rank.toUpperCase();
    document.getElementById("cert-badge-icon").innerText = icon;
    
    let fanNomi = testCode === "10" ? "Mathematics" : "English Language";
    document.getElementById("cert-desc").innerText = `Has successfully completed the online ${fanNomi} examination and demonstrated outstanding performance, achieving the level of:`;
    
    let bugun = new Date();
    document.getElementById("cert-date").innerText = bugun.toLocaleDateString();
    document.getElementById("cert-id").innerText = `Verify ID: SM-${Math.floor(100000 + Math.random() * 900000)}`;

    sendTelegramNotification(score, rank, percent);
}

function sendTelegramNotification(score, rank, percent) {
    const message = `🔔 *SmartMath Yangi Natija!*\n\n👤 *Oʻquvchi:* ${userName}\n🔑 *Test kodi:* ${testCode}\n✅ *Toʻgʻri javoblar:* ${score}/${currentQuestions.length} (${percent}%)\n🏅 *Darajasi:* ${rank} ${document.getElementById("cert-id").innerText}`;
    const url = `https://api.telegram.org/bot${BOT_TOKEN}/sendMessage`;
    
    fetch(url, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ chat_id: CHAT_ID, text: message, parse_mode: "Markdown" })
    }).catch(err => console.error("Telegramga yuborishda xatolik:", err));
}