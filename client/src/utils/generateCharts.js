export const generateLineChartConfig = (label, data, borderColor = '#0F172A') => {
  return {
    labels: data.labels,
    datasets: [
      {
        label: label,
        data: data.values,
        borderColor: borderColor,
        backgroundColor: `${borderColor}10`,
        borderWidth: 2,
        fill: true,
        tension: 0.4,
        pointRadius: 4,
        pointBackgroundColor: borderColor,
      },
    ],
  };
};

export const generateBarChartConfig = (label, data, backgroundColor = '#5EEAD4') => {
  return {
    labels: data.labels,
    datasets: [
      {
        label: label,
        data: data.values,
        backgroundColor: backgroundColor,
        borderColor: '#0F172A',
        borderWidth: 1,
      },
    ],
  };
};

export const generatePieChartConfig = (data) => {
  return {
    labels: data.labels,
    datasets: [
      {
        data: data.values,
        backgroundColor: ['#0F172A', '#5EEAD4', '#FACC15', '#10B981', '#F59E0B'],
        borderColor: '#FFFFFF',
        borderWidth: 2,
      },
    ],
  };
};

export const chartOptions = {
  responsive: true,
  maintainAspectRatio: true,
  plugins: {
    legend: {
      position: 'top',
      labels: {
        color: '#334155',
        font: {
          size: 12,
          weight: '500',
        },
      },
    },
  },
  scales: {
    y: {
      beginAtZero: true,
      ticks: {
        color: '#334155',
      },
      grid: {
        color: '#E2E8F0',
      },
    },
    x: {
      ticks: {
        color: '#334155',
      },
      grid: {
        display: false,
      },
    },
  },
};
