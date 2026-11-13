fetch('data/RSG Leaderboard - 1.16+ RSG.csv')
.then(response => response.text())
.then(data => {
console.log(data);
});