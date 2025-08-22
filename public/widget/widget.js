document.addEventListener('DOMContentLoaded', () => {
    const params = new URLSearchParams(window.location.search);
    const eventId = params.get('event');
    const stageId = params.get('stage');

    const container = document.getElementById('leaderboard-table-container');
    const titleEl = document.getElementById('widget-title');
    const sponsorEl = document.getElementById('sponsor-overlay');

    if (!eventId || !stageId) {
        container.innerHTML = '<p>Error: Missing eventId or stageId in URL.</p>';
        return;
    }

    titleEl.textContent = `Live Leaderboard - Stage ${stageId.toUpperCase()}`;

    // This base URL needs to point to your deployed Cloud Functions region.
    // In a real app, this should come from a config.
    const functionsBaseUrl = `https://europe-west3-rallystream.cloudfunctions.net`;
    const apiUrl = `${functionsBaseUrl}/getLeaderboard?eventId=${eventId}&stageId=${stageId}`;


    const fetchData = async () => {
        try {
            const response = await fetch(apiUrl);
            if (!response.ok) {
                throw new Error(`HTTP error! status: ${response.status}`);
            }
            const data = await response.json();
            renderTable(data.rows || []);
        } catch (error) {
            console.error('Failed to fetch leaderboard:', error);
            container.innerHTML = '<p>Could not load leaderboard data.</p>';
        }
    };

    const renderTable = (rows) => {
        if (!rows.length) {
            container.innerHTML = '<p style="padding: 1rem; text-align: center;">Waiting for data...</p>';
            return;
        }

        const table = `
            <table>
                <thead>
                    <tr>
                        <th class="pos">#</th>
                        <th class="bib">Bib</th>
                        <th>Driver</th>
                        <th class="gap">Gap</th>
                    </tr>
                </thead>
                <tbody>
                    ${rows.map(row => `
                        <tr>
                            <td class="pos">${row.pos}</td>
                            <td class="bib">${row.carId}</td>
                            <td>-</td>
                            <td class="gap">${row.gapMs > 0 ? `+${(row.gapMs / 1000).toFixed(1)}` : '-'}</td>
                        </tr>
                    `).join('')}
                </tbody>
            </table>
        `;
        container.innerHTML = table;
    };
    
    // Initial fetch and then poll every 5 seconds
    fetchData();
    setInterval(fetchData, 5000);

    // Placeholder for sponsor logic
    // In a real app, you would fetch this from event settings
    const sponsorImageUrl = null; // 'https://placehold.co/120x40.png';
    if (sponsorImageUrl) {
        sponsorEl.innerHTML = `<img src="${sponsorImageUrl}" alt="Sponsor" />`;
    }
});
