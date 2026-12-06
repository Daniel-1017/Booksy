function toDateKey(date) {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
}

function parseDateKey(dateKey) {
    const [year, month, day] = dateKey.split('-').map(Number);
    return new Date(year, month - 1, day);
}

function addDays(dateKey, deltaDays) {
    const date = parseDateKey(dateKey);
    date.setDate(date.getDate() + deltaDays);
    return toDateKey(date);
}

function capitalizeFirst(text) {
    return text ? text.charAt(0).toUpperCase() + text.slice(1) : text;
}

const shortDateFormatter = new Intl.DateTimeFormat('ro-RO', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
});

const weekdayShortDateFormatter = new Intl.DateTimeFormat('ro-RO', {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
    year: 'numeric',
});

const fullDateFormatter = new Intl.DateTimeFormat('ro-RO', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
});

const initialNow = new Date();
let todayKey = toDateKey(initialNow);
let currentMinutes = initialNow.getHours() * 60 + initialNow.getMinutes();
const initialYesterdayKey = addDays(todayKey, -1);
const initialTomorrowKey = addDays(todayKey, 1);

let selectedDate = todayKey;
let selectedAppointmentId = null;
let nextAppointmentId = 10;

let appointments = [
    {
        id: 1,
        date: initialYesterdayKey,
        name: 'Radu Marinescu',
        phone: '0721 450 892',
        start: '10:00',
        duration: 60,
    },
    {
        id: 2,
        date: initialYesterdayKey,
        name: 'Cristina Stan',
        phone: '0744 319 605',
        start: '15:30',
        duration: 30,
    },
    {
        id: 3,
        date: todayKey,
        name: 'Andrei Popescu',
        phone: '0722 345 678',
        start: '09:00',
        duration: 60,
        notes: 'Tuns clasic și aranjat barbă.',
    },
    {
        id: 4,
        date: todayKey,
        name: 'Elena Ionescu',
        phone: '0745 812 903',
        start: '11:30',
        duration: 30,
    },
    {
        id: 5,
        date: todayKey,
        name: 'Mihai Dumitrescu',
        phone: '0761 204 519',
        start: '14:30',
        duration: 60,
        notes: 'Vopsit și tratament hidratant.',
    },
    {
        id: 6,
        date: todayKey,
        name: 'Ioana Radu',
        phone: '0733 690 142',
        start: '17:00',
        duration: 30,
    },
    {
        id: 7,
        date: initialTomorrowKey,
        name: 'Vlad Munteanu',
        phone: '0752 908 114',
        start: '08:30',
        duration: 60,
    },
    {
        id: 8,
        date: initialTomorrowKey,
        name: 'Ana Moldovan',
        phone: '0766 132 480',
        start: '13:00',
        duration: 30,
    },
    {
        id: 9,
        date: initialTomorrowKey,
        name: 'Bogdan Matei',
        phone: '0731 775 260',
        start: '16:00',
        duration: 60,
    },
];

function getAppointmentsForDate(dateKey) {
    return appointments.filter((item) => item.date === dateKey);
}

function formatHeaderDateRo(dateKey) {
    const date = parseDateKey(dateKey);
    if (dateKey === todayKey) {
        return `Azi · ${shortDateFormatter.format(date)}`;
    }
    if (dateKey === addDays(todayKey, -1)) {
        return `Ieri · ${shortDateFormatter.format(date)}`;
    }
    if (dateKey === addDays(todayKey, 1)) {
        return `Mâine · ${shortDateFormatter.format(date)}`;
    }
    return capitalizeFirst(weekdayShortDateFormatter.format(date));
}

