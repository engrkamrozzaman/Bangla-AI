let lastAnswer = "";
let selectedLanguage = "bn";
let currentChatId = null;
let thinkMode = localStorage.getItem("banglaAI_thinkMode") === "true";

const STORAGE_KEY = "banglaAI_chatHistory";

function getChats() {
    try {
        return JSON.parse(localStorage.getItem(STORAGE_KEY)) || [];
    } catch {
        return [];
    }
}

function saveChats(chats) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(chats));
}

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

    const topbar = document.querySelector(".topbar");
    if (topbar) topbar.appendChild(selector);

    selector.addEventListener("change", function () {
        selectedLanguage = this.value;
    });
}

function createChat() {
    const chat = {
        id: Date.now().toString(),
        title: selectedLanguage === "en" ? "New Chat" : "নতুন চ্যাট",
        language: selectedLanguage,
        messages: [],
        updatedAt: Date.now()
    };

    const chats = getChats();
    chats.unshift(chat);
    saveChats(chats);

    currentChatId = chat.id;
    renderHistory();

    return chat;
}

function saveMessage(text, type) {
    if (!currentChatId) createChat();

    const chats = getChats();
    const chat = chats.find(item => item.id === currentChatId);

    if (!chat) return;

    chat.messages.push({
        text,
        type,
        time: Date.now()
    });

    if (
        type === "user" &&
        chat.messages.filter(m => m.type === "user").length === 1
    ) {
        chat.title = text.slice(0, 35);
    }

    chat.updatedAt = Date.now();
    saveChats(chats);
    renderHistory();
}

function renameChat(id) {
    const chats = getChats();
    const chat = chats.find(item => item.id === id);

    if (!chat) return;

    const newTitle = prompt("চ্যাটের নতুন নাম লিখুন:", chat.title);

    if (newTitle === null) return;

    const trimmedTitle = newTitle.trim();

    if (!trimmedTitle) {
        alert("চ্যাটের নাম খালি রাখা যাবে না।");
        return;
    }

    chat.title = trimmedTitle.slice(0, 60);
    chat.updatedAt = Date.now();

    saveChats(chats);
    renderHistory();
}

function renderHistory() {
    const sidebar = document.getElementById("sidebar");
    if (!sidebar) return;

    let history = document.getElementById("chatHistory");

    if (!history) {
        history = document.createElement("div");
        history.id = "chatHistory";
    }

    const bottom = sidebar.querySelector(".sidebar-bottom");

    if (bottom) {
        sidebar.insertBefore(history, bottom);
    } else if (history.parentElement !== sidebar) {
        sidebar.appendChild(history);
    }

    history.innerHTML = "";

    const heading = document.createElement("h3");
    heading.textContent = "সাম্প্রতিক চ্যাট";
    history.appendChild(heading);

    const chats = getChats();

    if (chats.length === 0) {
        const empty = document.createElement("p");
        empty.textContent = "এখনো কোনো চ্যাট নেই";
        empty.style.fontSize = "13px";
        empty.style.opacity = "0.6";
        history.appendChild(empty);
        return;
    }

    chats.forEach(chat => {
        const item = document.createElement("div");
        item.className = "history-item";

        if (chat.id === currentChatId) {
            item.classList.add("active");
            item.style.background =
                document.body.classList.contains("light-mode")
                    ? "#dbeafe"
                    : "#343f55";
        }

        const openButton = document.createElement("button");
        openButton.type = "button";
        openButton.textContent = chat.title;
        openButton.title = chat.title;
        openButton.onclick = () => openChat(chat.id);

        const renameButton = document.createElement("button");
        renameButton.type = "button";
        renameButton.textContent = "✏️";
        renameButton.title = "Rename Chat";
        renameButton.onclick = () => renameChat(chat.id);

        const deleteButton = document.createElement("button");
        deleteButton.type = "button";
        deleteButton.textContent = "🗑";
        deleteButton.title = "Delete Chat";
        deleteButton.onclick = () => deleteChat(chat.id);

        item.append(openButton, renameButton, deleteButton);
        history.appendChild(item);
    });
}

