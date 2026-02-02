
let allUsers = JSON.parse(localStorage.getItem("allUsers")) || [];

allUsers.sort((a, b) => b.score - a.score);

let top10Users = allUsers.slice(0, 10);

const leaderboard = document.getElementById("user-scoreboard");

top10Users.forEach((user, index) => {
    const listItem = document.createElement("li");
    listItem.textContent = `${index + 1}. ${user.name}: ${user.score}`;
    leaderboard.appendChild(listItem);
});