function formatFullDateRo(dateKey) {
    return capitalizeFirst(fullDateFormatter.format(parseDateKey(dateKey)));
}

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
        const dayAppointments = getAppointmentsForDate(selectedDate);

        dayAppointments.forEach((appointment) => {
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

        this.updateNowMarker();
    }

    updateNowMarker() {
        if (!this.grid) return;

        const rulerStartMinutes = this.startHour * 60;
        const rulerTotalMinutes = this.totalHours * 60;
        const rulerEndMinutes = rulerStartMinutes + rulerTotalMinutes;

        if (
            selectedDate !== todayKey ||
            currentMinutes < rulerStartMinutes ||
            currentMinutes > rulerEndMinutes
        ) {
            this.nowMarker?.remove();
            this.nowMarker = null;
            this.nowBadge = null;
            return;
        }

        if (!this.nowMarker) {
            this.nowMarker = document.createElement('div');
            this.nowMarker.className = 'time-ruler__now';
            this.nowMarker.setAttribute('role', 'img');

            this.nowBadge = document.createElement('span');
            this.nowBadge.className = 'time-ruler__now-badge';

            this.nowMarker.append(this.nowBadge);
            this.grid.append(this.nowMarker);
        }

        const nowOffsetPercent =
            ((currentMinutes - rulerStartMinutes) / rulerTotalMinutes) * 100;
        const nowTimeText = minutesToTime(currentMinutes);

        this.nowMarker.style.setProperty('--now-offset', `${nowOffsetPercent}%`);
        this.nowMarker.setAttribute('aria-label', `Acum · ${nowTimeText}`);
        this.nowBadge.textContent = nowTimeText;
    }
}

customElements.define('time-ruler', TimeRuler);

const ruler = document.querySelector('time-ruler');
const countLabel = document.getElementById('appointments-count');
const prevDayBtn = document.getElementById('prev-day-btn');
const nextDayBtn = document.getElementById('next-day-btn');
const todayBtn = document.getElementById('today-btn');
const selectedDateLabel = document.getElementById('selected-date-label');
const datePickerInput = document.getElementById('date-picker-input');

const detailsCard = document.getElementById('appointment-details');
const detailName = document.getElementById('detail-name');
const detailPhone = document.getElementById('detail-phone');
const detailTime = document.getElementById('detail-time');
const detailNotesRow = document.getElementById('detail-notes-row');
const detailNotes = document.getElementById('detail-notes');
const closeDetailsBtn = document.getElementById('close-details-btn');
const deleteAppointmentBtn = document.getElementById('delete-appointment-btn');

const dialog = document.getElementById('appointment-dialog');
const form = document.getElementById('appointment-form');
const modalDateLabel = document.getElementById('modal-date-label');
const openFormBtn = document.getElementById('open-form-btn');
const closeModalBtn = document.getElementById('close-modal-btn');
const cancelModalBtn = document.getElementById('cancel-modal-btn');
const startSelect = document.getElementById('field-start');
const nameInput = document.getElementById('field-name');
const phoneInput = document.getElementById('field-phone');
const notesToggleWrap = document.getElementById('notes-toggle-wrap');
const showNotesBtn = document.getElementById('show-notes-btn');
const notesField = document.getElementById('notes-field');
const notesInput = document.getElementById('field-notes');
const formError = document.getElementById('form-error');

const todayDrawer = document.getElementById('today-drawer');
const openDrawerBtn = document.getElementById('open-drawer-btn');
const closeDrawerBtn = document.getElementById('close-drawer-btn');
const drawerDateLabel = document.getElementById('drawer-date-label');
const drawerEmpty = document.getElementById('drawer-empty');
const drawerList = document.getElementById('drawer-list');

function formatCountRo(count) {
    if (count === 0) return 'Nicio programare activă';
    if (count === 1) return '1 programare activă';
    return `${count} programări active`;
}

function updateCountLabel() {
    countLabel.textContent = formatCountRo(getAppointmentsForDate(selectedDate).length);
    const todayCount = getAppointmentsForDate(todayKey).length;
    openDrawerBtn.textContent = `Programări azi (${todayCount})`;
}

