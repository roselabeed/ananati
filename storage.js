// ANANTI - Bookings, Favorites and Destination Navigation

const dialog = document.getElementById("booking-dialog");
const bookingForm = document.getElementById("booking-form");
const resortSelect = document.getElementById("booking-resort");

const checkInInput = document.getElementById("check-in");
const checkOutInput = document.getElementById("check-out");
const nameInput = document.getElementById("guest-name");
const phoneInput = document.getElementById("guest-phone");
const guestsInput = document.getElementById("guest-count");

const bookingList = document.getElementById("booking-list");
const bookingCount = document.getElementById("booking-count");

const submitBookingButton = document.getElementById("booking-submit");
const cancelEditButton = document.getElementById("cancel-booking-edit");
const bookingStatus = document.getElementById("booking-status");

let bookings = JSON.parse(localStorage.getItem("bookings")) || [];
let editIndex = null;


// GET RESORT DATA

function getResortData(card) {
    const title = card.querySelector("h3").textContent.trim();

    return {
        id: title,
        title: title
    };
}


// DATE VALIDATION

function getToday() {
    const now = new Date();
    const localDate = new Date(now.getTime() - now.getTimezoneOffset() * 60000);

    return localDate.toISOString().split("T")[0];
}

function setDateLimits() {
    checkInInput.min = getToday();
    checkOutInput.min = checkInInput.value || getToday();
}

setDateLimits();

checkInInput.addEventListener("change", function () {
    checkOutInput.min = checkInInput.value || getToday();

    if (checkOutInput.value && checkOutInput.value <= checkInInput.value) {
        checkOutInput.value = "";
    }
});


// OPEN BOOKING

function openBooking(resortTitle = "") {

    const resorts = document.querySelectorAll(".resort-card");

    resortSelect.innerHTML = "";

    resorts.forEach(function (card) {

        const resort = getResortData(card);
        const option = document.createElement("option");

        option.value = resort.title;
        option.textContent = resort.title;

        resortSelect.appendChild(option);
    });

    if (resortTitle) {
        resortSelect.value = resortTitle;
    }

    renderBookings();
    dialog.showModal();
}


// FAVORITES AND BOOK BUTTONS

document.querySelectorAll(".resort-card").forEach(function (card) {

    const favoriteButton = card.querySelector(".favorite-btn");
    const bookButton = card.querySelector(".book-btn");

    if (favoriteButton) {

        favoriteButton.addEventListener("click", function () {

            const active = favoriteButton.classList.toggle("is-favorite");

            favoriteButton.textContent = active ? "♥" : "♡";

            favoriteButton.setAttribute("aria-pressed", String(active));

            favoriteButton.setAttribute(
                "aria-label",
                active ? "Marked visually" : "Mark as favorite"
            );

        });
    }

    if (bookButton) {

        bookButton.addEventListener("click", function () {

            openBooking(getResortData(card).title);

        });
    }

});


// ADD AND UPDATE BOOKINGS

bookingForm.addEventListener("submit", function (event) {

    event.preventDefault();

    const name = nameInput.value.trim();
    const phone = phoneInput.value.trim();
    const checkIn = checkInInput.value;
    const checkOut = checkOutInput.value;
    const guests = Number(guestsInput.value);

    if (
        !name ||
        !phone ||
        !resortSelect.value ||
        !checkIn ||
        !checkOut ||
        checkOut <= checkIn
    ) {

        bookingStatus.textContent =
            "Please complete all fields and choose a check-out date after check-in.";

        bookingStatus.classList.add("booking-error");

        return;
    }

    const booking = {
        name: name,
        phone: phone,
        resort: resortSelect.value,
        checkIn: checkIn,
        checkOut: checkOut,
        guests: guests
    };

    if (editIndex === null) {

        bookings.push(booking);

        bookingStatus.textContent =
            "Your booking has been saved successfully.";

    } else {

        bookings[editIndex] = booking;

        editIndex = null;

        submitBookingButton.textContent = "Save booking";
        cancelEditButton.hidden = true;

        bookingStatus.textContent =
            "Your booking has been updated successfully.";
    }

    bookingStatus.classList.remove("booking-error");

    bookingForm.reset();

    setDateLimits();

    saveToLocalStorage();
    renderBookings();

});


// DISPLAY BOOKINGS

function renderBookings() {

    bookingList.innerHTML = "";

    bookingCount.textContent = String(bookings.length);

    if (bookings.length === 0) {

        const empty = document.createElement("p");

        empty.className = "empty-bookings";
        empty.textContent = "You have no saved bookings yet.";

        bookingList.appendChild(empty);

        return;
    }

    bookings.forEach(function (booking, index) {

        const card = document.createElement("article");
        card.className = "booking-item";

        const info = document.createElement("div");
        info.className = "booking-item-info";

        const title = document.createElement("h4");
        title.textContent = booking.resort;

        const guest = document.createElement("p");
        guest.textContent =
            `Guest: ${booking.name} · ${booking.phone}`;

        const dates = document.createElement("p");
        dates.textContent =
            `Check-in: ${formatBookingDate(booking.checkIn)} · Check-out: ${formatBookingDate(booking.checkOut)}`;

        const guests = document.createElement("p");
        guests.textContent = `Guests: ${booking.guests}`;

        info.append(title, guest, dates, guests);

        const actions = document.createElement("div");
        actions.className = "booking-item-actions";

        const editButton = document.createElement("button");

        editButton.type = "button";
        editButton.className = "booking-edit-btn";
        editButton.textContent = "Edit";

        editButton.addEventListener("click", function () {
            editBooking(index);
        });

        const deleteButton = document.createElement("button");

        deleteButton.type = "button";
        deleteButton.className = "booking-delete-btn";
        deleteButton.textContent = "Delete";

        deleteButton.addEventListener("click", function () {
            deleteBooking(index);
        });

        actions.append(editButton, deleteButton);

        card.append(info, actions);

        bookingList.appendChild(card);

    });

}


