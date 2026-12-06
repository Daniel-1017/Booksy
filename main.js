const appointments = [
    {
        id: 1,
        name: 'Andrei Popescu',
        phone: '0722 345 678',
        start: '09:00',
        duration: 60,
    },
    {
        id: 2,
        name: 'Elena Ionescu',
        phone: '0745 812 903',
        start: '11:30',
        duration: 30,
    },
    {
        id: 3,
        name: 'Mihai Dumitrescu',
        phone: '0761 204 519',
        start: '14:30',
        duration: 60,
    },
    {
        id: 4,
        name: 'Ioana Radu',
        phone: '0733 690 142',
        start: '17:00',
        duration: 30,
    },
];

function formatTime(hours, minutes = 0) {
    return `${String(hours).padStart(2, '0')}:${String(minutes).padStart(2, '0')}`;
}

function timeToMinutes(time) {
    const [hours, minutes] = time.split(':').map(Number);
    return hours * 60 + minutes;
}

function minutesToTime(totalMinutes) {
    return formatTime(Math.floor(totalMinutes / 60), totalMinutes % 60);
}

function formatDurationRo(minutes) {
    return minutes === 60 ? '1 oră' : `${minutes} min`;
}

class TimeRuler extends HTMLElement {
    connectedCallback() {
        const startHour = Number(this.getAttribute('start-hour') ?? 8);
        const endHour = Number(this.getAttribute('end-hour') ?? 20);
        const totalHours = Math.max(1, endHour - startHour);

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

        const rulerStartMinutes = startHour * 60;
        const rulerTotalMinutes = totalHours * 60;

        appointments.forEach((appointment) => {
            const startMinutes = timeToMinutes(appointment.start);
            const endTime = minutesToTime(startMinutes + appointment.duration);
            const offsetPercent = ((startMinutes - rulerStartMinutes) / rulerTotalMinutes) * 100;
            const spanPercent = (appointment.duration / rulerTotalMinutes) * 100;

            const block = document.createElement('button');
            block.type = 'button';
            block.className = 'time-ruler__appointment';
            block.style.setProperty('--offset', `${offsetPercent}%`);
            block.style.setProperty('--span', `${spanPercent}%`);
            block.title = `${appointment.name} (${appointment.start} – ${endTime})`;
            block.setAttribute(
                'aria-label',
                `Programare ${appointment.name}, ${appointment.start} – ${endTime}`
            );
            block.setAttribute('aria-pressed', 'false');

            block.addEventListener('click', () => {
                grid.querySelectorAll('.time-ruler__appointment').forEach((btn) => {
                    btn.classList.remove('time-ruler__appointment--selected');
                    btn.setAttribute('aria-pressed', 'false');
                });
                block.classList.add('time-ruler__appointment--selected');
                block.setAttribute('aria-pressed', 'true');

                showAppointmentDetails(appointment, endTime);
            });

            grid.append(block);
        });

        this.replaceChildren(grid);
    }
}

function showAppointmentDetails(appointment, endTime) {
    document.getElementById('appointment-empty').hidden = true;
    document.getElementById('appointment-content').hidden = false;

    document.getElementById('detail-name').textContent = appointment.name;

    const phoneLink = document.getElementById('detail-phone');
    phoneLink.textContent = appointment.phone;
    phoneLink.href = `tel:${appointment.phone.replace(/\s+/g, '')}`;

    document.getElementById('detail-time').textContent =
        `${appointment.start} – ${endTime} (${formatDurationRo(appointment.duration)})`;
}

customElements.define('time-ruler', TimeRuler);
