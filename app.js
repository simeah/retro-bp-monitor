// Blood Pressure Monitor - Application Logic

// Constants
const STORAGE_KEY = 'bp_readings';
const TIME_COLORS = {
    morning: '#f4d03f',
    afternoon: '#e07b39',
    evening: '#4a7c59',
    night: '#2d5a5a'
};

// Chart instances
let bpChart = null;
let pulseChart = null;

// Initialize app
document.addEventListener('DOMContentLoaded', () => {
    initializeForm();
    loadReadings();
    initializeCharts();
});

// Initialize form with today's date
function initializeForm() {
    const dateInput = document.getElementById('date');
    dateInput.value = new Date().toISOString().split('T')[0];

    // Set default time of day based on current hour
    const hour = new Date().getHours();
    const timeSelect = document.getElementById('timeOfDay');
    if (hour >= 6 && hour < 12) {
        timeSelect.value = 'morning';
    } else if (hour >= 12 && hour < 18) {
        timeSelect.value = 'afternoon';
    } else if (hour >= 18 && hour < 21) {
        timeSelect.value = 'evening';
    } else {
        timeSelect.value = 'night';
    }

    // Form submit handler
    document.getElementById('bp-form').addEventListener('submit', handleFormSubmit);
}

// Handle form submission
function handleFormSubmit(e) {
    e.preventDefault();

    const reading = {
        id: Date.now(),
        date: document.getElementById('date').value,
        timeOfDay: document.getElementById('timeOfDay').value,
        systolic: parseInt(document.getElementById('systolic').value),
        diastolic: parseInt(document.getElementById('diastolic').value),
        pulse: parseInt(document.getElementById('pulse').value)
    };

    saveReading(reading);
    clearForm();
    loadReadings();
    updateCharts();
}

// Clear form after submission
function clearForm() {
    document.getElementById('systolic').value = '';
    document.getElementById('diastolic').value = '';
    document.getElementById('pulse').value = '';
}

// LocalStorage operations
function getReadings() {
    const data = localStorage.getItem(STORAGE_KEY);
    return data ? JSON.parse(data) : [];
}

function saveReading(reading) {
    const readings = getReadings();
    readings.push(reading);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(readings));
}

function deleteReading(id) {
    const readings = getReadings().filter(r => r.id !== id);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(readings));
    loadReadings();
    updateCharts();
}

// Load and display readings in table
function loadReadings() {
    const readings = getReadings();
    const tbody = document.getElementById('history-body');
    const noDataMsg = document.getElementById('no-data');

    // Sort by date and time (newest first)
    readings.sort((a, b) => {
        const dateCompare = b.date.localeCompare(a.date);
        if (dateCompare !== 0) return dateCompare;
        const timeOrder = { morning: 0, afternoon: 1, evening: 2, night: 3 };
        return timeOrder[b.timeOfDay] - timeOrder[a.timeOfDay];
    });

    if (readings.length === 0) {
        tbody.innerHTML = '';
        noDataMsg.classList.add('visible');
        document.getElementById('history-table').style.display = 'none';
        return;
    }

    noDataMsg.classList.remove('visible');
    document.getElementById('history-table').style.display = 'table';

    tbody.innerHTML = readings.map((reading, index) => `
        <tr class="${index === 0 && reading.id === readings[0].id ? 'new-entry' : ''}">
            <td data-label="Date">${formatDate(reading.date)}</td>
            <td data-label="Time"><span class="time-badge ${reading.timeOfDay}">${capitalizeFirst(reading.timeOfDay)}</span></td>
            <td data-label="Systolic" class="${getBPClass(reading.systolic, reading.diastolic)}">${reading.systolic}</td>
            <td data-label="Diastolic" class="${getBPClass(reading.systolic, reading.diastolic)}">${reading.diastolic}</td>
            <td data-label="Pulse">${reading.pulse}</td>
            <td data-label=""><button class="btn-delete" onclick="deleteReading(${reading.id})">Delete</button></td>
        </tr>
    `).join('');
}

// Format date for display
function formatDate(dateStr) {
    const date = new Date(dateStr + 'T00:00:00');
    return date.toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
        year: 'numeric'
    });
}

// Capitalize first letter
function capitalizeFirst(str) {
    return str.charAt(0).toUpperCase() + str.slice(1);
}

// Get BP status class based on readings
function getBPClass(systolic, diastolic) {
    if (systolic < 120 && diastolic < 80) return 'bp-normal';
    if (systolic < 130 && diastolic < 80) return 'bp-elevated';
    if (systolic < 140 || diastolic < 90) return 'bp-high';
    return 'bp-critical';
}