/* Copy Answer */
async function copyAnswer(text, button) {
    try {
        await navigator.clipboard.writeText(text);
        button.textContent = "✓ Copied!";

        setTimeout(() => {
            button.textContent = "📋 Copy";
        }, 1800);

    } catch (error) {
        const textarea = document.createElement("textarea");
        textarea.value = text;
        document.body.appendChild(textarea);
        textarea.select();

        try {
            if (!document.execCommand("copy")) {
                throw new Error("Copy failed");
            }

            button.textContent = "✓ Copied!";
            setTimeout(() => {
                button.textContent = "📋 Copy";
            }, 1800);
        } catch {
            alert("কপি করা যাচ্ছে না। উত্তরটি নির্বাচন করে Copy করুন।");
        }

        textarea.remove();
    }
}

/* Like and Dislike */
function giveFeedback(messageIndex, feedback, button) {
    const chats = getChats();
    const chat = chats.find(item => item.id === currentChatId);
    if (!chat || !chat.messages[messageIndex]) return;

    const message = chat.messages[messageIndex];

    if (message.feedback === feedback) {
        delete message.feedback;
    } else {
        message.feedback = feedback;
    }

    saveChats(chats);

    const feedbackButtons = button.parentElement.querySelectorAll(".feedback-button");

    feedbackButtons.forEach(btn => {
        btn.style.fontWeight = "normal";
        btn.style.opacity = "0.65";
        btn.style.color = "";
    });

    if (message.feedback) {
        button.style.fontWeight = "bold";
        button.style.opacity = "1";
        button.style.color = "#2563eb";
    }
}

function styleToolButton(button) {
    button.style.border = "0";
    button.style.background = "transparent";
    button.style.padding = "7px 9px";
    button.style.margin = "3px 2px";
    button.style.borderRadius = "8px";
    button.style.cursor = "pointer";
    button.style.fontSize = "14px";
    button.style.opacity = "0.8";
}

async function shareAnswer(text, button) {
    try {
        if (navigator.share) {
            await navigator.share({
                title: "Bangla-AI",
                text: text
            });
        } else {
            await navigator.clipboard.writeText(text);
            button.textContent = "✓ কপি হয়েছে";
            setTimeout(() => button.textContent = "↗ Share", 1800);
        }
    } catch (error) {
        if (error.name !== "AbortError") {
            try {
                await copyAnswer(text, button);
            } catch {
                alert("শেয়ার করা যাচ্ছে না। উত্তরটি কপি করে শেয়ার করুন।");
            }
        }
    }
}

function addAnswerTools(element, text, messageIndex) {
    const tools = document.createElement("div");
    tools.className = "message-tools";
    tools.style.display = "flex";
    tools.style.flexWrap = "wrap";
    tools.style.alignItems = "center";
    tools.style.gap = "2px";
    tools.style.marginTop = "8px";

    const copyButton = document.createElement("button");
    copyButton.type = "button";
    copyButton.textContent = "📋 Copy";
    copyButton.title = "উত্তর কপি করুন";
    copyButton.onclick = () => copyAnswer(text, copyButton);

    const likeButton = document.createElement("button");
    likeButton.type = "button";
    likeButton.className = "feedback-button";
    likeButton.textContent = "👍";
    likeButton.title = "ভালো উত্তর";
    likeButton.onclick = () => giveFeedback(messageIndex, "like", likeButton);

    const dislikeButton = document.createElement("button");
    dislikeButton.type = "button";
    dislikeButton.className = "feedback-button";
    dislikeButton.textContent = "👎";
    dislikeButton.title = "ভালো উত্তর নয়";
    dislikeButton.onclick = () => giveFeedback(messageIndex, "dislike", dislikeButton);

    const speakButton = document.createElement("button");
    speakButton.type = "button";
    speakButton.textContent = "🔊 " + (selectedLanguage === "en" ? "Listen" : "শুনুন");
    speakButton.title = "উত্তর শুনুন";
    speakButton.onclick = () => speakAnswer(text);

    const shareButton = document.createElement("button");
    shareButton.type = "button";
    shareButton.textContent = "↗ Share";
    shareButton.title = "উত্তর শেয়ার করুন";
    shareButton.onclick = () => shareAnswer(text, shareButton);

    const moreButton = document.createElement("button");
    moreButton.type = "button";
    moreButton.textContent = "⋯";
    moreButton.title = "আরও অপশন";
    moreButton.setAttribute("aria-label", "আরও অপশন");

    const moreMenu = document.createElement("div");
    moreMenu.style.display = "none";
    moreMenu.style.position = "absolute";
    moreMenu.style.zIndex = "10";
    moreMenu.style.padding = "6px";
    moreMenu.style.borderRadius = "10px";
    moreMenu.style.background = document.body.classList.contains("light-mode") ? "#ffffff" : "#252525";
    moreMenu.style.border = "1px solid #8886";
    moreMenu.style.boxShadow = "0 4px 14px #0002";

    const stopButton = document.createElement("button");
    stopButton.type = "button";
    stopButton.textContent = "⏹ " + (selectedLanguage === "en" ? "Stop voice" : "শোনা বন্ধ");
    stopButton.onclick = () => {
        stopSpeaking();
        moreMenu.style.display = "none";
    };

    [copyButton, likeButton, dislikeButton, speakButton, shareButton, moreButton, stopButton].forEach(styleToolButton);
    styleToolButton(stopButton);
    moreMenu.appendChild(stopButton);

    const moreWrap = document.createElement("div");
    moreWrap.style.position = "relative";
    moreWrap.append(moreButton, moreMenu);

    moreButton.onclick = () => {
        moreMenu.style.display = moreMenu.style.display === "none" ? "block" : "none";
    };

    document.addEventListener("click", function closeMoreMenu(event) {
        if (!moreWrap.contains(event.target)) {
            moreMenu.style.display = "none";
        }
    });

    const chats = getChats();
    const chat = chats.find(item => item.id === currentChatId);
    const message = chat && chat.messages[messageIndex];

    if (message && message.feedback === "like") {
        likeButton.style.fontWeight = "bold";
        likeButton.style.opacity = "1";
        likeButton.style.color = "#2563eb";
    } else if (message && message.feedback === "dislike") {
        dislikeButton.style.fontWeight = "bold";
        dislikeButton.style.opacity = "1";
        dislikeButton.style.color = "#2563eb";
    }

    tools.append(copyButton, likeButton, dislikeButton, speakButton, shareButton, moreWrap);
    element.appendChild(tools);
}

