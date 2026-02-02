const current = JSON.parse(localStorage.getItem("currentUser")) || { name: "لاعب مجهول", score: 0 };

document.addEventListener("DOMContentLoaded", () => {
    chequeData();
});

function chequeData() {
    const userName = document.getElementById("userName");
    const date = document.getElementById("date");
    const amountNumber = document.getElementById("amountNumber");
    const amountText = document.getElementById("amountText");
    
    const newDate = new Date();
    date.innerText = newDate.toLocaleDateString();
    userName.innerText = current.name || "لاعب مجهول";
    amountNumber.innerText = current.score || 0;
    amountText.innerText = current.score ? current.score.toLocaleString() : "صفر";
}
