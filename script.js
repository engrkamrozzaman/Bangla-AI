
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
                body: JSON.stringify({
                    question: question
                })
            }
        );

        const data = await result.json();

        if (!result.ok) {
            throw new Error(data.error || "AI সংযোগে সমস্যা হয়েছে।");
        }

        response.innerText = data.answer || "কোনো উত্তর পাওয়া যায়নি।";
        input.value = "";

    } catch (error) {
        response.innerText =
            "দুঃখিত! AI-এর সঙ্গে সংযোগ করা যাচ্ছে না। " +
            error.message;
    }
}
