// 1. The exact data endpoint from your Postman screen
const API_URL = "https://fedskillstest.coalitiontechnologies.workers.dev"; 

// 2. Dynamic encryption using the exact username and password from Image 4
const AUTH_HEADER = "Basic " + btoa("coalition:skills-test");
 async function initDashboard() {
    try {
        const response = await fetch(API_URL, {
            method: 'GET',
            headers: {
                'Authorization': AUTH_HEADER,
                'Content-Type': 'application/json'
            }
        });

        if (!response.ok) throw new Error("Network issue connecting to Patient API");
        const patients = await response.json();

        // 1. Isolate target data exclusively to Jessica Taylor
        const jessica = patients.find(p => p.name === "Jessica Taylor");

        if (jessica) {
            populateProfile(jessica);
            populateMetrics(jessica.diagnosis_history[0]); // Grabs most recent diagnostic iteration
            renderBloodPressureChart(jessica.diagnosis_history);
            populateLabResults(jessica.lab_results);
        }
    } catch (err) {
        console.error("Dashboard engine failure:", err);
    }
}

// Populate structural text nodes 
function populateProfile(data) {
    document.getElementById('profile-pic').src = data.profile_picture;
    document.getElementById('profile-name').innerText = data.name;
    document.getElementById('dob').innerText = data.date_of_birth;
    document.getElementById('gender').innerText = data.gender;
    document.getElementById('phone').innerText = data.phone_number;
    document.getElementById('emergency').innerText = data.emergency_contact;
    document.getElementById('insurance').innerText = data.insurance_type;
}

// Populate Diagnostic Card Info
function populateMetrics(latest) {
    // Respiratory Rate Card
    document.getElementById('resp-rate').innerText = latest.respiratory_rate.value + " bpm";
    document.getElementById('resp-status').innerText = latest.respiratory_rate.levels; 

    // Temperature Card
    document.getElementById('temp').innerText = latest.temperature.value + " °F";
    document.getElementById('temp-status').innerText = latest.temperature.levels;  

    // Heart Rate Card
    document.getElementById('heart').innerText = latest.heart_rate.value + " bpm";
    document.getElementById('heart-status').innerText = latest.heart_rate.levels;  
}


// Generate the Line Chart via Chart.js
function renderBloodPressureChart(history) {
    // Show trailing 6 entries chronologically ordered left-to-right
    const timeline = history.slice(0, 6).reverse();

    const labels = timeline.map(h => `${h.month.substring(0,3)}, ${h.year}`);
    const systolicData = timeline.map(h => h.blood_pressure.systolic.value);
    const diastolicData = timeline.map(h => h.blood_pressure.diastolic.value);

    const ctx = document.getElementById('bpChart').getContext('2d');
    new Chart(ctx, {
        type: 'line',
        data: {
            labels: labels,
            datasets: [
                {
                    label: 'Systolic Blood Pressure',
                    data: systolicData,
                    borderColor: '#C5A8FF',
                    backgroundColor: '#C5A8FF',
                    tension: 0.4,
                    fill: false
                },
                {
                    label: 'Diastolic Blood Pressure',
                    data: diastolicData,
                    borderColor: '#8C6FE6',
                    backgroundColor: '#8C6FE6',
                    tension: 0.4,
                    fill: false
                }
            ]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: { position: 'top' }
            },
            scales: {
                y: { min: 60, max: 180 }
            }
        }
    });
}

// Append laboratory rows
function populateLabResults(labs) {
    const listContainer = document.getElementById('lab-list');
    listContainer.innerHTML = ""; // Wipe default fallback

    labs.forEach(lab => {
        const li = document.createElement('li');
        li.innerHTML = `<span>${lab}</span> <a href="#" style="text-decoration:none; color:var(--text-main);">📥</a>`;
        listContainer.appendChild(li);
    });
}

// Execute app logic once page lifecycle anchors ready
window.addEventListener('DOMContentLoaded', initDashboard);

