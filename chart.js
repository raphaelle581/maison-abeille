
const dataSeances = {
  labels: ["Épilation", "Pigmentaire", "Vasculaire", "Détatouage", "Lips", "Hair"],
  datasets: [{
    label: "Nombre de séances",
    backgroundColor: "#8D6E63",
    data: [12, 7, 5, 3, 4, 9]
  }]
};

const dataMontants = {
  labels: ["Épilation", "Pigmentaire", "Vasculaire", "Détatouage", "Lips", "Hair"],
  datasets: [{
    label: "Montants générés (€)",
    backgroundColor: "#4E342E",
    data: [520, 280, 210, 150, 180, 400]
  }]
};

const config = {
  type: 'bar',
  data: dataSeances,
  options: {
    responsive: true,
    plugins: {
      legend: { position: 'top' },
      title: { display: true, text: 'Statistiques' }
    }
  },
};

let chart;

window.addEventListener('load', () => {
  const ctx = document.getElementById('statsChart').getContext('2d');
  chart = new Chart(ctx, config);
});

function switchDataset(type) {
  if (type === 'seances') {
    chart.data = dataSeances;
  } else if (type === 'montants') {
    chart.data = dataMontants;
  }
  chart.update();
}
