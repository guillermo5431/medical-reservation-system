
import React from 'react';
import '../styles/contactUs.css';

function Contact() {

  // Handles contact form submission
  const handleSubmit = (e) => {
    e.preventDefault();

    // Temporary form submission response
    alert('Thank you for contacting our clinic!');

    e.target.reset();
  };

  return (
    <main className="contact-page">

      {/* =================================
          CONTACT HERO
          ================================= */}
      <section className="contact-hero">
        <div className="contact-hero-content">
          <h1>Contact Our Clinic</h1>

          <p>
            We are here to help. Reach out to our team
            with any questions or concerns.
          </p>
        </div>
      </section>


      {/* =================================
          CONTACT INFORMATION
          ================================= */}
      <section className="contact-info-section">

        <h2>Get In Touch</h2>

        <p className="contact-description">
          Have questions? Our team is ready to assist you.
          Contact us using any of the options below.
        </p>

        <div className="contact-info-grid">

          {/* Clinic Address */}
          <div className="contact-card">
            <span>📍</span>
            <h3>Our Location</h3>
            <p>Your Clinic Address</p>
          </div>

          {/* Phone Number */}
          <div className="contact-card">
            <span>📞</span>
            <h3>Phone Number</h3>
            <p>Your Clinic Phone Number</p>
          </div>

          {/* Email */}
          <div className="contact-card">
            <span>✉️</span>
            <h3>Email Address</h3>
            <p>Your Clinic Email</p>
          </div>

          {/* Business Hours */}
          <div className="contact-card">
            <span>🕒</span>
            <h3>Office Hours</h3>
            <p>Monday - Friday</p>
            <p>8:00 AM - 5:00 PM</p>
          </div>

        </div>
      </section>


      {/* =================================
          CONTACT FORM
          ================================= */}
      <section className="contact-form-section">

        <div className="contact-form-content">

          {/* Form introduction */}
          <div className="contact-form-text">
            <h2>Send Us a Message</h2>

            <p>
              Have a question about our services or need
              assistance? Send us a message and our team
              will get back to you.
            </p>
          </div>

          {/* Contact form */}
          <form
            className="contact-form"
            onSubmit={handleSubmit}
          >

            <label htmlFor="name">Full Name</label>
            <input
              type="text"
              id="name"
              name="name"
              placeholder="Enter your full name"
              required
            />

            <label htmlFor="email">Email Address</label>
            <input
              type="email"
              id="email"
              name="email"
              placeholder="Enter your email"
              required
            />

            <label htmlFor="subject">Subject</label>
            <input
              type="text"
              id="subject"
              name="subject"
              placeholder="What is your message about?"
              required
            />

            <label htmlFor="message">Your Message</label>
            <textarea
              id="message"
              name="message"
              rows="5"
              placeholder="Write your message here..."
              required
            />

            <button type="submit">
              Send Message
            </button>

          </form>

        </div>
      </section>


      {/* =================================
          APPOINTMENT CALL TO ACTION
          ================================= */}
      <section className="contact-cta">

        <h2>Need to Schedule an Appointment?</h2>

        <p>
          Let us help you take the next step toward
          better health.
        </p>

        <a href="/appointmentsGuest" className="contact-btn">
          Schedule an Appointment
        </a>

      </section>

    </main>
  );
}

export default Contact;
