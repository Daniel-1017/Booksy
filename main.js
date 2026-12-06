let appointments = [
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

let nextAppointmentId = 5;
let selectedAppointmentId = null;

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
        this.startHour = Number(this.getAttribute('start-hour') ?? 8);
        this.endHour = Number(this.getAttribute('end-hour') ?? 20);
        this.totalHours = Math.max(1, this.endHour - this.startHour);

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

        this.grid = document.createElement('div');
        this.grid.className = 'time-ruler';
        this.grid.style.setProperty('--columns', String(this.totalHours));

        for (let i = 0; i < this.totalHours; i++) {
            const hour = this.startHour + i;
            const item = document.createElement('div');
            item.className = `time-ruler__item time-ruler__item--${i + 1}`;

            if (i === 0) {
                item.append(createMarker(formatTime(hour, 0), 'start'));
            }

            item.append(
                createMarker(formatTime(hour, 30), 'middle', true),
                createMarker(formatTime(hour + 1, 0), 'end')
            );

            this.grid.append(item);
        }

        this.replaceChildren(this.grid);
        this.renderAppointments();
    }

    renderAppointments() {
        if (!this.grid) return;

        this.grid.querySelectorAll('.time-ruler__appointment').forEach((btn) => btn.remove());

        const rulerStartMinutes = this.startHour * 60;
        const rulerTotalMinutes = this.totalHours * 60;

        appointments.forEach((appointment) => {
            const startMinutes = timeToMinutes(appointment.start);
            const endTime = minutesToTime(startMinutes + appointment.duration);
            const offsetPercent = ((startMinutes - rulerStartMinutes) / rulerTotalMinutes) * 100;
            const spanPercent = (appointment.duration / rulerTotalMinutes) * 100;
            const isSelected = appointment.id === selectedAppointmentId;

            const block = document.createElement('button');
            block.type = 'button';
            block.className = 'time-ruler__appointment';
            if (isSelected) {
                block.classList.add('time-ruler__appointment--selected');
            }
            block.style.setProperty('--offset', `${offsetPercent}%`);
            block.style.setProperty('--span', `${spanPercent}%`);
            block.title = `${appointment.name} (${appointment.start} – ${endTime})`;
            block.setAttribute(
                'aria-label',
                `Programare ${appointment.name}, ${appointment.start} – ${endTime}`
            );
            block.setAttribute('aria-pressed', String(isSelected));

            block.addEventListener('click', () => {
                selectAppointment(appointment.id);
            });

            this.grid.append(block);
        });
    }
}

customElements.define('time-ruler', TimeRuler);

const ruler = document.querySelector('time-ruler');
const countLabel = document.getElementById('appointments-count');
const detailsCard = document.getElementById('appointment-details');
const detailName = document.getElementById('detail-name');
const detailPhone = document.getElementById('detail-phone');
const detailTime = document.getElementById('detail-time');
const closeDetailsBtn = document.getElementById('close-details-btn');
const deleteAppointmentBtn = document.getElementById('delete-appointment-btn');

const dialog = document.getElementById('appointment-dialog');
const form = document.getElementById('appointment-form');
const openFormBtn = document.getElementById('open-form-btn');
const closeModalBtn = document.getElementById('close-modal-btn');
const cancelModalBtn = document.getElementById('cancel-modal-btn');
const startSelect = document.getElementById('field-start');
const nameInput = document.getElementById('field-name');
const phoneInput = document.getElementById('field-phone');
const formError = document.getElementById('form-error');

function updateCountLabel() {
    const count = appointments.length;
    if (count === 0) {
        countLabel.textContent = 'Nicio programare activă';
    } else if (count === 1) {
        countLabel.textContent = '1 programare activă';
    } else {
        countLabel.textContent = `${count} programări active`;
    }
}

function selectAppointment(id) {
    const appointment = appointments.find((item) => item.id === id);
    if (!appointment) {
        hideAppointmentDetails();
        return;
    }

    selectedAppointmentId = appointment.id;
    ruler.renderAppointments();

    const endTime = minutesToTime(timeToMinutes(appointment.start) + appointment.duration);
    detailName.textContent = appointment.name;
    detailPhone.textContent = appointment.phone;
    detailPhone.href = `tel:${appointment.phone.replace(/\s+/g, '')}`;
    detailTime.textContent = `${appointment.start} – ${endTime} (${formatDurationRo(appointment.duration)})`;

    detailsCard.hidden = false;
}