function openChat(id) {
    const chat = getChats().find(item => item.id === id);
    if (!chat) return;

    currentChatId = id;
    selectedLanguage = chat.language || "bn";
    lastAnswer = "";

    const selector = document.getElementById("languageSelect");
    if (selector) selector.value = selectedLanguage;

    const response = document.getElementById("response");
    response.innerHTML = "";

    if (chat.messages.length === 0) {
        response.innerHTML = `
            <div class="welcome" id="welcome">
                <div class="welcome-logo">বাংলা AI</div>
                <h1>আজ আপনাকে কীভাবে সাহায্য করতে পারি?</h1>
                <p>আপনার প্রশ্ন বাংলায় অথবা English-এ লিখুন।</p>
            </div>
        `;
    }

    chat.messages.forEach((message, index) => {
        const element = addMessage(message.text, message.type);

        if (message.type === "assistant") {
            addAnswerTools(element, message.text, index);
            lastAnswer = message.text;
        }
    });

    response.scrollTop = response.scrollHeight;
    renderHistory();

    const sidebar = document.getElementById("sidebar");
    if (sidebar) sidebar.classList.remove("open");
}

function deleteChat(id) {
    if (!confirm("এই কথোপকথনটি মুছে ফেলতে চান?")) return;

    saveChats(getChats().filter(chat => chat.id !== id));

    if (currentChatId === id) {
        currentChatId = null;
        lastAnswer = "";

        document.getElementById("response").innerHTML = `
            <div class="welcome" id="welcome">
                <div class="welcome-logo">বাংলা AI</div>
                <h1>আজ আপনাকে কীভাবে সাহায্য করতে পারি?</h1>
                <p>আপনার প্রশ্ন বাংলায় অথবা English-এ লিখুন।</p>
            </div>
        `;
    }

    renderHistory();
}