// Initialize Charts
function initializeCharts() {
    const chartOptions = {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
            legend: {
                labels: {
                    color: '#e8e8e8',
                    font: {
                        family: "'VT323', monospace",
                        size: 14
                    }
                }
            }
        },
        scales: {
            x: {
                ticks: {
                    color: '#a0a0a0',
                    font: {
                        family: "'VT323', monospace",
                        size: 12
                    }
                },
                grid: {
                    color: 'rgba(74, 124, 89, 0.2)'
                }
            },
            y: {
                ticks: {
                    color: '#a0a0a0',
                    font: {
                        family: "'VT323', monospace",
                        size: 12
                    }
                },
                grid: {
                    color: 'rgba(74, 124, 89, 0.2)'
                }
            }
        }
    };

    // Blood Pressure Chart
    const bpCtx = document.getElementById('bpChart').getContext('2d');
    bpChart = new Chart(bpCtx, {
        type: 'line',
        data: {
            labels: [],
            datasets: [
                {
                    label: 'Systolic',
                    data: [],
                    borderColor: '#e07b39',
                    backgroundColor: 'rgba(224, 123, 57, 0.2)',
                    borderWidth: 3,
                    tension: 0.3,
                    pointBackgroundColor: '#e07b39',
                    pointBorderColor: '#f4d03f',
                    pointBorderWidth: 2,
                    pointRadius: 5,
                    pointHoverRadius: 8
                },
                {
                    label: 'Diastolic',
                    data: [],
                    borderColor: '#4a7c59',
                    backgroundColor: 'rgba(74, 124, 89, 0.2)',
                    borderWidth: 3,
                    tension: 0.3,
                    pointBackgroundColor: '#4a7c59',
                    pointBorderColor: '#90EE90',
                    pointBorderWidth: 2,
                    pointRadius: 5,
                    pointHoverRadius: 8
                }
            ]
        },
        options: {
            ...chartOptions,
            plugins: {
                ...chartOptions.plugins,
                title: {
                    display: false
                }
            },
            scales: {
                ...chartOptions.scales,
                y: {
                    ...chartOptions.scales.y,
                    min: 40,
                    max: 200,
                    title: {
                        display: true,
                        text: 'mmHg',
                        color: '#f4d03f',
                        font: {
                            family: "'VT323', monospace",
                            size: 14
                        }
                    }
                }
            }
        }
    });

    // Pulse Chart
    const pulseCtx = document.getElementById('pulseChart').getContext('2d');
    pulseChart = new Chart(pulseCtx, {
        type: 'line',
        data: {
            labels: [],
            datasets: [
                {
                    label: 'Pulse',
                    data: [],
                    borderColor: '#f4d03f',
                    backgroundColor: 'rgba(244, 208, 63, 0.2)',
                    borderWidth: 3,
                    tension: 0.3,
                    pointBackgroundColor: function(context) {
                        const readings = getReadings().sort((a, b) => {
                            const dateCompare = a.date.localeCompare(b.date);
                            if (dateCompare !== 0) return dateCompare;
                            const timeOrder = { morning: 0, afternoon: 1, evening: 2, night: 3 };
                            return timeOrder[a.timeOfDay] - timeOrder[b.timeOfDay];
                        });
                        const index = context.dataIndex;
                        if (readings[index]) {
                            return TIME_COLORS[readings[index].timeOfDay];
                        }
                        return '#f4d03f';
                    },
                    pointBorderColor: '#FFD700',
                    pointBorderWidth: 2,
                    pointRadius: 6,
                    pointHoverRadius: 9
                }
            ]
        },
        options: {
            ...chartOptions,
            plugins: {
                ...chartOptions.plugins,
                title: {
                    display: false
                }
            },
            scales: {
                ...chartOptions.scales,
                y: {
                    ...chartOptions.scales.y,
                    min: 40,
                    max: 150,
                    title: {
                        display: true,
                        text: 'BPM',
                        color: '#f4d03f',
                        font: {
                            family: "'VT323', monospace",
                            size: 14
                        }
                    }
                }
            }
        }
    });

    updateCharts();
}

// Update charts with current data
function updateCharts() {
    const readings = getReadings();

    // Sort by date and time (oldest first for charts)
    readings.sort((a, b) => {
        const dateCompare = a.date.localeCompare(b.date);
        if (dateCompare !== 0) return dateCompare;
        const timeOrder = { morning: 0, afternoon: 1, evening: 2, night: 3 };
        return timeOrder[a.timeOfDay] - timeOrder[b.timeOfDay];
    });

    // Create labels with date and time
    const labels = readings.map(r => {
        const date = new Date(r.date + 'T00:00:00');
        const shortDate = date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
        const timeAbbrev = r.timeOfDay.charAt(0).toUpperCase();
        return `${shortDate} (${timeAbbrev})`;
    });

    // Update BP Chart
    bpChart.data.labels = labels;
    bpChart.data.datasets[0].data = readings.map(r => r.systolic);
    bpChart.data.datasets[1].data = readings.map(r => r.diastolic);

    // Add point colors based on time of day
    bpChart.data.datasets[0].pointBackgroundColor = readings.map(r => TIME_COLORS[r.timeOfDay]);
    bpChart.data.datasets[1].pointBackgroundColor = readings.map(r => TIME_COLORS[r.timeOfDay]);

    bpChart.update();

    // Update Pulse Chart
    pulseChart.data.labels = labels;
    pulseChart.data.datasets[0].data = readings.map(r => r.pulse);
    pulseChart.data.datasets[0].pointBackgroundColor = readings.map(r => TIME_COLORS[r.timeOfDay]);
    pulseChart.update();
}

// Make deleteReading available globally
window.deleteReading = deleteReading;
