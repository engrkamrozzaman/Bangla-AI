async function sendMessage() {
    const input = document.getElementById("userInput");
    const response = document.getElementById("response");
    const question = input.value.trim();

    if (!question) {
        response.innerText = "দয়া করে আপনার প্রশ্ন লিখুন।";
        return;
    }

    response.innerText = "AI উত্তর তৈরি করছে...";

    try {
        const result = await fetch("YOUR_WORKER_URL", {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                question: question
            })
        });

        const data = await result.json();

        if (!result.ok) {
            throw new Error(data.error || "সমস্যা হয়েছে");
        }

        response.innerText = data.answer;
        input.value = "";

    } catch (error) {
        response.innerText = "দুঃখিত! AI-এর সঙ্গে সংযোগ করা যাচ্ছে না। " + error.message;
    }
}
