
async function sendMessage() {
    const input = document.getElementById("userInput");
    const response = document.getElementById("response");
    const question = input.value.trim();

    if (!question) {
        response.innerText = "দয়া করে আপনার প্রশ্ন লিখুন।";
        return;
    }

    response.innerText = "আপনার প্রশ্নের উত্তর তৈরি হচ্ছে...";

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

        response.innerText = data.answer || "কোনো উত্তর পাওয়া যায়নি।";
        input.value = "";

        // AI-এর উত্তর কণ্ঠে শোনানোর চেষ্টা
        speakBangla(response.innerText);

    } catch (error) {
        response.innerText =
            "দুঃখিত! AI-এর সঙ্গে সংযোগ করা যাচ্ছে না। " +
            error.message;
    }
}


// বাংলা কণ্ঠে উত্তর শোনানো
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


// কণ্ঠ বন্ধ করার ব্যবস্থা
function stopSpeaking() {
    if ("speechSynthesis" in window) {
        window.speechSynthesis.cancel();
    }
}
