class TimeRuler extends HTMLElement {
    connectedCallback() {
        const startHour = Number(this.getAttribute('start-hour') ?? 8);
        const endHour = Number(this.getAttribute('end-hour') ?? 20);
        const totalHours = Math.max(1, endHour - startHour);

        const formatTime = (hours, minutes = 0) =>
            `${String(hours).padStart(2, '0')}:${String(minutes).padStart(2, '0')}`;

        const createMarker = (time, position, isHalfHour = false) => {
            const marker = document.createElement('div');
            marker.className = `time-ruler__marker time-ruler__marker--${position} ${
                isHalfHour ? 'time-ruler__marker--half-hour' : 'time-ruler__marker--hour'
            }`;

            const tick = document.createElement('span');
            tick.className = 'time-ruler__tick';

            const label = document.createElement('span');
            label.className = 'time-ruler__label';
            label.textContent = time;

            marker.append(tick, label);
            return marker;
        };

        const grid = document.createElement('div');
        grid.className = 'time-ruler';
        grid.style.setProperty('--columns', String(totalHours));

        for (let i = 0; i < totalHours; i++) {
            const hour = startHour + i;
            const item = document.createElement('div');
            item.className = `time-ruler__item time-ruler__item--${i + 1}`;

            if (i === 0) {
                item.append(createMarker(formatTime(hour, 0), 'start'));
            }

            item.append(
                createMarker(formatTime(hour, 30), 'middle', true),
                createMarker(formatTime(hour + 1, 0), 'end')
            );

            grid.append(item);
        }

        this.replaceChildren(grid);
    }
}

customElements.define('time-ruler', TimeRuler);
