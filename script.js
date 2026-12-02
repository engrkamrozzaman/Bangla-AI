
let lastAnswer = "";

async function sendMessage() {
    const input = document.getElementById("userInput");
    const chat = document.getElementById("response");
    const question = input.value.trim();

    if (!question) return;

    const welcome = document.getElementById("welcome");
    if (welcome) welcome.remove();

    addMessage(question, "user");
    input.value = "";

    const loading = addMessage("আপনার প্রশ্নের উত্তর তৈরি হচ্ছে...", "assistant");

    try {
        const result = await fetch(
            "https://bangla-ai-backend.engrkamrozzaman.workers.dev",
            {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({ question })
            }
        );

        const data = await result.json();

        if (!result.ok) {
            throw new Error(data.error || "AI সংযোগে সমস্যা হয়েছে।");
        }

        const answer = data.answer || "কোনো উত্তর পাওয়া যায়নি।";
        loading.querySelector(".bubble").innerText = answer;
        lastAnswer = answer;

        const tools = document.createElement("div");
        tools.className = "message-tools";

        const speakButton = document.createElement("button");
        speakButton.innerText = "🔊 উত্তর শুনুন";
        speakButton.onclick = () => speakBangla(answer);

        tools.appendChild(speakButton);
        loading.appendChild(tools);

    } catch (error) {
        loading.querySelector(".bubble").innerText =
            "দুঃখিত! AI-এর সঙ্গে সংযোগ করা যাচ্ছে না। " + error.message;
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

function speakBangla(text) {
    if (!("speechSynthesis" in window)) {
        alert("আপনার ব্রাউজারে কণ্ঠে শোনার সুবিধা নেই।");
        return;
    }

    window.speechSynthesis.cancel();

    const speech = new SpeechSynthesisUtterance(text);
    speech.lang = "bn-BD";
    speech.rate = 0.9;
    speech.pitch = 0.85;

    const voices = window.speechSynthesis.getVoices();
    const banglaVoices = voices.filter(voice =>
        voice.lang.toLowerCase().startsWith("bn")
    );

    if (banglaVoices.length > 0) {
        const maleVoice = banglaVoices.find(voice =>
            /male|purush|পুরুষ/i.test(voice.name)
        );
        speech.voice = maleVoice || banglaVoices[0];
    }

    window.speechSynthesis.speak(speech);
}

function speakLastAnswer() {
    if (lastAnswer) {
        speakBangla(lastAnswer);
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

    const recognition = new Recognition();
    recognition.lang = "bn-BD";
    recognition.interimResults = false;

    document.getElementById("voiceStatus").innerText =
        "শুনছি... বাংলায় কথা বলুন।";

    recognition.onresult = function(event) {
        document.getElementById("userInput").value =
            event.results[0][0].transcript;

        document.getElementById("voiceStatus").innerText =
            "আপনার কথা লেখা হয়েছে। এবার পাঠান চাপ দিন।";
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
        <p>আপনার প্রশ্ন বাংলায় লিখুন অথবা মাইক্রোফোনে বলুন।</p>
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

document.getElementById("userInput").addEventListener("keydown", function(event) {
    if (event.key === "Enter" && !event.shiftKey) {
        event.preventDefault();
        sendMessage();
    }
});
