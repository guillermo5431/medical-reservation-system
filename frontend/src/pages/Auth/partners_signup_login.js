import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';
import '../../styles/PartnersLoginSignup.css';

// UI icon assets for form inputs
import user_icon from '../../components/Assets/person.png';
import email_icon from '../../components/Assets/email.png';
import password_icon from '../../components/Assets/password.png';
//import address_icon from '../../components/Assets/address.png'
import phone_icon from '../../components/Assets/phone.png';
import specialty_icon from '../../components/Assets/specialty.png';

const PartnersLoginSignup = () => {
    // Toggle between "Login" and "Sign Up" modes
    const [action, setAction] = useState("Login");

    // Controlled form state for both partner login and sign-up fields
    const [formData, setFormData] = useState({
      name: '',
      email: '',
      phone: '',
      desiredLocation: '', // Stores selected office_id
      specialty: '',
      password: '',
      role: 'admin', // Default role for sign-up ('admin' or 'doctor')
    });

    // Office list and cascading location filter state
    const [offices, setOffices] = useState([]);
    const [cities, setCities] = useState([]);
    const [states, setStates] = useState([]);
    const [selectedCity, setSelectedCity] = useState('');
    const [selectedState, setSelectedState] = useState('');

    // Fetch available clinic offices once on mount to populate State -> City -> Location dropdowns
    useEffect(() => {
      const fetchOffices = async () => {
        try {
            const response = await axios.get('http://localhost:3001/offices');
            const offices = response.data;

            // Deduplicate unique city and state values across all offices
            const cities = [...new Set(response.data.map(office => office.city))];
            const states = [...new Set(response.data.map(office => office.state))];

            setOffices(offices);
            setCities(cities);
            setStates(states);
        } catch (error) {
            console.error('Error fetchin offices:', error);
        }
      };

      fetchOffices();
    }, []);

    const navigate = useNavigate(); // Hook for programmatic navigation after login

    // Generic handler updating matching keys in `formData` by input `name` attribute
    const handleInputChange = (e) => {
      const { name, value } = e.target;
      setFormData({ ...formData, [name]: value });
    };

    // Update selected city and reset chosen office location
    const handleCityChange = (e) => {
      setSelectedCity(e.target.value);
      setFormData({ ...formData, desiredLocation: '' });
    };

    // Update selected state and reset chosen office location
    const handleStateChange = (e) => {
      setSelectedState(e.target.value);
      setFormData({ ...formData, desiredLocation: '' });
    };

    // Basic email format validation
    const validateEmail = (email) => {
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      return emailRegex.test(email);
    };

    // Enforce minimum password length
    const validatePassword = (password) => {
      return password.length >= 6;
    };

    // Validate inputs, send login or sign-up request, and route authenticated partners
    const handleSubmit = async () => {
      const { name, email, phone, desiredLocation, specialty, password, role } = formData;

      // Require all sign-up fields (plus specialty when registering as a doctor)
      if (action === "Sign Up" && (!name || !email || !phone || !password || (role === 'doctor' && !specialty) || !desiredLocation)) {
        alert("Please fill in all fields");
        return;
      }

      // Require email and password when logging in
      if (action === "Login" && (!email || !password)) {
        alert("Please fill in all fields.");
        return;
      }

      if (!validateEmail(email)) {
        alert("Please enter a valid email address.");
        return;
      }

      if (!validatePassword(password)) {
        alert("Password must be at least 6 characters long.");
        return;
      }

      // Base payload for login; extended below when signing up
      const payload = { email, password };

      if (action === "Sign Up") {
        payload.name = name;
        payload.phone = phone;
        payload.desiredLocation = desiredLocation;
        payload.role = role;
        if (role === 'doctor') {
          payload.specialty = specialty;
        }
      }

      try {
        // Maps "Login" -> /partner/login and "Sign Up" -> /partner/signup
        const endpoint = `http://localhost:3001/partner/${action.toLowerCase().replace(' ', '')}`;
        const response = await axios.post(endpoint, payload);

        alert(`${action} successful!`);

        // Persist JWT and role, then redirect to the role-appropriate dashboard
        if (action === "Login") {
          const token = response.data.token; // JWT returned by backend
          const userRole = response.data.userRole || 'guest';

          localStorage.setItem('authToken', token);
          localStorage.setItem('userRole', response.data.userRole || 'guest');

          if (userRole === 'admin') {
            navigate('/adminDashboard');
          } else {
            navigate('/doctorDashboard');
          }

          // Force full reload so app-level auth/header state picks up localStorage values
          window.location.reload();
        }
      } catch (error) {
        console.error("There was an error with the request:", error);
        alert("There was an issue with the submission. Please try again.");
      }
    };

  return (
    <div className='custom-container'>
      <div className="header">
        <div className="text">{`Partner ${action}`}</div>
        <div className='underline'></div>
      </div>

      <div className="inputs">
        {/* Extra profile and clinic fields shown only in Sign Up mode */}
        {action !== "Login" && (
          <>
            <div className="input">
              <img src={user_icon} alt="user icon" />
              <input
                type="text"
                name='name'
                placeholder="Name"
                value={formData.name}
                onChange={handleInputChange}
              />
            </div>

            <div className="input">
              <img src={phone_icon} alt="phone icon" />
              <input
                type="text"
                name='phone'
                placeholder="Phone"
                value={formData.phone}
                onChange={handleInputChange}
              />
            </div>

            {/* Step 1: Select state */}
            <div className='input'>
              <label>State:</label>
              <select value={selectedState} onChange={handleStateChange}>
                <option value="">Select State</option>
                {states.map((state, index) => (
                  <option key={index} value={state}>{state}</option>
                ))}
              </select>
            </div>

            {/* Step 2: Select city filtered by chosen state */}
            <div className='input'>
              <label>City:</label>
              <select value={selectedCity} onChange={handleCityChange}>
                <option value="">Select City</option>
                {cities
                  .filter(city => offices.some(office => office.state === selectedState && office.city === city))
                  .map((city, index) => (
                    <option key={index} value={city}>{city}</option>
                  ))}
              </select>
            </div>

            {/* Step 3: Select specific office address filtered by state and city */}
            <div className="input">
              <select
                name='desiredLocation'
                value={formData.desiredLocation}
                onChange={handleInputChange}
                disabled={!selectedCity || !selectedState}
              >
                <option value="">Select Location</option>
                {offices
                  .filter(office => office.city === selectedCity && office.state === selectedState)
                  .map((office) => (
                    <option key={office.office_id} value={office.office_id}>
                      {`${office.address}`}
                    </option>
                  ))}
              </select>
            </div>

            {/* Specialty input shown only when signing up as a doctor */}
            {formData.role === 'doctor' && (
              <div className="input">
                <img src={specialty_icon} alt="specialty icon" />
                <input
                  type="text"
                  name='specialty'
                  placeholder="Specialty"
                  value={formData.specialty}
                  onChange={handleInputChange}
                />
              </div>
            )}

            {/* Partner role selector */}
            <div className="input">
              <label>Role:</label>
              <select
                name='role'
                value={formData.role}
                onChange={handleInputChange}
              >
                <option value='admin'>Admin</option>
                <option value='doctor'>Doctor</option>
              </select>
            </div>
          </>
        )}

        {/* Shared email and password inputs for both Login and Sign Up */}
        <div className="input">
          <img src={email_icon} alt="" />
          <input
            type="email"
            name='email'
            placeholder="Email"
            value={formData.email}
            onChange={handleInputChange}
          />
        </div>

        <div className="input">
          <img src={password_icon} alt="" />
          <input
            type="password"
            name='password'
            placeholder="Password"
            value={formData.password}
            onChange={handleInputChange}
          />
        </div>
      </div>

      {/* Note: `action === "Sign up"` is case-sensitive and won't match `"Sign Up"` (use `action !== "Login"` if hiding during sign-up) */}
      {action === "Sign up" ? <div></div> : <div className="forgot-password">Lost Password? <span>Click Here</span></div>}

      {/* Mode switcher tabs between Sign Up and Login */}
      <div className="toggle-container">
        <div
          className={action === "Login" ? "toggle gray" : "toggle"}
          onClick={() => { setAction("Sign Up"); }}
        >
          Sign up
        </div>
        <div
          className={action === "Sign Up" ? "toggle gray" : "toggle"}
          onClick={() => { setAction("Login"); }}
        >
          Login
        </div>
      </div>

      {/* Submit button */}
      <div className='submit-container'>
        <button
          className='submit green'
          onClick={handleSubmit}
        >
          Submit
        </button>
      </div>
    </div>
  );
};

export default PartnersLoginSignup;
