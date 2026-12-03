
const csvFile = "RSG Leaderboard - 1.16+ RSG(1).csv";

// Parse CSV text into a 2D array
function parseCSV(text) {
    const rows = [];
    let row = [];
    let value = "";
    let insideQuotes = false;

    for (let i = 0; i < text.length; i++) {
        const char = text[i];

        if (char === '"') {
            if (insideQuotes && text[i + 1] === '"') {
                value += '"';
                i++;
            } else {
                insideQuotes = !insideQuotes;
            }
        } else if (char === ',' && !insideQuotes) {
            row.push(value);
            value = "";
        } else if ((char === '\n' || char === '\r') && !insideQuotes) {
            if (char === '\r' && text[i + 1] === '\n') {
                i++;
            }

            row.push(value);
            rows.push(row);

            row = [];
            value = "";
        } else {
            value += char;
        }
    }

    // Add the final row
    if (value !== "" || row.length > 0) {
        row.push(value);
        rows.push(row);
    }

    return rows;
}

// Convert IGT time into seconds
function timeToSeconds(time) {
    const [minutes, seconds] = time.split(":");

    return Number(minutes) * 60 + Number(seconds);
}

// Load CSV
async function loadLeaderboard() {
    try {
        const response = await fetch(csvFile);

        if (!response.ok) {
            throw new Error("Could not load CSV file.");
        }

        const csvText = await response.text();

        const rows = parseCSV(csvText);

        // First row = title
        // Second row = column headers
        const headers = rows[1];

        const placeIndex = headers.indexOf("Place");
        const nameIndex = headers.indexOf("Name");
        const timeIndex = headers.indexOf("Time (IGT)");
        const statusIndex = headers.indexOf("Status");

        // Extract leaderboard data
        const leaderboard = rows.slice(2)
            .filter(row =>
                row[statusIndex]?.trim().toLowerCase() === "accepted"
            )
            .map(row => ({
                place: row[placeIndex],
                name: row[nameIndex],
                time: row[timeIndex],
                seconds: timeToSeconds(row[timeIndex])
            }))
            .filter(player =>
                player.name && player.time &&
                Number.isFinite(player.seconds)
            );

        // Sort fastest to slowest
        leaderboard.sort((a, b) => a.seconds - b.seconds);

        // Select top 25
        const top25 = leaderboard.slice(0, 25);

        createChart(top25);

    } catch (error) {
        console.error("Leaderboard error:", error);
    }
}

// Create Chart.js graph
function createChart(data) {
    const ctx = document.getElementById("leaderboardChart");

    new Chart(ctx, {
        type: "bar",

        data: {
            labels: data.map(player => player.name),

            datasets: [{
                label: "IGT",
                data: data.map(player => player.seconds),
            }]
        },

        options: {
            indexAxis: "y",
            responsive: true,
            maintainAspectRatio: false,

            plugins: {
                title: {
                    display: true,
                    text: "Top 25 Fastest Runs"
                },

                tooltip: {
                    callbacks: {
                        label: function(context) {
                            const player = data[context.dataIndex];

                            return `Time: ${player.time}`;
                        }
                    }
                }
            },

            scales: {
                x: {
                    title: {
                        display: true,
                        text: "Time (Seconds)"
                    }
                }
            }
        }
    });
}

// Start loading
loadLeaderboard();
