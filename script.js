fetch('data/RSG Leaderboard - 1.16+ RSG.csv')
    .then(response => response.text())
    .then(data => {
        console.log(data);
    });

const ctx = document.getElementById('myChart');

  new Chart(ctx, {
    type: 'bar',
    data: {
      labels: [3, 4, 5],
      datasets: [{
        label: 'Top 20 best times',
        data: [12, 19, 3, 5, 2, 3],
        borderWidth: 1
      }]
    },
    options: {
      scales: {
        y: {
          beginAtZero: true
        }
      }
    }
  });