// FORMAT DATES

function formatBookingDate(dateValue) {

    if (!dateValue) return "";

    return new Date(`${dateValue}T00:00:00`)
        .toLocaleDateString("en-GB");

}


// EDIT BOOKING

function editBooking(index) {

    const booking = bookings[index];

    if (!booking) return;

    nameInput.value = booking.name;
    phoneInput.value = booking.phone;
    resortSelect.value = booking.resort;

    checkInInput.value = booking.checkIn;
    checkOutInput.value = booking.checkOut;

    guestsInput.value = booking.guests;

    checkOutInput.min = booking.checkIn || getToday();

    editIndex = index;

    submitBookingButton.textContent = "Update booking";
    cancelEditButton.hidden = false;

    bookingStatus.textContent =
        "Edit the details, then choose Update booking.";

    bookingStatus.classList.remove("booking-error");

    bookingForm.scrollIntoView({
        behavior: "smooth",
        block: "start"
    });

}


// DELETE BOOKING

function deleteBooking(index) {

    bookings.splice(index, 1);

    if (editIndex === index) {

        cancelBookingEdit();

    } else if (editIndex !== null && editIndex > index) {

        editIndex--;

    }

    saveToLocalStorage();
    renderBookings();

}


// CANCEL EDIT

function cancelBookingEdit() {

    editIndex = null;

    bookingForm.reset();

    setDateLimits();

    submitBookingButton.textContent = "Save booking";

    cancelEditButton.hidden = true;

    bookingStatus.textContent =
        "Your bookings are saved in this browser using localStorage.";

    bookingStatus.classList.remove("booking-error");

}

cancelEditButton.addEventListener("click", cancelBookingEdit);


// SAVE BOOKINGS

function saveToLocalStorage() {

    localStorage.setItem("bookings", JSON.stringify(bookings));

}

renderBookings();


// CLOSE BOOKING DIALOG

document.getElementById("close-dialog").addEventListener("click", function () {

    dialog.close();

});

dialog.addEventListener("close", function () {

    if (editIndex !== null) {
        cancelBookingEdit();
    }

});

dialog.addEventListener("click", function (event) {

    if (event.target === dialog) {
        dialog.close();
    }

});


// HOME NAVIGATION

document.querySelectorAll(
    ".home-link, .brand[href=\"#home\"]"
).forEach(function (link) {

    link.addEventListener("click", function (event) {

        event.preventDefault();

        history.replaceState(null, "", "#home");

        window.scrollTo({
            top: 0,
            behavior: "smooth"
        });

    });

});


// DESTINATION FILTER

const destinationResortIds = [
    "maldives-resorts",
    "bali-resorts",
    "santorini-resorts",
    "bora-resorts"
];

function getResortSections() {

    return document.querySelectorAll(
        "#all-resorts .destination-resorts"
    );

}

function applyDestinationView(hash) {

    const selectedId = (hash || "").replace(/^#/, "");

    const isDestination = destinationResortIds.includes(selectedId);

    getResortSections().forEach(function (section) {

        section.hidden =
            isDestination && section.id !== selectedId;

    });

    const toolbar = document.getElementById(
        "destination-filter-toolbar"
    );

    if (toolbar) {
        toolbar.hidden = !isDestination;
    }

}


// SCROLL TO SECTION

function scrollToHashTarget(hash, smooth = true) {

    const target = document.getElementById(
        (hash || "").replace(/^#/, "")
    );

    if (!target) return;

    const isDestination = destinationResortIds.includes(target.id);

    const scrollTarget =
        target.id === "all-resorts"
            ? (target.querySelector(".resort-grid") || target)
            : (isDestination
                ? (target.querySelector(".resort-grid") || target)
                : target);

    const header = document.querySelector(".site-header");

    const headerHeight = header
        ? header.getBoundingClientRect().height
        : 0;

    const top = Math.max(
        0,
        scrollTarget.getBoundingClientRect().top +
        window.scrollY -
        headerHeight -
        3
    );

    window.scrollTo({
        top: top,
        behavior: smooth ? "smooth" : "auto"
    });

}


// INTERNAL LINKS

document.querySelectorAll(
    'a[href^="#"]:not(.home-link):not(.brand[href="#home"])'
).forEach(function (link) {

    link.addEventListener("click", function (event) {

        const hash = link.getAttribute("href");

        if (
            !hash ||
            hash === "#" ||
            !document.getElementById(hash.slice(1))
        ) {
            return;
        }

        event.preventDefault();

        history.pushState(null, "", hash);

        applyDestinationView(hash);

        requestAnimationFrame(function () {
            scrollToHashTarget(hash);
        });

    });

});


// BROWSER BACK AND FORWARD

window.addEventListener("popstate", function () {

    const hash = window.location.hash || "#home";

    applyDestinationView(hash);

    requestAnimationFrame(function () {
        scrollToHashTarget(hash, false);
    });

});

window.addEventListener("hashchange", function () {

    applyDestinationView(window.location.hash);

});


// SHOW ALL DESTINATIONS

document.getElementById("show-all-destinations")
    .addEventListener("click", function () {

        history.pushState(null, "", "#destinations");

        applyDestinationView("#destinations");

        requestAnimationFrame(function () {
            scrollToHashTarget("#destinations");
        });

    });


// INITIAL DESTINATION VIEW

if (window.location.hash) {

    applyDestinationView(window.location.hash);

}