async function sendMessage() {
    const input = document.getElementById("userInput");
    const chatBox = document.getElementById("response");
    const question = input.value.trim();

    if (!question) return;

    addLanguageSelector();

    const language = document.getElementById("languageSelect").value;
    selectedLanguage = language;

    if (!currentChatId) createChat();

    const welcome = document.getElementById("welcome");
    if (welcome) welcome.remove();

    addMessage(question, "user");
    saveMessage(question, "user");

    input.value = "";

    const loadingText = language === "en"
        ? "Preparing your answer..."
        : "আপনার প্রশ্নের উত্তর তৈরি হচ্ছে...";

    const loading = addMessage(loadingText, "assistant");

    const instruction = language === "en"
        ? (thinkMode
            ? "Please carefully analyze the question and provide a well-reasoned, accurate answer in English. Do not reveal private chain-of-thought; provide a concise explanation of the conclusion. "
            : "Please answer in English only. ")
        : (thinkMode
            ? "প্রশ্নটি সতর্কভাবে বিশ্লেষণ করে নির্ভুল ও সুসংগঠিত উত্তর দিন। গোপন চিন্তার ধাপ প্রকাশ না করে প্রয়োজনীয় সংক্ষিপ্ত ব্যাখ্যা দিন। "
            : "অনুগ্রহ করে শুধু বাংলায় উত্তর দিন। ");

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

        saveMessage(answer, "assistant");

        const chat = getChats().find(item => item.id === currentChatId);
        const messageIndex = chat ? chat.messages.length - 1 : -1;

        addAnswerTools(loading, answer, messageIndex);

    } catch (error) {
        const errorText =
            "দুঃখিত! AI-এর সঙ্গে সংযোগ করা যাচ্ছে না। " + error.message;

        loading.querySelector(".bubble").innerText = errorText;
        saveMessage(errorText, "assistant");
    }

    chatBox.scrollTop = chatBox.scrollHeight;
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
    if (lastAnswer) speakAnswer(lastAnswer);
    else alert("আগে AI-কে একটি প্রশ্ন করুন।");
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

    const selector = document.getElementById("languageSelect");
    selectedLanguage = selector ? selector.value : "bn";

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
    currentChatId = null;
    lastAnswer = "";
    stopSpeaking();

    document.getElementById("response").innerHTML = `
        <div class="welcome" id="welcome">
            <div class="welcome-logo">বাংলা AI</div>
            <h1>আজ আপনাকে কীভাবে সাহায্য করতে পারি?</h1>
            <p>আপনার প্রশ্ন বাংলায় অথবা English-এ লিখুন।</p>
        </div>
    `;

    document.getElementById("userInput").value = "";
    renderHistory();

    const sidebar = document.getElementById("sidebar");
    if (sidebar) sidebar.classList.remove("open");
}

function updateThemeButton() {
    const button = document.querySelector(".sidebar-bottom button");
    if (!button) return;

    button.innerText = document.body.classList.contains("light-mode")
        ? "Dark Mode"
        : "Light Mode";
}

function toggleTheme() {
    document.body.classList.toggle("light-mode");

    localStorage.setItem(
        "banglaAI_theme",
        document.body.classList.contains("light-mode") ? "light" : "dark"
    );

    updateThemeButton();
    renderHistory();
}

function toggleSidebar() {
    document.getElementById("sidebar").classList.toggle("open");
}

function updateThinkButton() {
    const button = document.getElementById("thinkModeButton");
    if (!button) return;

    button.textContent = thinkMode ? "🧠 Think: ON" : "🧠 Think";
    button.setAttribute("aria-pressed", thinkMode ? "true" : "false");
    button.style.background = thinkMode ? "#dbeafe" : "transparent";
    button.style.color = thinkMode ? "#1d4ed8" : "inherit";
    button.style.border = "1px solid #8886";
}

function addThinkModeButton() {
    if (document.getElementById("thinkModeButton")) {
        updateThinkButton();
        return;
    }

    const input = document.getElementById("userInput");
    if (!input || !input.parentElement) return;

    const button = document.createElement("button");
    button.id = "thinkModeButton";
    button.type = "button";
    button.style.padding = "8px 12px";
    button.style.margin = "5px";
    button.style.borderRadius = "10px";
    button.style.cursor = "pointer";
    button.style.fontSize = "13px";
    button.onclick = () => {
        thinkMode = !thinkMode;
        localStorage.setItem("banglaAI_thinkMode", String(thinkMode));
        updateThinkButton();
    };

    input.parentElement.appendChild(button);
    updateThinkButton();
}

function initializeBanglaAI() {
    const savedTheme = localStorage.getItem("banglaAI_theme") || "light";

    if (savedTheme === "light") {
        document.body.classList.add("light-mode");
    } else {
        document.body.classList.remove("light-mode");
    }

    addLanguageSelector();
    addThinkModeButton();
    renderHistory();
    updateThemeButton();

    const chats = getChats();

    if (chats.length > 0) {
        openChat(chats[0].id);
    }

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
