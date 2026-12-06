
let lastAnswer = "";
let selectedLanguage = "bn";

function addLanguageSelector() {
    if (document.getElementById("languageSelect")) return;

    const selector = document.createElement("select");
    selector.id = "languageSelect";
    selector.innerHTML = `
        <option value="bn">বাংলা</option>
        <option value="en">English</option>
    `;

    selector.style.padding = "8px 12px";
    selector.style.borderRadius = "8px";
    selector.style.margin = "8px";
    selector.style.cursor = "pointer";

    const topbar = document.querySelector(".topbar");
    if (topbar) {
        topbar.appendChild(selector);
    } else {
        document.body.prepend(selector);
    }

    selector.addEventListener("change", function () {
        selectedLanguage = this.value;
    });
}

async function sendMessage() {
    const input = document.getElementById("userInput");
    const chat = document.getElementById("response");
    const question = input.value.trim();

    if (!question) return;

    addLanguageSelector();

    const language = document.getElementById("languageSelect").value;
    selectedLanguage = language;

    const welcome = document.getElementById("welcome");
    if (welcome) welcome.remove();

    addMessage(question, "user");
    input.value = "";

    const loadingText = language === "en"
        ? "Preparing your answer..."
        : "আপনার প্রশ্নের উত্তর তৈরি হচ্ছে...";

    const loading = addMessage(loadingText, "assistant");

    const instruction = language === "en"
        ? "Please answer in English only. "
        : "অনুগ্রহ করে শুধু বাংলায় উত্তর দিন। ";

    try {
        const result = await fetch(
            "https://bangla-ai-backend.engrkamrozzaman.workers.dev",
            {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({
                    question: instruction + question
                })
            }
        );

        const data = await result.json();

        if (!result.ok) {
            throw new Error(data.error || "AI connection problem.");
        }

        const answer = data.answer || "কোনো উত্তর পাওয়া যায়নি।";
        loading.querySelector(".bubble").innerText = answer;
        lastAnswer = answer;

        const tools = document.createElement("div");
        tools.className = "message-tools";

        const speakButton = document.createElement("button");
        speakButton.innerText = language === "en"
            ? "🔊 Listen"
            : "🔊 উত্তর শুনুন";

        speakButton.onclick = () => speakAnswer(answer);

        tools.appendChild(speakButton);
        loading.appendChild(tools);

    } catch (error) {
        loading.querySelector(".bubble").innerText =
            "দুঃখিত! AI-এর সঙ্গে সংযোগ করা যাচ্ছে না। " +
            error.message;
    }

    chat.scrollTop = chat.scrollHeight;
}

function addMessage(text, type) {
    const chat = document.getElementById("response");

    const message = document.createElement("div");
    message.className = "message " +
        (type === "user" ? "user-message" : "assistant-message");

    const bubble = document.createElement("div");
    bubble.className = "bubble";
    bubble.innerText = text;

    message.appendChild(bubble);
    chat.appendChild(message);

    chat.scrollTop = chat.scrollHeight;

    return message;
}

function speakAnswer(text) {
    if (!("speechSynthesis" in window)) {
        alert("আপনার ব্রাউজারে কণ্ঠে শোনার সুবিধা নেই।");
        return;
    }

    window.speechSynthesis.cancel();

    const speech = new SpeechSynthesisUtterance(text);
    speech.lang = selectedLanguage === "en" ? "en-US" : "bn-BD";
    speech.rate = 0.9;

    window.speechSynthesis.speak(speech);
}

function speakBangla(text) {
    speakAnswer(text);
}

function speakLastAnswer() {
    if (lastAnswer) {
        speakAnswer(lastAnswer);
    } else {
        alert("আগে AI-কে একটি প্রশ্ন করুন।");
    }
}

function stopSpeaking() {
    if ("speechSynthesis" in window) {
        window.speechSynthesis.cancel();
    }
}

function startVoiceInput() {
    const Recognition =
        window.SpeechRecognition || window.webkitSpeechRecognition;

    if (!Recognition) {
        document.getElementById("voiceStatus").innerText =
            "আপনার Chrome-এ ভয়েস ইনপুট সুবিধা পাওয়া যাচ্ছে না।";
        return;
    }

    const languageSelect = document.getElementById("languageSelect");
    selectedLanguage = languageSelect ? languageSelect.value : "bn";

    const recognition = new Recognition();
    recognition.lang = selectedLanguage === "en" ? "en-US" : "bn-BD";
    recognition.interimResults = false;

    document.getElementById("voiceStatus").innerText =
        selectedLanguage === "en"
            ? "Listening... Speak now."
            : "শুনছি... বাংলায় কথা বলুন।";

    recognition.onresult = function(event) {
        document.getElementById("userInput").value =
            event.results[0][0].transcript;

        document.getElementById("voiceStatus").innerText =
            selectedLanguage === "en"
                ? "Your speech has been written. Press Send."
                : "আপনার কথা লেখা হয়েছে। এবার পাঠান চাপ দিন।";
    };

    recognition.onerror = function() {
        document.getElementById("voiceStatus").innerText =
            "মাইক্রোফোনে সমস্যা হয়েছে। অনুমতি পরীক্ষা করুন।";
    };

    recognition.start();
}

function newChat() {
    document.getElementById("response").innerHTML = `
      <div class="welcome" id="welcome">
        <div class="welcome-logo">বাংলা AI</div>
        <h1>আজ আপনাকে কীভাবে সাহায্য করতে পারি?</h1>
        <p>আপনার প্রশ্ন বাংলায় লিখুন অথবা English-এ লিখুন।</p>
      </div>
    `;

    document.getElementById("userInput").value = "";
    lastAnswer = "";
    stopSpeaking();
}

function toggleTheme() {
    document.body.classList.toggle("light-mode");
}

function toggleSidebar() {
    document.getElementById("sidebar").classList.toggle("open");
}

function initializeBanglaAI() {
    addLanguageSelector();

    const input = document.getElementById("userInput");
    if (input) {
        input.addEventListener("keydown", function(event) {
            if (event.key === "Enter" && !event.shiftKey) {
                event.preventDefault();
                sendMessage();
            }
        });
    }
}

if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", initializeBanglaAI);
} else {
    initializeBanglaAI();
}
