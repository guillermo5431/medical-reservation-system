import React, { useState } from "react";
import "../../styles/appointmentsGuests.css";


function AppointmentsGuest() {
    const [service, setService] = useState("");
    const [date, setDate] = useState("");
    const [time, setTime] = useState("");
    const [name, setName] = useState("");
    const [email, setEmail] = useState("");
    const [phone, setPhone] = useState("");

    const handleBooking = (e) => {
        e.preventDefault();

        const appointment = {
            service,
            date,
            time,
            name,
            email,
            phone,
        };

        console.log(appointment);

        //Connect booking API
    };
    return (
        <main className="appointments-guest">
            <h1>Book an Appointment</h1>
            <p>Schedule an appointment without creating an account.</p>

            <form onSubmit={handleBooking}>
                <section>
                    <h2>Appointment Details</h2>

                    <label htmelFor="service">Service</label>
                    <select
                        id="service"
                        value={service}
                        onChange={(e) => setService(e.target.value)}
                        required
                    >
                        <option value="">Select a service</option>
                        <option value="consultation">Consultation</option>
                        <option value="follow-up">Follow-up</option>
                    </select>

                    <label htmlFor="date">Date</label>
                    <input 
                        type="date"
                        id="date"
                        value={date}
                        onChange={(e) => setDate(e.target.value)}
                        required
                    />

                    <label htmlFor="time">Time</label>
                    <select 
                        id="time"
                        value={time}
                        onChange={(e) => setTime(e.target.value)}
                        required
                    >
                        <option value="">Select a time</option>
                        <option value="09:00">09:00 AM</option>
                        <option value="10:00">10:00 AM</option>
                        <option value="11:00">11:00 AM</option>
                        <option value="13:00">01:00 PM</option>
                    </select>
                </section>

                <section>
                    <h2>Contact Information</h2>

                    <label htmlFor="name">Full Name</label>
                    <input 
                        type="text"
                        id="name"
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        placeholder="Enter your full name"
                        required
                    />

                    <label htmlFor="email">Email Address</label>
                    <input 
                        type="email"
                        id="email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="Enter your email"
                        required
                    />
                    
                    <label htmlFor="phone">Phone Number</label>
                    <input 
                        type="tel"
                        id="phone"
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                        placeholder="Enter your phone number"
                        required
                    />
                </section>

                <button type="submit">Book Appointment</button>
            </form>
        </main>
    );
}

export default AppointmentsGuest;
