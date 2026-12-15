
import React from 'react';
import '../styles/About.css';

// Import clinic image
import clinicImage from '../Images/internalOffice.jpg';

function About() {
  return (
    // Main About page container
    <div className="about-page">

      {/* =================================
          ABOUT HERO SECTION
          ================================= */}
      <section className="about-hero">
        <div className="about-hero-content">
          <h1>About Our Clinic</h1>
          <p>
            Providing compassionate healthcare and
            putting your health first.
          </p>
        </div>
      </section>


      {/* =================================
          INTRODUCTION SECTION
          ================================= */}
      <section className="about-intro">

        <div className="about-intro-content">

          {/* Introduction text */}
          <div className="about-intro-text">
            <h2>Who We Are</h2>

            <p>
              Welcome to Our Clinic. We are dedicated to
              providing quality healthcare services in a
              friendly, safe, and comfortable environment.
              Our goal is to make healthcare accessible
              while ensuring every patient receives
              personalized attention and care.
            </p>

            <p>
              Our team is committed to supporting your
              health and well-being through professional
              medical services and patient-centered care.
            </p>
          </div>

          {/* Clinic image */}
          <div className="about-intro-image">
            <img
              src={clinicImage}
              alt="Our medical clinic"
            />
          </div>

        </div>
      </section>


      {/* =================================
          MISSION AND VISION
          ================================= */}
      <section className="mission-vision">

        {/* Mission card */}
        <div className="mission-card">
          <h2>Our Mission</h2>
          <p>
            To provide compassionate, reliable, and
            accessible healthcare services while
            prioritizing the needs and well-being
            of every patient.
          </p>
        </div>

        {/* Vision card */}
        <div className="vision-card">
          <h2>Our Vision</h2>
          <p>
            To create a healthier community by delivering
            quality healthcare and building lasting
            relationships with our patients.
          </p>
        </div>

      </section>


      {/* =================================
          CORE VALUES
          ================================= */}
      <section className="core-values">

        <h2>Our Core Values</h2>

        <div className="values-grid">

          {/* Compassion */}
          <div className="value-card">
            <span>❤️</span>
            <h3>Compassion</h3>
            <p>
              We treat every patient with kindness,
              respect, and understanding.
            </p>
          </div>

          {/* Professionalism */}
          <div className="value-card">
            <span>🩺</span>
            <h3>Professionalism</h3>
            <p>
              We strive to maintain high standards
              of healthcare and service.
            </p>
          </div>

          {/* Trust */}
          <div className="value-card">
            <span>🤝</span>
            <h3>Trust</h3>
            <p>
              We believe in building honest and
              meaningful relationships with patients.
            </p>
          </div>

          {/* Accessibility */}
          <div className="value-card">
            <span>🌎</span>
            <h3>Accessibility</h3>
            <p>
              We aim to make healthcare convenient
              and accessible to our community.
            </p>
          </div>

        </div>
      </section>


      {/* =================================
          WHY CHOOSE OUR CLINIC
          ================================= */}
      <section className="about-why-us">

        <h2>Why Choose Our Clinic?</h2>

        <p>
          Your health and comfort are our priorities.
          We are committed to making every visit
          a positive healthcare experience.
        </p>

        <ul>
          <li>Patient-centered healthcare services</li>
          <li>Professional and caring medical staff</li>
          <li>Convenient appointment scheduling</li>
          <li>Welcoming and comfortable environment</li>
        </ul>

      </section>


      {/* =================================
          APPOINTMENT CALL TO ACTION
          ================================= */}
      <section className="about-cta">

        <h2>Your Health Matters to Us</h2>

        <p>
          Take the first step toward better health.
          Schedule an appointment with our clinic today.
        </p>

        <a href="/appointments" className="about-btn">
          Book an Appointment
        </a>

      </section>

    </div>
  );
}

export default About;