function renderTodayDrawer() {
    const todayAppointments = getAppointmentsForDate(todayKey)
        .slice()
        .sort((a, b) => timeToMinutes(a.start) - timeToMinutes(b.start));

    drawerDateLabel.textContent = `${formatFullDateRo(todayKey)} · ${formatCountRo(
        todayAppointments.length
    )}`;

    if (todayAppointments.length === 0) {
        drawerList.replaceChildren();
        drawerList.hidden = true;
        drawerEmpty.hidden = false;
        return;
    }

    drawerEmpty.hidden = true;
    drawerList.hidden = false;

    const items = todayAppointments.map((appointment) => {
        const endTime = minutesToTime(timeToMinutes(appointment.start) + appointment.duration);

        const card = document.createElement('article');
        card.className = 'drawer-item';

        const timeBadge = document.createElement('div');
        timeBadge.className = 'drawer-item__time';
        timeBadge.textContent = `${appointment.start} – ${endTime} · ${formatDurationRo(
            appointment.duration
        )}`;

        const dl = document.createElement('dl');
        dl.className = 'appointment-card__list';

        const nameRow = document.createElement('div');
        nameRow.className = 'appointment-card__row';
        const nameDt = document.createElement('dt');
        nameDt.textContent = 'Nume';
        const nameDd = document.createElement('dd');
        nameDd.textContent = appointment.name;
        nameRow.append(nameDt, nameDd);

        const phoneRow = document.createElement('div');
        phoneRow.className = 'appointment-card__row';
        const phoneDt = document.createElement('dt');
        phoneDt.textContent = 'Număr de telefon';
        const phoneDd = document.createElement('dd');
        const phoneLink = document.createElement('a');
        phoneLink.className = 'appointment-card__phone';
        phoneLink.href = `tel:${appointment.phone.replace(/\s+/g, '')}`;
        phoneLink.textContent = appointment.phone;
        phoneDd.append(phoneLink);
        phoneRow.append(phoneDt, phoneDd);

        dl.append(nameRow, phoneRow);

        if (appointment.notes) {
            const notesRow = document.createElement('div');
            notesRow.className = 'appointment-card__row';
            const notesDt = document.createElement('dt');
            notesDt.textContent = 'Notițe';
            const notesDd = document.createElement('dd');
            notesDd.className = 'appointment-card__notes';
            notesDd.textContent = appointment.notes;
            notesRow.append(notesDt, notesDd);
            dl.append(notesRow);
        }

        const deleteBtn = document.createElement('button');
        deleteBtn.type = 'button';
        deleteBtn.className = 'btn btn--danger';
        deleteBtn.textContent = 'Șterge programarea';
        deleteBtn.addEventListener('click', () => {
            deleteAppointmentById(appointment.id);
        });

        card.append(timeBadge, dl, deleteBtn);
        return card;
    });

    drawerList.replaceChildren(...items);
}

function deleteAppointmentById(id) {
    appointments = appointments.filter((item) => item.id !== id);
    if (selectedAppointmentId === id) {
        selectedAppointmentId = null;
        detailsCard.hidden = true;
    }
    updateCountLabel();
    ruler.renderAppointments();
    renderTodayDrawer();
}

function updateDateControls() {
    selectedDateLabel.textContent = formatHeaderDateRo(selectedDate);
    datePickerInput.value = selectedDate;
    todayBtn.hidden = selectedDate === todayKey;
}

function setSelectedDate(newDateKey) {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(newDateKey)) return;

    selectedDate = newDateKey;
    selectedAppointmentId = null;
    detailsCard.hidden = true;

    updateDateControls();
    updateCountLabel();
    ruler.renderAppointments();
}