function hideAppointmentDetails() {
    selectedAppointmentId = null;
    detailsCard.hidden = true;
    ruler.renderAppointments();
}

function populateTimeSlots() {
    const startMinutes = (ruler.startHour ?? 8) * 60;
    const endMinutes = (ruler.endHour ?? 20) * 60;

    startSelect.replaceChildren();
    for (let mins = startMinutes; mins < endMinutes; mins += 30) {
        const time = minutesToTime(mins);
        const option = document.createElement('option');
        option.value = time;
        option.textContent = time;
        startSelect.append(option);
    }
}

function findFirstAvailableSlot(duration = 60) {
    const startMinutes = (ruler.startHour ?? 8) * 60;
    const endMinutes = (ruler.endHour ?? 20) * 60;

    for (let mins = startMinutes; mins + duration <= endMinutes; mins += 30) {
        const hasOverlap = appointments.some((existing) => {
            const exStart = timeToMinutes(existing.start);
            const exEnd = exStart + existing.duration;
            return mins < exEnd && mins + duration > exStart;
        });
        if (!hasOverlap) {
            return minutesToTime(mins);
        }
    }
    return minutesToTime(startMinutes);
}

function showFormError(message) {
    formError.textContent = message;
    formError.hidden = false;
}

function clearFormError() {
    formError.textContent = '';
    formError.hidden = true;
}

closeDetailsBtn.addEventListener('click', hideAppointmentDetails);

deleteAppointmentBtn.addEventListener('click', () => {
    if (selectedAppointmentId === null) return;
    appointments = appointments.filter((item) => item.id !== selectedAppointmentId);
    updateCountLabel();
    hideAppointmentDetails();
});

openFormBtn.addEventListener('click', () => {
    form.reset();
    clearFormError();
    startSelect.value = findFirstAvailableSlot(60);
    dialog.showModal();
    nameInput.focus();
});

closeModalBtn.addEventListener('click', () => dialog.close());
cancelModalBtn.addEventListener('click', () => dialog.close());

dialog.addEventListener('click', (event) => {
    if (event.target === dialog) {
        dialog.close();
    }
});

form.addEventListener('input', clearFormError);
form.addEventListener('change', clearFormError);

form.addEventListener('submit', (event) => {
    event.preventDefault();

    const name = nameInput.value.trim();
    const phone = phoneInput.value.trim();
    const start = startSelect.value;
    const duration = Number(new FormData(form).get('duration'));

    if (!name) {
        showFormError('Te rugăm să introduci numele clientului.');
        nameInput.focus();
        return;
    }

    if (phone.replace(/\D/g, '').length < 7) {
        showFormError('Te rugăm să introduci un număr de telefon valid.');
        phoneInput.focus();
        return;
    }

    const startMinutes = timeToMinutes(start);
    const endMinutes = startMinutes + duration;
    const rulerEndMinutes = (ruler.endHour ?? 20) * 60;

    if (endMinutes > rulerEndMinutes) {
        showFormError(
            `Programarea depășește ora ${minutesToTime(rulerEndMinutes)}. Alege durata de 30 min sau o oră mai devreme.`
        );
        startSelect.focus();
        return;
    }

    const conflict = appointments.find((existing) => {
        const exStart = timeToMinutes(existing.start);
        const exEnd = exStart + existing.duration;
        return startMinutes < exEnd && endMinutes > exStart;
    });

    if (conflict) {
        const conflictEnd = minutesToTime(timeToMinutes(conflict.start) + conflict.duration);
        showFormError(
            `Intervalul ales se suprapune cu programarea lui ${conflict.name} (${conflict.start} – ${conflictEnd}).`
        );
        startSelect.focus();
        return;
    }

    const newAppointment = {
        id: nextAppointmentId++,
        name,
        phone,
        start,
        duration,
    };

    appointments.push(newAppointment);
    appointments.sort((a, b) => timeToMinutes(a.start) - timeToMinutes(b.start));

    updateCountLabel();
    selectAppointment(newAppointment.id);
    dialog.close();
});

populateTimeSlots();
updateCountLabel();
