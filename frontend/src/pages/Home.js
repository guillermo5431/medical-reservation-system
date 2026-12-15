import React, { useState, useEffect } from "react";
// Style for Home page
import "../styles/Home.css";

/* Images for carousel and doctors */
import clinicImage from "../Images/internalOffice.jpg";
import MedicalStaff from "../Images/MedicalStaff.jpeg";
import MedicalRoom from "../Images/medicalConsultRoom.jpeg";

function Home() {
  const [currentSlide, setCurrentSlide] = useState(0);

  const slides = [
    {
      image: clinicImage,
      title: "Your Health, Our Priority",
      text: "Quality healthcare with compassion.",
    },
    {
      image: MedicalStaff,
      title: "Care You Can Trust",
      text: "Professional care for your well-being.",
    },
    {
      image: MedicalRoom,
      title: "Hospitable rooms",
      text: "We are here for your healthcare journey. ",
    },
  ];

  //Automatic carousel rotation
  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentSlide((prev) => (prev + 1) % slides.length);
    }, 10000);

    return () => clearInterval(interval);
  }, [slides.length]);

  const nextSlide = () => {
    setCurrentSlide((prev) => (prev + 1) % slides.length);
  };

  const prevSlide = () => {
    setCurrentSlide((prev) => (prev - 1 + slides.length) % slides.length);
  };

  return (
    <div className="home">
      {/* HERO CAROUSEL */}
      <section className="hero">
        {/* Carousel images with crossfade transition */}
        <div className="hero-images">
          {slides.map((slide, index) => (
            <img
              key={index}
              src={slide.image}
              alt={slide.title}
              className={`hero-image ${currentSlide === index ? "active" : ""}`}
            />
          ))}
        </div>

        {/* Animated dark shade that fades in with each image */}
        <div className="hero-shade" key={`shade-${currentSlide}`}></div>

        {/* Text overlay */}
        <div className="hero-overlay" key={`text-${currentSlide}`}>
          <h1>{slides[currentSlide].title}</h1>
          <p>{slides[currentSlide].text}</p>

          <a href="#appointment" className="hero-btn">
            Book an Appointment
          </a>
        </div>

        {/* Previous slide button */}
        <button className="carousel-btn prev" onClick={prevSlide}>
          &#10094;
        </button>

        {/* Next slide button */}
        <button className="carousel-btn next" onClick={nextSlide}>
          &#10095;
        </button>

        {/* Carousel navigation dots */}
        <div className="carousel-dots">
          {slides.map((slide, index) => (
            <button
              key={index}
              className={currentSlide === index ? "dot active" : "dot"}
              onClick={() => setCurrentSlide(index)}
              aria-label={`Go to slide ${index + 1}`}
            />
          ))}
        </div>
      </section>

      {/* ABOUT SECTION */}
      <section className="about section" id="about">
        <div className="section-content">
          <h2>Welcome to Our Clinic</h2>
          <p>
            We are committed to providing quality healthcare services in a
            friendly, safe, and comfortable environment. Your health and
            well-being are always our top priority.
          </p>
          <a href="#services" className="secondary-btn">
            Learn More
          </a>
        </div>
      </section>

      {/* SERVICES SECTION */}
      <section className="services section" id="services">
        <h2>Our Services</h2>
        <p className="section-description">
          Comprehensive healthcare services designed around you.
        </p>

        <div className="service-grid">
          <div className="service-card">
            <span>🩺</span>
            <h3>General Consultation</h3>
            <p>Professional medical consultations and health advice</p>
          </div>

          <div className="service-card">
            <span>❤️</span>
            <h3>Health Checkups</h3>
            <p>Routine health assessments and wellness screenings.</p>
          </div>

          <div className="service-card">
            <span>🧪</span>
            <h3>Laboratory Services</h3>
            <p>Diagnostic testing to help monitor your health.</p>
          </div>

          <div className="service-card">
            <span>💊</span>
            <h3>Preventive Care</h3>
            <p>Healthcare support focused on prevention and wellness.</p>
          </div>
        </div>
      </section>

      {/* WHY CHOOSE US */}
      <section className="why-us section">
        <h2>Why Choose Our Clinic?</h2>

        <div className="benefits-grid">
          <div>
            <h3>Experienced Professionals</h3>
            <p>Dedicated healthcare professionals focused on quality care.</p>
          </div>

          <div>
            <h3>Patient-Centered Care</h3>
            <p>Your comfort, needs, and well-being come first.</p>
          </div>

          <div>
            <h3>Modern Environment</h3>
            <p>A welcoming and comfortable healthcare environment.</p>
          </div>

          <div>
            <h3>Easy Scheduling</h3>
            <p>Convenient appointment scheduling for your busy lifestyle.</p>
          </div>
        </div>
      </section>

      {/* MEDICAL TEAM */}
      <section className="team section" id="team">
        <h2>Meet Our Medical Team</h2>
        <p>Meet the professionals dedicated to your health.</p>

        <div className="team-grid">
          <div className="team-card">
            <img
              src="https://images.unsplash.com/photo-1612349317150-e413f6a5b16d?w=500"
              alt="Doctor"
            />
            <h3>Medical Professional</h3>
            <p>Healthcare Specialist</p>
          </div>

          <div className="team-card">
            <img
              src="https://images.unsplash.com/photo-1559839734-2b71ea197ec2?w=500"
              alt="Doctor"
            />
            <h3>Medical Professional</h3>
            <p>Healthcare Specialist</p>
          </div>
        </div>
      </section>

      {/* TESTIMONIALS */}
      <section className="testimonials section">
        <h2>What Our Patients Say</h2>

        <div className="testimonial-card">
          <p>
            "The staff were welcoming, professional, and attentive. I felt
            comfortable throughout my visit."
          </p>
          <h4>Patient Feedback</h4>
        </div>
      </section>

      {/* APPOINTMENT SECTION */}
      <section className="appointment section" id="appointment">
        <h2>Ready to Schedule Your Visit?</h2>
        <p>
          Take the first step toward better health. Contact our team to schedule
          an appointment.
        </p>
        <a href="tel:+1234567890" className="appointment-btn">
          Contact Our Clinic
        </a>
      </section>

      {/* CONTACT SECTION */}
      <section className="contact section" id="contact">
        <h2>Contact Us</h2>

        <div className="contact-info">
          <p>
            <strong>Address:</strong> Your Clinic Address
          </p>
          <p>
            <strong>Phone:</strong> Your Clinic Phone Number
          </p>
          <p>
            <strong>Email:</strong> Your Clinic Email
          </p>
          <p>
            <strong>Hours:</strong> Monday - Friday, 8 AM - 5 PM
          </p>
        </div>
      </section>

      {/* FOOTER */}
      <footer className="footer">
        <h3>Our Clinic</h3>
        <p>Providing compassionate care for a healthier community.</p>
        <p>© 2026 Our Clinic. All rights reserved.</p>
      </footer>
    </div>
  );
}

export default Home;
