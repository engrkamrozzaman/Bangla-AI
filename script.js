
async function sendMessage() {
    const input = document.getElementById("userInput");
    const response = document.getElementById("response");

    const question = input.value.trim();

    if (question === "") {
        response.innerText = "দয়া করে আপনার প্রশ্ন লিখুন।";
        return;
    }

    response.innerText = "আপনার প্রশ্ন গ্রহণ করা হয়েছে!";

    response.innerText +=
        "\n\nAI উত্তর দেওয়ার সুবিধা চালু করতে API সংযোগ করতে হবে।";

    input.value = "";
}