function selectAppointment(id) {
    const appointment = appointments.find(
        (item) => item.id === id && item.date === selectedDate
    );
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

    if (appointment.notes) {
        detailNotes.textContent = appointment.notes;
        detailNotesRow.hidden = false;
    } else {
        detailNotes.textContent = '';
        detailNotesRow.hidden = true;
    }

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
    const dayAppointments = getAppointmentsForDate(selectedDate);

    for (let mins = startMinutes; mins + duration <= endMinutes; mins += 30) {
        const hasOverlap = dayAppointments.some((existing) => {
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

prevDayBtn.addEventListener('click', () => {
    setSelectedDate(addDays(selectedDate, -1));
});

nextDayBtn.addEventListener('click', () => {
    setSelectedDate(addDays(selectedDate, 1));
});

todayBtn.addEventListener('click', () => {
    setSelectedDate(todayKey);
});

datePickerInput.addEventListener('click', () => {
    if (typeof datePickerInput.showPicker === 'function') {
        try {
            datePickerInput.showPicker();
        } catch {
            // Native fallback handles picker opening on unsupported environments.
        }
    }
});

datePickerInput.addEventListener('change', () => {
    setSelectedDate(datePickerInput.value || todayKey);
});

closeDetailsBtn.addEventListener('click', hideAppointmentDetails);

deleteAppointmentBtn.addEventListener('click', () => {
    if (selectedAppointmentId === null) return;
    deleteAppointmentById(selectedAppointmentId);
});

openDrawerBtn.addEventListener('click', () => {
    renderTodayDrawer();
    todayDrawer.showModal();
});

closeDrawerBtn.addEventListener('click', () => todayDrawer.close());

todayDrawer.addEventListener('click', (event) => {
    if (event.target === todayDrawer) {
        todayDrawer.close();
    }
});

openFormBtn.addEventListener('click', () => {
    form.reset();
    clearFormError();
    notesField.hidden = true;
    notesToggleWrap.hidden = false;
    modalDateLabel.textContent = formatFullDateRo(selectedDate);
    startSelect.value = findFirstAvailableSlot(60);
    dialog.showModal();
    nameInput.focus();
});

showNotesBtn.addEventListener('click', () => {
    notesToggleWrap.hidden = true;
    notesField.hidden = false;
    notesInput.focus();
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
    const notes = notesInput.value.trim();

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

    const conflict = getAppointmentsForDate(selectedDate).find((existing) => {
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
        date: selectedDate,
        name,
        phone,
        start,
        duration,
        ...(notes ? { notes } : {}),
    };

    appointments.push(newAppointment);
    appointments.sort((a, b) => timeToMinutes(a.start) - timeToMinutes(b.start));

    updateCountLabel();
    renderTodayDrawer();
    selectAppointment(newAppointment.id);
    dialog.close();
});

populateTimeSlots();
updateDateControls();
updateCountLabel();

const topbar = document.querySelector('.topbar');
new ResizeObserver(() => {
    document.documentElement.style.setProperty('--topbar-height', `${topbar.offsetHeight}px`);
}).observe(topbar);

let nowTimerId = null;

function syncCurrentDateTime() {
    const now = new Date();
    const nextTodayKey = toDateKey(now);
    const nextMinutes = now.getHours() * 60 + now.getMinutes();
    const dayChanged = nextTodayKey !== todayKey;
    const minuteChanged = nextMinutes !== currentMinutes;

    todayKey = nextTodayKey;
    currentMinutes = nextMinutes;

    if (dayChanged) {
        updateDateControls();
        updateCountLabel();
        renderTodayDrawer();
        ruler.updateNowMarker();
    } else if (minuteChanged) {
        ruler.updateNowMarker();
    }

    return now;
}

function scheduleNextMinuteTick() {
    clearTimeout(nowTimerId);
    if (document.hidden) return;

    const now = syncCurrentDateTime();
    const msUntilNextMinute = (60 - now.getSeconds()) * 1000 - now.getMilliseconds() + 20;

    nowTimerId = setTimeout(scheduleNextMinuteTick, msUntilNextMinute);
}

document.addEventListener('visibilitychange', () => {
    if (document.hidden) {
        clearTimeout(nowTimerId);
        nowTimerId = null;
    } else {
        scheduleNextMinuteTick();
    }
});

scheduleNextMinuteTick();
